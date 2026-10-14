"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getTasksAction() {
  const user = await getSimulationUser();
  if (!user) return [];

  // If Challenge Owner, get tasks assigned to them
  // If Dept Admin, get tasks they can manage or all tasks for department
  // For simplicity since it's a demo, we will just return all tasks, 
  // or filter by department if they have one.
  const tasks = await (prisma as any).task.findMany({
    orderBy: { createdAt: 'desc' }
  });

  if (!tasks || tasks.length === 0) {
    return [];
  }

  const topics = [...new Set(tasks.map((t: any) => t.topic.trim()).filter(Boolean))] as string[];

  const challenges = topics.length > 0
    ? await prisma.challenge.findMany({
        where: { title: { in: topics } },
        select: { 
          id: true, 
          title: true, 
          status: true, 
          returnRemarks: true,
          applications: {
            select: {
              id: true,
              status: true,
            }
          }
        }
      })
    : [];

  const forwardedAudits = challenges.length > 0
    ? await prisma.auditEvent.findMany({
        where: {
          objectType: "Challenge",
          objectId: { in: challenges.map((c: any) => c.id) },
          action: { in: ["FORWARDED_TO_STAGE2", "FORWARDED_TO_STAGE2_EVALUATIONS"] },
        },
        select: { objectId: true },
      })
    : [];
  const forwardedChallengeIds = new Set(forwardedAudits.map((a: any) => a.objectId));

  const challengeMap = new Map<string, any>();
  for (const ch of challenges) {
    challengeMap.set(ch.title.toLowerCase().trim(), ch);
  }

  return tasks.map((t: any) => {
    const ch = challengeMap.get(t.topic.toLowerCase().trim());
    let displayStatus = t.status;
    let rawStatus = t.status;
    
    if (ch) {
      rawStatus = ch.status;
      if (ch.status === "RECEIVED_FOR_REVISION" || ch.status.includes("REVISION") || (ch.status === "DRAFT" && ch.returnRemarks)) {
        displayStatus = "Received for Revision";
        rawStatus = "RECEIVED_FOR_REVISION";
      } else if (ch.status === "UNDER_REVIEW") {
        displayStatus = "Under Review";
        rawStatus = "UNDER_REVIEW";
      } else if (ch.status === "PUBLISHED") {
        displayStatus = "Published";
        rawStatus = "PUBLISHED";
      } else {
        displayStatus = "Draft";
        rawStatus = "DRAFT";
      }
    }

    const isForwarded = ch ? forwardedChallengeIds.has(ch.id) : false;
    const hasStage2Submitted = ch ? ch.applications?.some(
      (app: any) =>
        ["STAGE2_SUBMITTED", "EVALUATION_COMPLETED", "SHORTLISTED_FOR_PILOT"].includes(app.status)
    ) : false;
    const hasStageOneCompleted = isForwarded || hasStage2Submitted;

    return {
      id: t.id,
      topic: t.topic,
      description: t.description,
      priority: t.priority,
      status: displayStatus,
      rawStatus,
      hasStageOneCompleted: Boolean(hasStageOneCompleted),
      challengeId: ch ? ch.id : null,
      attachmentName: t.attachmentName || null,
      attachmentSize: t.attachmentSize || null,
      attachmentType: t.attachmentType || null,
      attachmentUrl: t.attachmentUrl || null,
      dateAssigned: new Date(t.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
  });
}

export async function createTaskAction(
  topic: string, 
  description: string,
  attachment?: {
    name: string;
    size?: number;
    type?: string;
    url?: string;
  } | null
) {
  const user = await getSimulationUser();
  if (!user) return { error: "Not logged in" };

  const task = await (prisma as any).task.create({
    data: {
      topic,
      description,
      priority: "High",
      status: "Just Assigned",
      departmentId: user.departmentId,
      attachmentName: attachment?.name || null,
      attachmentSize: attachment?.size ? Math.round(attachment.size) : null,
      attachmentType: attachment?.type || null,
      attachmentUrl: attachment?.url || null,
    }
  });

  revalidatePath("/roles/co");
  revalidatePath("/tasks");
  return { success: true, task };
}

export async function deleteTaskAction(taskId: string) {
  const user = await getSimulationUser();
  if (!user) return { error: "Not logged in" };

  try {
    await (prisma as any).task.delete({
      where: { id: taskId }
    });
    revalidatePath("/roles/co");
    return { success: true };
  } catch (e) {
    return { error: "Failed to delete task" };
  }
}
