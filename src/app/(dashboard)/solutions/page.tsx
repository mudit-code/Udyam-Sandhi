import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SolutionsClient } from "@/components/solutions/SolutionsClient";

export const dynamic = "force-dynamic";

export default async function DashboardSolutionsPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  let records: any[] = [];
  try {
    records = await (prisma as any).verifiedPilotRecord.findMany({
      include: {
        pilot: {
          include: {
            application: { include: { startup: true } },
            challenge: { include: { department: true } },
          },
        },
        citationAdoptions: { where: { status: "APPROVED" } },
      },
      orderBy: { generatedAt: "desc" },
    });
  } catch (error) {
    records = [];
  }

  const serializedRecords = records.map((r: any) => ({
    id: r.id,
    recordHash: r.recordHash,
    status: r.status,
    validationVerdict: r.validationVerdict,
    validationScore: r.validationScore,
    challengeTitle: r.challengeTitle || r.pilot?.title || r.pilot?.challenge?.title,
    departmentName: r.departmentName || r.pilot?.challenge?.department?.name,
    startupName: r.startupName || r.pilot?.application?.startup?.name,
    generatedAt: r.generatedAt ? new Date(r.generatedAt).toISOString() : undefined,
    pilot: r.pilot ? {
      id: r.pilot.id,
      title: r.pilot.title || r.pilot.challenge?.title,
      challenge: r.pilot.challenge ? {
        department: r.pilot.challenge.department ? {
          name: r.pilot.challenge.department.name
        } : undefined
      } : undefined,
      application: r.pilot.application ? {
        startup: r.pilot.application.startup ? {
          name: r.pilot.application.startup.name
        } : undefined
      } : undefined,
    } : undefined,
    citationAdoptions: r.citationAdoptions?.map((c: any) => ({
      id: c.id,
      status: c.status,
    })) || [],
  }));

  const isStartup = user.roles?.some((r: any) => (r.role?.name || r.role || r.name) === "STARTUP");
  const isDeptAdmin = user.roles?.some((r: any) => ["DEPARTMENT_ADMIN", "ADMIN"].includes(r.role?.name || r.role || r.name));
  const isPilotManager = user.roles?.some((r: any) => (r.role?.name || r.role || r.name) === "PILOT_MANAGER");
  const isProcurementOfficer = user.roles?.some((r: any) => (r.role?.name || r.role || r.name) === "PROCUREMENT_OFFICER");

  return (
    <SolutionsClient 
      records={serializedRecords} 
      userRole={isStartup ? 'STARTUP' : isDeptAdmin ? 'DEPARTMENT_ADMIN' : isPilotManager ? 'PILOT_MANAGER' : isProcurementOfficer ? 'PROCUREMENT_OFFICER' : 'GOV'}
      userStartupId={user.startupId || user.startup?.id || null}
      userStartupName={user.startup?.name || null}
      userDepartmentId={user.departmentId || user.department?.id || null}
      userDepartmentName={user.department?.name || null}
    />
  );
}
