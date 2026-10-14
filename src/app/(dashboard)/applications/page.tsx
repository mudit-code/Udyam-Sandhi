import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ApplicationsClient } from "./ApplicationsClient";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams?: Promise<{ challengeId?: string }>;
}) {
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  // PART 1 GUARD: Server-side rejection of DEPARTMENT_ADMIN
  const isDeptAdmin = user.roles.some((r: any) => r.role.name === "DEPARTMENT_ADMIN");
  if (isDeptAdmin) {
    redirect("/dashboard");
  }

  const resolvedParams = searchParams ? await searchParams : {};
  const filterChallengeId = resolvedParams?.challengeId;

  const isStartup = user.roles.some((r: any) => r.role.name === "STARTUP");
  const isChallengeOwner = user.roles.some((r: any) => r.role.name === "CHALLENGE_OWNER");

  let applications: any[] = [];
  let challenges: any[] = [];

  if (isStartup && user.startupId) {
    applications = await prisma.application.findMany({
      where: {
        startupId: user.startupId,
        ...(filterChallengeId ? { challengeId: filterChallengeId } : {}),
      },
      include: {
        challenge: { include: { department: true } },
        startup: true,
      },
      orderBy: { firstSubmittedAt: "desc" },
    });
  } else if (isChallengeOwner) {
    // Challenge Owner sees applications for challenges they own or in their department
    [challenges, applications] = await Promise.all([
      prisma.challenge.findMany({
        where: {
          OR: [
            { ownerUserId: user.id },
            ...(user.departmentId ? [{ departmentId: user.departmentId }] : []),
          ],
        },
        select: {
          id: true,
          title: true,
          status: true,
          applicationsCloseAt: true,
          proposalsToEvaluate: true,
          pilotsToSelect: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.application.findMany({
        where: {
          challenge: {
            OR: [
              { ownerUserId: user.id },
              ...(user.departmentId ? [{ departmentId: user.departmentId }] : []),
            ],
            ...(filterChallengeId ? { id: filterChallengeId } : {}),
          },
          status: { not: "DRAFT" },
        },
        include: {
          challenge: { include: { department: true } },
          startup: true,
        },
        orderBy: { firstSubmittedAt: "asc" },
      }),
    ]);

    if (filterChallengeId && !challenges.some((c) => c.id === filterChallengeId)) {
      const extraCh = await prisma.challenge.findUnique({
        where: { id: filterChallengeId },
        select: {
          id: true,
          title: true,
          status: true,
          applicationsCloseAt: true,
          proposalsToEvaluate: true,
          pilotsToSelect: true,
        },
      });
      if (extraCh) {
        challenges = [extraCh, ...challenges];
      }
    }
  } else {
    // Other gov roles
    applications = await prisma.application.findMany({
      where: {
        challenge: {
          ...(user.departmentId ? { departmentId: user.departmentId } : {}),
          ...(filterChallengeId ? { id: filterChallengeId } : {}),
        },
        status: { not: "DRAFT" },
      },
      include: {
        challenge: { include: { department: true } },
        startup: true,
      },
      orderBy: { firstSubmittedAt: "desc" },
    });
  }

  const forwardedAudits = await prisma.auditEvent.findMany({
    where: {
      objectType: "Challenge",
      action: { in: ["FORWARDED_TO_STAGE2", "FORWARDED_TO_STAGE2_EVALUATIONS"] },
    },
    select: { objectId: true },
  });
  const forwardedChallengeIds = forwardedAudits.map((a: any) => a.objectId);

  return (
    <ApplicationsClient
      applications={applications}
      user={user}
      isStartup={isStartup}
      isChallengeOwner={isChallengeOwner}
      challenges={challenges}
      filterChallengeId={filterChallengeId}
      forwardedChallengeIds={forwardedChallengeIds}
    />
  );
}
