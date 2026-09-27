"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function assignEvaluator(applicationId: string, evaluatorId: string) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN' || r.role.name === 'GOVERNMENT_APPROVER')) {
    throw new Error("Unauthorized");
  }

  const app = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { challenge: true }
  });
  if (!app || app.status !== 'ELIGIBLE') throw new Error("Application must be ELIGIBLE to assign evaluators");

  const assignment = await prisma.evaluationAssignment.create({
    data: {
      applicationId,
      evaluatorId,
    }
  });

  await prisma.application.update({
    where: { id: applicationId },
    data: { status: 'EVALUATION' }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: 'EVALUATOR_ASSIGNED',
      objectType: 'Application',
      objectId: applicationId,
      newValue: evaluatorId,
    }
  });

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath('/applications');
}

export async function declareConflict(assignmentId: string, notes: string) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");

  const assignment = await prisma.evaluationAssignment.findUnique({ where: { id: assignmentId } });
  if (!assignment || assignment.evaluatorId !== user.id) throw new Error("Unauthorized");

  await prisma.evaluationAssignment.update({
    where: { id: assignmentId },
    data: { conflictDeclared: true, conflictNotes: notes }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: 'CONFLICT_DECLARED',
      objectType: 'EvaluationAssignment',
      objectId: assignmentId,
    }
  });

  revalidatePath(`/evaluations/${assignmentId}`);
}

export async function submitEvaluation(assignmentId: string, scores: Record<string, { score: number, notes: string }>) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");

  const assignment = await prisma.evaluationAssignment.findUnique({ 
    where: { id: assignmentId },
    include: { application: true }
  });
  if (!assignment || assignment.evaluatorId !== user.id) throw new Error("Unauthorized");
  if (assignment.conflictDeclared) throw new Error("Cannot submit with conflict");

  await prisma.$transaction(async (tx) => {
    for (const [criterionId, data] of Object.entries(scores)) {
      await tx.criterionScore.create({
        data: {
          assignmentId,
          criterionId,
          score: data.score,
          notes: data.notes
        }
      });
    }

    await tx.evaluationAssignment.update({
      where: { id: assignmentId },
      data: { submitted: true, submittedAt: new Date() }
    });

    await tx.application.update({
      where: { id: assignment.applicationId },
      data: { status: 'EVALUATION_COMPLETED' }
    });

    await tx.auditEvent.create({
      data: {
        actorId: user.id,
        action: 'EVALUATION_SUBMITTED',
        objectType: 'Application',
        objectId: assignment.applicationId,
      }
    });
  });

  revalidatePath(`/evaluations/${assignmentId}`);
  revalidatePath(`/evaluations`);
  revalidatePath(`/applications/${assignment.applicationId}`);
}

export async function shortlistApplication(applicationId: string, shortlist: boolean) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'GOVERNMENT_APPROVER' || r.role.name === 'DEPARTMENT_ADMIN')) {
    throw new Error("Unauthorized");
  }

  const app = await prisma.application.findUnique({ 
    where: { id: applicationId }, 
    include: { challenge: { include: { milestoneTemplates: true } } } 
  });
  if (!app || app.status !== 'EVALUATION_COMPLETED') throw new Error("Invalid state");

  const newStatus = shortlist ? 'SHORTLISTED_FOR_PILOT' : 'NOT_SHORTLISTED';

  await prisma.$transaction(async (tx) => {
    await tx.application.update({
      where: { id: applicationId },
      data: { status: newStatus }
    });

    if (shortlist) {
      const pilot = await tx.pilot.create({
        data: {
          challengeId: app.challengeId,
          applicationId: app.id,
          status: 'PILOT_ACTIVE'
        }
      });

      // Inherit milestone templates
      for (const t of app.challenge.milestoneTemplates) {
        await tx.pilotMilestone.create({
          data: {
            pilotId: pilot.id,
            description: t.description,
            // dummy due date for demo
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000 * t.sequence),
            paymentPct: t.paymentPct,
            status: 'PENDING',
          }
        });
      }
    }

    await tx.auditEvent.create({
      data: {
        actorId: user.id,
        action: `SHORTLIST_DECISION_${newStatus}`,
        objectType: 'Application',
        objectId: applicationId,
      }
    });
  });

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath('/applications');
}
