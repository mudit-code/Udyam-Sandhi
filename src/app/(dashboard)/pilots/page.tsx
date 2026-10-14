import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PilotsClient } from "@/components/pilots/PilotsClient";

export const dynamic = "force-dynamic";

export default async function PilotsPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  // Guard: Pilot list is reserved strictly for Department Admin / Admin, Pilot Managers, and Startups (their own proposals).
  // Challenge Owners cannot access the pilot desk.
  const isDeptAdmin = user.roles.some((r: any) =>
    ["DEPARTMENT_ADMIN", "ADMIN"].includes(r.role?.name || (r as any).name)
  );
  const isPilotManager = user.roles.some((r: any) =>
    (r.role?.name || (r as any).name) === "PILOT_MANAGER"
  );
  const isStartup = user.roles.some((r: any) =>
    (r.role?.name || (r as any).name) === "STARTUP"
  );

  if (!isDeptAdmin && !isPilotManager && !isStartup) {
    redirect("/evaluations");
  }

  const pilotSelect = {
    id: true,
    status: true,
    challenge: {
      select: {
        id: true,
        title: true,
        domain: true,
        createdAt: true,
        department: { select: { id: true, name: true } },
      },
    },
    application: {
      select: {
        id: true,
        startup: { select: { id: true, name: true } },
      },
    },
    milestones: {
      select: {
        id: true,
        status: true,
      },
    },
  };

  let pilots: any[] = [];
  if (user.roles.some((r) => r.role.name === "STARTUP") && user.startupId) {
    pilots = await prisma.pilot.findMany({
      where: { application: { startupId: user.startupId } },
      select: pilotSelect,
    });
  } else if (isPilotManager && !isDeptAdmin) {
    // For Pilot Manager: only show pilots that have been forwarded/started into active/completed state
    pilots = await prisma.pilot.findMany({
      where: {
        status: { in: ["PILOT_ACTIVE", "ACTIVE", "COMPLETED", "VALIDATED", "FINAL_APPROVED"] },
        ...(user.departmentId ? { challenge: { departmentId: user.departmentId } } : {}),
      },
      select: pilotSelect,
    });
  } else {
    pilots = await prisma.pilot.findMany({
      where: user.departmentId ? { challenge: { departmentId: user.departmentId } } : undefined,
      select: pilotSelect,
    });
  }

  const serializedPilots = pilots.map((p) => ({
    id: p.id,
    status: p.status,
    challenge: {
      id: p.challenge.id,
      title: p.challenge.title,
      domain: p.challenge.domain,
      createdAt: p.challenge.createdAt ? p.challenge.createdAt.toISOString() : undefined,
      department: p.challenge.department ? { id: p.challenge.department.id, name: p.challenge.department.name } : null,
    },
    application: {
      id: p.application.id,
      startup: {
        id: p.application.startup.id,
        name: p.application.startup.name,
      },
    },
    milestones: p.milestones?.map((m: any) => ({
      id: m.id,
      status: m.status,
    })) || [],
  }));

  return <PilotsClient pilots={serializedPilots} />;
}

