/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function createChallengeAction(data: any) {
  const user = await getSimulationUser();
  if (!user || !user.departmentId) throw new Error("Unauthorized");

  const { criteria, milestones, actionType, ...fields } = data;

  const exemptionSuggested = fields.dpiitRequirement === "Required" || fields.startupType === "Recognized Startup";

  const challenge = await prisma.challenge.create({
    data: {
      title: fields.title,
      domain: fields.domain,
      problemBackground: fields.problemBackground,
      affectedStakeholders: fields.affectedStakeholders,
      currentProcess: fields.currentProcess,
      currentState: fields.currentState,
      baselineMetric: fields.baselineMetric,
      baselineMeasurementMethod: fields.baselineMeasurementMethod,
      baselineEvidence: fields.baselineEvidence,
      desiredOutcome: fields.desiredOutcome,
      successCriterion: fields.successCriterion,
      targetMetric: fields.targetMetric,
      targetMeasurementMethod: fields.targetMeasurementMethod,
      budgetCeiling: fields.budgetCeiling ? parseInt(fields.budgetCeiling, 10) : null,
      dataSensitivity: fields.dataSensitivity,
      deploymentEnvironment: fields.deploymentEnvironment,
      existingIntegrations: fields.existingIntegrations,
      technicalConstraints: fields.technicalConstraints,
      operationalConstraints: fields.operationalConstraints,
      startupType: fields.startupType,
      dpiitRequirement: fields.dpiitRequirement,
      experienceRequirement: fields.experienceRequirement,
      turnoverRequirement: fields.turnoverRequirement,
      sectorEligibility: fields.sectorEligibility,
      otherMandatoryCriteria: fields.otherMandatoryCriteria,
      pilotScope: fields.pilotScope,
      pilotDuration: fields.pilotDuration,
      pilotSuccessCriteria: fields.pilotSuccessCriteria,
      pilotExitConditions: fields.pilotExitConditions,
      exemptionSuggested,
      status: actionType === "SUBMIT" ? "UNDER_REVIEW" : "DRAFT",
      department: { connect: { id: user.departmentId } },
      owner: { connect: { id: user.id } },
      evaluationCriteria: {
        create: criteria.map((c: any) => ({
          name: c.name,
          description: c.description,
          weight: c.weight
        }))
      },
      milestoneTemplates: {
        create: milestones.map((m: any) => ({
          sequence: m.sequence,
          description: m.description,
          expectedEvidence: m.expectedEvidence,
          paymentPct: m.paymentPct
        }))
      }
    }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: actionType === "SUBMIT" ? "CHALLENGE_SUBMITTED" : "CHALLENGE_DRAFTED",
      objectType: "Challenge",
      objectId: challenge.id,
    }
  });
}

export async function publishChallengeAction(challengeId: string) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN')) {
    throw new Error("Unauthorized: Only Approvers can publish challenges.");
  }

  const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
  if (!challenge) throw new Error("Not found");

  await prisma.challenge.update({
    where: { id: challengeId },
    data: {
      status: "PUBLISHED",
      exemptionConfirmed: challenge.exemptionSuggested ? true : false,
      exemptionConfirmedBy: challenge.exemptionSuggested ? user.id : null,
      exemptionConfirmedAt: challenge.exemptionSuggested ? new Date() : null,
    }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "CHALLENGE_PUBLISHED",
      objectType: "Challenge",
      objectId: challengeId,
    }
  });
  
  redirect("/studio");
}

export async function getChallengesByTitlesAction(titles: string[]) {
  return prisma.challenge.findMany({
    where: { title: { in: titles } },
    select: { id: true, title: true, status: true }
  });
}
