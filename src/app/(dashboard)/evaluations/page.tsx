import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { EvaluationsClient } from "./EvaluationsClient";

export const dynamic = "force-dynamic";

export default async function EvaluationsPage({
  searchParams,
}: {
  searchParams?: Promise<{ challengeId?: string; task?: string }>;
}) {
  const user = (await getSimulationUser()) as any;
  if (!user) redirect("/login");

  // PART 1 GUARD: Server-side rejection of DEPARTMENT_ADMIN
  const isDeptAdmin = user.roles.some((r: any) => r.role.name === "DEPARTMENT_ADMIN");
  if (isDeptAdmin) {
    redirect("/dashboard");
  }

  const isChallengeOwner = user.roles.some((r: any) => r.role.name === "CHALLENGE_OWNER");
  if (!isChallengeOwner) {
    redirect("/dashboard");
  }

  const resolvedParams = searchParams ? await searchParams : {};
  let challengeId = resolvedParams?.challengeId;

  if (!challengeId && resolvedParams?.task) {
    const task = await prisma.task.findUnique({
      where: { id: resolvedParams.task },
    });
    if (task) {
      const matched = await prisma.challenge.findFirst({
        where: { title: task.topic },
      });
      if (matched) challengeId = matched.id;
    }
  }

  const challengeFilter = {
    OR: [
      { ownerUserId: user.id },
      ...(user.departmentId ? [{ departmentId: user.departmentId }] : []),
    ],
  };

  // Clean up any premature assignments for applications that have not submitted Stage 2
  await prisma.evaluationAssignment.deleteMany({
    where: {
      application: {
        status: { in: ["APPLICATION_SUBMITTED", "ELIGIBLE", "INELIGIBLE", "NEEDS_CORRECTION", "LONGLISTED"] },
      },
    },
  });

  // Auto-ensure evaluation assignments exist strictly for applications that have SUBMITTED Stage 2
  // for challenges owned by this user or in their department
  const unassignedStage2 = await prisma.application.findMany({
    where: {
      status: { in: ["STAGE2_SUBMITTED", "EVALUATION", "EVALUATION_COMPLETED", "SHORTLISTED_FOR_PILOT", "NOT_SHORTLISTED"] },
      challenge: challengeFilter,
      evaluations: {
        none: { evaluatorId: user.id },
      },
    },
  });

  for (const app of unassignedStage2) {
    await prisma.evaluationAssignment.create({
      data: {
        applicationId: app.id,
        evaluatorId: user.id,
      },
    });
  }

  // Fetch challenges for selector
  const challenges = await prisma.challenge.findMany({
    where: challengeFilter,
    select: { id: true, title: true, status: true },
    orderBy: { createdAt: "desc" },
  });

  // Fetch assignments strictly for applications that have SUBMITTED Stage 2
  const assignments = await prisma.evaluationAssignment.findMany({
    where: {
      evaluatorId: user.id,
      application: {
        challenge: challengeFilter,
        status: { in: ["STAGE2_SUBMITTED", "EVALUATION", "EVALUATION_COMPLETED", "SHORTLISTED_FOR_PILOT", "NOT_SHORTLISTED"] },
      },
    },
    include: {
      scores: true,
      application: {
        include: {
          challenge: {
            include: { department: true },
          },
          startup: true,
        },
      },
    },
    orderBy: { id: "desc" },
  });

  // Check if there are applications in intake or longlisted awaiting Stage 2 submission
  const pendingIntakeApps = await prisma.application.findMany({
    where: {
      challenge: {
        ...challengeFilter,
        ...(challengeId ? { id: challengeId } : {}),
      },
      status: { in: ["APPLICATION_SUBMITTED", "ELIGIBLE", "NEEDS_CORRECTION", "LONGLISTED"] },
    },
    include: { challenge: true },
    orderBy: { id: "desc" },
  });

  return (
    <EvaluationsClient
      assignments={assignments}
      user={user}
      challenges={challenges}
      filterChallengeId={challengeId}
      pendingIntakeApps={pendingIntakeApps}
    />
  );
}
