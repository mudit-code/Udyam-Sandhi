"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function rejectMilestoneWithCure(
  milestoneId: string,
  rejectionReason: string,
  openedById: string,
  cureDeadlineDays: number = 14
) {
  const cureDeadline = new Date();
  cureDeadline.setDate(cureDeadline.getDate() + cureDeadlineDays);

  // Update milestone status to CURE_PERIOD
  await prisma.pilotMilestone.update({
    where: { id: milestoneId },
    data: { status: "CURE_PERIOD" },
  });

  // Create cure period ticket
  await (prisma as any).curePeriodTicket.create({
    data: {
      milestoneId,
      openedById,
      rejectionReason,
      cureDeadline,
      status: "OPEN",
    },
  });

  // Audit log
  const ms = await prisma.pilotMilestone.findUnique({ where: { id: milestoneId } });
  await prisma.auditEvent.create({
    data: {
      actorId: openedById,
      action: "MILESTONE_REJECTED",
      objectType: "PilotMilestone",
      objectId: milestoneId,
      oldValue: "SUBMITTED",
      newValue: "CURE_PERIOD",
    },
  });

  if (ms) revalidatePath(`/pilots/${ms.pilotId}`);
}

export async function submitCureEvidence(
  ticketId: string,
  correctedEvidence: string,
  correctedEvidenceHash: string,
  submittedById: string
) {
  const ticket = await (prisma as any).curePeriodTicket.update({
    where: { id: ticketId },
    data: {
      status: "CURE_SUBMITTED",
      correctedEvidence,
      correctedEvidenceHash,
    },
    include: { milestone: true },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: submittedById,
      action: "CURE_EVIDENCE_SUBMITTED",
      objectType: "CurePeriodTicket",
      objectId: ticketId,
      newValue: "CURE_SUBMITTED",
    },
  });

  revalidatePath(`/pilots/${ticket.milestone.pilotId}`);
}

export async function resolveCurePeriod(
  ticketId: string,
  verdict: "ACCEPTED" | "REJECTED_FINAL",
  resolutionNotes: string,
  resolvedById: string
) {
  const ticket = await (prisma as any).curePeriodTicket.update({
    where: { id: ticketId },
    data: {
      status: verdict,
      resolutionNotes,
      resolvedById,
      resolvedAt: new Date(),
    },
    include: { milestone: true },
  });

  // Update milestone status based on verdict
  await prisma.pilotMilestone.update({
    where: { id: ticket.milestoneId },
    data: {
      status: verdict === "ACCEPTED" ? "APPROVED" : "REJECTED",
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: resolvedById,
      action: verdict === "ACCEPTED" ? "MILESTONE_APPROVED" : "MILESTONE_REJECTED",
      objectType: "CurePeriodTicket",
      objectId: ticketId,
      oldValue: "CURE_SUBMITTED",
      newValue: verdict,
    },
  });

  revalidatePath(`/pilots/${ticket.milestone.pilotId}`);
}
