"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function assignEvaluator(applicationId: string, evaluatorId: string) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");
  if (user.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN')) {
    throw new Error("Unauthorized: Department Admins cannot assign evaluators.");
  }

  const app = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { challenge: true }
  });
  if (!app) throw new Error("Application not found");
  if (app.challenge.ownerUserId !== user.id) {
    throw new Error("Unauthorized: Only the assigned Challenge Owner can perform this action.");
  }
  if (app.status !== 'ELIGIBLE' && app.status !== 'LONGLISTED') {
    throw new Error("Application must be ELIGIBLE or LONGLISTED to assign evaluators");
  }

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
  if (user.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN')) {
    throw new Error("Unauthorized: Department Admins cannot evaluate applications.");
  }

  const assignment = await prisma.evaluationAssignment.findUnique({ 
    where: { id: assignmentId },
    include: { application: { include: { challenge: true } } }
  });
  if (!assignment) throw new Error("Assignment not found");
  if (assignment.evaluatorId !== user.id || assignment.application.challenge.ownerUserId !== user.id) {
    throw new Error("Unauthorized: Only the assigned Challenge Owner can evaluate this application.");
  }
  if (assignment.conflictDeclared) throw new Error("Cannot submit with conflict of interest declared.");

  // Validation: scores must be 0-100 integers, notes must be 20+ chars
  for (const [criterionId, data] of Object.entries(scores)) {
    if (typeof data.score !== 'number' || data.score < 0 || data.score > 100 || !Number.isInteger(data.score)) {
      throw new Error(`Score for criterion must be a whole number between 0 and 100.`);
    }
    if (!data.notes || data.notes.trim().length < 20) {
      throw new Error(`Evaluator note for each scored criterion must be at least 20 characters.`);
    }
  }

  await prisma.$transaction(async (tx) => {
    for (const [criterionId, data] of Object.entries(scores)) {
      await tx.criterionScore.create({
        data: {
          assignmentId,
          criterionId,
          score: data.score,
          notes: data.notes.trim()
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
        newValue: JSON.stringify(scores),
      }
    });
  });

  revalidatePath(`/evaluations/${assignmentId}`);
  revalidatePath(`/evaluations`);
  revalidatePath(`/applications/${assignment.applicationId}`);
}

export async function shortlistApplication(applicationId: string, shortlist: boolean) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");
  if (user.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN')) {
    throw new Error("Unauthorized: Department Admins cannot shortlist applications.");
  }

  const app = await prisma.application.findUnique({ 
    where: { id: applicationId }, 
    include: { challenge: { include: { milestoneTemplates: true } } } 
  });
  if (!app) throw new Error("Application not found");
  if (app.challenge.ownerUserId !== user.id) {
    throw new Error("Unauthorized: Only the assigned Challenge Owner can shortlist for pilot.");
  }
  if (app.status !== 'EVALUATION_COMPLETED') throw new Error("Invalid state: evaluation must be completed");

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

      // Inherit milestone templates with new formulation fields
      for (const t of app.challenge.milestoneTemplates) {
        const offset = t.dueDayOffset || (t.sequence * 30);
        await tx.pilotMilestone.create({
          data: {
            pilotId: pilot.id,
            name: t.name || t.description?.split(":")[0] || "Milestone",
            deliverable: t.deliverable || t.description || "",
            acceptanceTest: t.acceptanceTest || t.expectedEvidence || "",
            paymentPercent: t.paymentPercent || t.paymentPct || 0,
            dueDayOffset: offset,
            description: t.name ? `${t.name}: ${t.deliverable || t.description}` : t.description,
            dueDate: new Date(Date.now() + offset * 24 * 60 * 60 * 1000),
            paymentPct: t.paymentPercent || t.paymentPct || 0,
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
