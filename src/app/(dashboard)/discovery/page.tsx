import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DiscoveryClient, DiscoveryChallengeItem } from "./DiscoveryClient";

export const dynamic = "force-dynamic";

export default async function DiscoveryPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const challenges = await prisma.challenge.findMany({
    where: { status: 'PUBLISHED' },
    include: { department: true },
    orderBy: { createdAt: 'desc' }
  });

  let userApplications: any[] = [];
  if (user.startupId) {
    userApplications = await prisma.application.findMany({
      where: { startupId: user.startupId },
      select: { challengeId: true, status: true }
    });
  }

  const appStatusMap = new Map(userApplications.map(a => [a.challengeId, a.status]));
  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
  const isStartup = Boolean(user.startupId);

  const serializedChallenges: DiscoveryChallengeItem[] = challenges.map((challenge) => {
    const appStatus = appStatusMap.get(challenge.id);
    const isClosed = challenge.applicationsCloseAt && new Date(challenge.applicationsCloseAt) < new Date();

    let status: DiscoveryChallengeItem["status"] = "NOT_APPLIED";
    let statusLabel = isStartup ? "Not Applied" : "Open";
    let statusClass = "bg-slate-50 text-slate-700 border-slate-200";
    let dotColor = "bg-emerald-500";
    let actionLabel = isStartup ? "Apply" : "View";

    if (!appStatus) {
      if (isClosed && !isDemo) {
        status = "CLOSED";
        statusLabel = "Closed";
        statusClass = "bg-slate-100 text-slate-500 border-slate-200";
        dotColor = "bg-slate-400";
        actionLabel = "View";
      } else {
        status = "NOT_APPLIED";
        statusLabel = isStartup ? "Not Applied" : "Open";
        statusClass = "bg-slate-50 text-slate-700 border-slate-200";
        dotColor = "bg-emerald-500";
        actionLabel = isStartup ? "Apply" : "View";
      }
    } else if (appStatus === "DRAFT") {
      status = "DRAFT";
      statusLabel = "Draft";
      statusClass = "bg-amber-50 text-amber-800 border-amber-200";
      dotColor = "bg-amber-500";
      actionLabel = "Resume";
    } else {
      status = "APPLIED";
      statusLabel = "Applied";
      statusClass = "bg-emerald-50 text-emerald-800 border-emerald-200";
      dotColor = "bg-emerald-500";
      actionLabel = "View Application";
    }

    const tags = challenge.areaTags && challenge.areaTags.length > 0 
      ? challenge.areaTags 
      : [challenge.domain || "General"];

    return {
      id: challenge.id,
      title: challenge.title,
      departmentName: challenge.department?.name || "Department",
      budgetCeiling: challenge.budgetCeiling || null,
      tags,
      status,
      statusLabel,
      statusClass,
      actionLabel,
      dotColor,
    };
  });

  return (
    <DiscoveryClient 
      initialChallenges={serializedChallenges} 
      isStartup={isStartup} 
    />
  );
}
