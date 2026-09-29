"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// --- Phase 6: Milestones + Evidence + Payment Status ---

export async function submitMilestoneEvidence(milestoneId: string, evidenceText: string) {
  const user = await getSimulationUser();
  if (!user || !user.startupId) throw new Error("Unauthorized");

  const milestone = await prisma.pilotMilestone.findUnique({
    where: { id: milestoneId },
    include: { pilot: { include: { application: true } } }
  });

  if (!milestone || milestone.pilot.application.startupId !== user.startupId) {
    throw new Error("Unauthorized");
  }

  await prisma.pilotMilestone.update({
    where: { id: milestoneId },
    data: {
      status: 'SUBMITTED',
      evidenceText,
      submittedById: user.id,
      submittedAt: new Date()
    }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: 'MILESTONE_SUBMITTED',
      objectType: 'PilotMilestone',
      objectId: milestoneId,
    }
  });

  revalidatePath(`/pilots/${milestone.pilotId}`);
}

export async function approveMilestone(milestoneId: string, approved: boolean) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'CHALLENGE_OWNER' || r.role.name === 'GOVERNMENT_APPROVER')) {
    throw new Error("Unauthorized");
  }

  const milestone = await prisma.pilotMilestone.findUnique({
    where: { id: milestoneId },
    include: { pilot: { include: { challenge: true } } }
  });

  if (!milestone || milestone.status !== 'SUBMITTED') throw new Error("Invalid state");

  // Cryptographic SHA-256 hash sealing evidence, milestone, and timestamp
  const crypto = await import("crypto");
  const integrityString = `${milestone.id}:${milestone.evidenceText || ''}:${new Date().toISOString()}`;
  const seal = `sha256:${crypto.createHash('sha256').update(integrityString).digest('hex')}`;

  await prisma.$transaction(async (tx) => {
    await tx.pilotMilestone.update({
      where: { id: milestoneId },
      data: {
        status: approved ? 'APPROVED' : 'REJECTED',
        approvedById: user.id,
        approvedAt: new Date(),
        integritySeal: approved ? seal : null
      }
    });

    if (approved) {
      await tx.paymentRequest.create({
        data: {
          milestoneId,
          status: 'REQUESTED',
          requestedAt: new Date()
        }
      });
    }

    await tx.auditEvent.create({
      data: {
        actorId: user.id,
        action: approved ? 'MILESTONE_APPROVED' : 'MILESTONE_REJECTED',
        objectType: 'PilotMilestone',
        objectId: milestoneId,
      }
    });
  });

  revalidatePath(`/pilots/${milestone.pilotId}`);
}

export async function processPayment(paymentRequestId: string) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN')) {
    throw new Error("Unauthorized: Only Department Admin can process payments");
  }

  const payment = await prisma.paymentRequest.findUnique({
    where: { id: paymentRequestId },
    include: { milestone: { include: { pilot: true } } }
  });

  if (!payment || payment.status !== 'REQUESTED') throw new Error("Invalid state");

  // Check segregation of duties: approver cannot be processor
  if (payment.milestone.approvedById === user.id) {
    throw new Error("Segregation of Duties Violation: You cannot process a payment for a milestone you approved.");
  }

  await prisma.paymentRequest.update({
    where: { id: paymentRequestId },
    data: {
      status: 'PAID',
      processedById: user.id
    }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: 'PAYMENT_PROCESSED',
      objectType: 'PaymentRequest',
      objectId: paymentRequestId,
    }
  });

  revalidatePath(`/pilots/${payment.milestone.pilotId}`);
}

// --- Phase 7: Independent Validation ---

export async function submitValidation(pilotId: string, verdict: string, notes: string, actualMetric: string) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'VALIDATOR')) {
    throw new Error("Unauthorized: Must be VALIDATOR");
  }

  const pilot = await prisma.pilot.findUnique({
    where: { id: pilotId },
    include: { challenge: true, application: { include: { startup: true } } }
  });

  if (!pilot) throw new Error("Pilot not found");
  
  // Independence check: Validator cannot be CO, Evaluator etc.
  // We just rely on role segregation for MVP.

  await prisma.$transaction(async (tx) => {
    const review = await tx.validationReview.create({
      data: {
        pilotId,
        validatorId: user.id,
        verdict,
        notes,
      }
    });

    await tx.pilot.update({
      where: { id: pilotId },
      data: { status: verdict === 'VALIDATED' ? 'VALIDATED' : 'NOT_VALIDATED' }
    });

    if (verdict === 'VALIDATED') {
      await tx.verifiedPilotRecord.create({
        data: {
          pilotId,
          status: 'CREATED',
          challengeTitle: pilot.challenge.title,
          departmentName: 'Mock Department', // Simplified for MVP since we didn't include deep relation lookup in this tx if not fully loaded
          startupName: pilot.application.startup.name,
          pilotScope: pilot.challenge.pilotScope || 'N/A',
          baselineMetric: pilot.challenge.baselineMetric,
          targetMetric: pilot.challenge.targetMetric,
          actualMetric,
          validationVerdict: verdict,
          validationFindings: notes
        }
      });
    }

    await tx.auditEvent.create({
      data: {
        actorId: user.id,
        action: 'VALIDATION_SUBMITTED',
        objectType: 'Pilot',
        objectId: pilotId,
        newValue: verdict
      }
    });
  });

  revalidatePath(`/pilots/${pilotId}`);
}

// --- Phase 9: Procurement Transition ---

export async function submitProcurementReview(recordId: string, decision: string, notes: string, route: string) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN' || r.role.name === 'GOVERNMENT_APPROVER')) {
    throw new Error("Unauthorized");
  }

  const record = await prisma.verifiedPilotRecord.findUnique({ where: { id: recordId } });
  if (!record) throw new Error("Record not found");

  await prisma.$transaction(async (tx) => {
    await tx.procurementReview.create({
      data: {
        verifiedPilotRecordId: recordId,
        reviewerId: user.id,
        routeIdentified: route,
        status: decision, // SCALED, EXTENDED, CLOSED
        notes
      }
    });

    await tx.verifiedPilotRecord.update({
      where: { id: recordId },
      data: { status: decision }
    });

    await tx.auditEvent.create({
      data: {
        actorId: user.id,
        action: 'PROCUREMENT_DECISION',
        objectType: 'VerifiedPilotRecord',
        objectId: recordId,
        newValue: decision
      }
    });
  });

  revalidatePath(`/records/${recordId}`);
  revalidatePath(`/records`);
}
