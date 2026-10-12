import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PilotsClient } from "@/components/pilots/PilotsClient";

export default async function PilotsPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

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

