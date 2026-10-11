/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import {
  ChallengeFormSchema,
  ChallengeFormData,
  DEFAULT_SCORING_GUIDES,
} from "@/lib/challengeValidation";

export async function saveChallengeDraftAction(rawData: any) {
  const user = await getSimulationUser();
  if (!user || !user.departmentId) {
    throw new Error("Unauthorized: Must be associated with a department");
  }

  const { id: challengeId, guardrails = [], milestones = [], ...fields } = rawData;

  const existingChallenge = challengeId
    ? await prisma.challenge.findUnique({ where: { id: challengeId } })
    : fields.title
    ? await prisma.challenge.findFirst({
        where: { title: fields.title, departmentId: user.departmentId },
      })
    : null;

  if (existingChallenge && existingChallenge.status === "PUBLISHED") {
    throw new Error("Published challenges are read-only and cannot be amended.");
  }

  const oldValue = existingChallenge ? JSON.stringify(existingChallenge) : null;

  // Compute criteria array from weights
  const criteriaData = [
    {
      name: "Technical approach",
      description: fields.scoringGuideTechnical || DEFAULT_SCORING_GUIDES.technical,
      weight: Number(fields.weightTechnical) || 50,
    },
    {
      name: "Team capability and delivery plan",
      description: fields.scoringGuideTeam || DEFAULT_SCORING_GUIDES.team,
      weight: Number(fields.weightTeam) || 20,
    },
    {
      name: "Security and data handling",
      description: fields.scoringGuideSecurity || DEFAULT_SCORING_GUIDES.security,
      weight: Number(fields.weightSecurity) || 10,
    },
    {
      name: "Cost",
      description: DEFAULT_SCORING_GUIDES.cost,
      weight: Number(fields.weightCost) || 20,
    },
  ];

  let challenge;

  if (existingChallenge) {
    // Delete existing relation children and replace
    await prisma.challengeGuardrail.deleteMany({ where: { challengeId: existingChallenge.id } });
    await prisma.evaluationCriterion.deleteMany({ where: { challengeId: existingChallenge.id } });
    await prisma.challengeMilestoneTemplate.deleteMany({ where: { challengeId: existingChallenge.id } });

    challenge = await prisma.challenge.update({
      where: { id: existingChallenge.id },
      data: {
        title: fields.title || "Untitled Challenge Draft",
        domain: fields.areaTags?.[0] || fields.domain || "Urban Infrastructure",
        areaTags: Array.isArray(fields.areaTags) ? fields.areaTags : [],
        problemDescription: fields.problemDescription || null,
        problemBackground: fields.problemDescription || null, // legacy sync

        measureName: fields.measureName || null,
        measureUnit: fields.measureUnit || null,
        measureUnitOther: fields.measureUnitOther || null,
        baselineValue: fields.baselineValue !== undefined && fields.baselineValue !== "" ? Number(fields.baselineValue) : null,
        baselineDate: fields.baselineDate ? new Date(fields.baselineDate) : null,
        baselineSource: fields.baselineSource || null,
        targetValue: fields.targetValue !== undefined && fields.targetValue !== "" ? Number(fields.targetValue) : null,
        measurementMethod: fields.measurementMethod || null,
        baselineMetric: fields.measureName && fields.baselineValue !== undefined ? `${fields.measureName}: ${fields.baselineValue} ${fields.measureUnit || ""}` : null,
        targetMetric: fields.measureName && fields.targetValue !== undefined ? `${fields.measureName}: ${fields.targetValue} ${fields.measureUnit || ""}` : null,

        eligibilityLabel: fields.eligibilityLabel || "DPIIT-recognised startups",
        relaxationDecision: fields.relaxationDecision || null,
        ruleBasis: fields.ruleBasis || null,
        relaxationReason: fields.relaxationReason || null,
        applicationsOpenAt: fields.applicationsOpenAt ? new Date(fields.applicationsOpenAt) : null,
        applicationsCloseAt: fields.applicationsCloseAt ? new Date(fields.applicationsCloseAt) : null,
        closeShortReason: fields.closeShortReason || null,
        shortlistAnnounceBy: fields.shortlistAnnounceBy ? new Date(fields.shortlistAnnounceBy) : null,
        contactEmail: fields.contactEmail || null,
        evaluationMethod: fields.evaluationMethod || "Weighted quality + cost (QCBS)",
        evaluationMethodOther: fields.evaluationMethodOther || null,
        weightTechnical: Number(fields.weightTechnical) || 50,
        weightTeam: Number(fields.weightTeam) || 20,
        weightSecurity: Number(fields.weightSecurity) || 10,
        weightCost: Number(fields.weightCost) || 20,
        scoringGuideTechnical: fields.scoringGuideTechnical || DEFAULT_SCORING_GUIDES.technical,
        scoringGuideTeam: fields.scoringGuideTeam || DEFAULT_SCORING_GUIDES.team,
        scoringGuideSecurity: fields.scoringGuideSecurity || DEFAULT_SCORING_GUIDES.security,
        scoringGuideCost: DEFAULT_SCORING_GUIDES.cost,
        pilotsToSelect: Number(fields.pilotsToSelect) || 1,
        proposalsToEvaluate: Number(fields.proposalsToEvaluate) || 4,

        budgetCeiling: fields.budgetCeiling ? parseInt(fields.budgetCeiling, 10) : null,
        maxPerPilot: fields.maxPerPilot ? parseInt(fields.maxPerPilot, 10) : null,
        durationDays: fields.durationDays ? parseInt(fields.durationDays, 10) : 90,
        pilotScope: fields.pilotScope || null,
        areaMatchingNote: fields.areaMatchingNote || null,
        dataSensitivity: fields.dataSensitivity || "PUBLIC",
        dataSharedDescription: fields.dataSharedDescription || null,
        ipOption: fields.ipOption || "OPTION_A",
        ipCustomNote: fields.ipCustomNote || null,
        acknowledgement: fields.acknowledgement === true || fields.acknowledgement === "true",

        status: (existingChallenge?.status === "RECEIVED_FOR_REVISION" || !!existingChallenge?.returnRemarks) ? "RECEIVED_FOR_REVISION" : "DRAFT",

        guardrails: {
          create: guardrails.map((g: any) => ({
            name: g.name || "",
            direction: g.direction || "AT_LEAST",
            value: Number(g.value) || 0,
            unit: g.unit || "",
          })),
        },
        evaluationCriteria: {
          create: criteriaData,
        },
        milestoneTemplates: {
          create: milestones.map((m: any, idx: number) => ({
            sequence: idx + 1,
            name: m.name || `Milestone ${idx + 1}`,
            deliverable: m.deliverable || "",
            acceptanceTest: m.acceptanceTest || "",
            description: m.name ? `${m.name}: ${m.deliverable || ""}` : m.description || "",
            expectedEvidence: m.acceptanceTest || m.expectedEvidence || "",
            paymentPercent: Number(m.paymentPercent) || 0,
            paymentPct: Number(m.paymentPercent) || 0,
            dueDayOffset: Number(m.dueDayOffset) || (idx + 1) * 30,
          })),
        },
      },
    });
  } else {
    challenge = await prisma.challenge.create({
      data: {
        title: fields.title || "Untitled Challenge Draft",
        departmentId: user.departmentId,
        ownerUserId: user.id,
        domain: fields.areaTags?.[0] || fields.domain || "Urban Infrastructure",
        areaTags: Array.isArray(fields.areaTags) ? fields.areaTags : [],
        problemDescription: fields.problemDescription || null,
        problemBackground: fields.problemDescription || null,

        measureName: fields.measureName || null,
        measureUnit: fields.measureUnit || null,
        measureUnitOther: fields.measureUnitOther || null,
        baselineValue: fields.baselineValue !== undefined && fields.baselineValue !== "" ? Number(fields.baselineValue) : null,
        baselineDate: fields.baselineDate ? new Date(fields.baselineDate) : null,
        baselineSource: fields.baselineSource || null,
        targetValue: fields.targetValue !== undefined && fields.targetValue !== "" ? Number(fields.targetValue) : null,
        measurementMethod: fields.measurementMethod || null,
        baselineMetric: fields.measureName && fields.baselineValue !== undefined ? `${fields.measureName}: ${fields.baselineValue} ${fields.measureUnit || ""}` : null,
        targetMetric: fields.measureName && fields.targetValue !== undefined ? `${fields.measureName}: ${fields.targetValue} ${fields.measureUnit || ""}` : null,

        eligibilityLabel: fields.eligibilityLabel || "DPIIT-recognised startups",
        relaxationDecision: fields.relaxationDecision || null,
        ruleBasis: fields.ruleBasis || null,
        relaxationReason: fields.relaxationReason || null,
        applicationsOpenAt: fields.applicationsOpenAt ? new Date(fields.applicationsOpenAt) : null,
        applicationsCloseAt: fields.applicationsCloseAt ? new Date(fields.applicationsCloseAt) : null,
        closeShortReason: fields.closeShortReason || null,
        shortlistAnnounceBy: fields.shortlistAnnounceBy ? new Date(fields.shortlistAnnounceBy) : null,
        contactEmail: fields.contactEmail || null,
        evaluationMethod: fields.evaluationMethod || "Weighted quality + cost (QCBS)",
        evaluationMethodOther: fields.evaluationMethodOther || null,
        weightTechnical: Number(fields.weightTechnical) || 50,
        weightTeam: Number(fields.weightTeam) || 20,
        weightSecurity: Number(fields.weightSecurity) || 10,
        weightCost: Number(fields.weightCost) || 20,
        scoringGuideTechnical: fields.scoringGuideTechnical || DEFAULT_SCORING_GUIDES.technical,
        scoringGuideTeam: fields.scoringGuideTeam || DEFAULT_SCORING_GUIDES.team,
        scoringGuideSecurity: fields.scoringGuideSecurity || DEFAULT_SCORING_GUIDES.security,
        scoringGuideCost: DEFAULT_SCORING_GUIDES.cost,
        pilotsToSelect: Number(fields.pilotsToSelect) || 1,
        proposalsToEvaluate: Number(fields.proposalsToEvaluate) || 4,

        budgetCeiling: fields.budgetCeiling ? parseInt(fields.budgetCeiling, 10) : null,
        maxPerPilot: fields.maxPerPilot ? parseInt(fields.maxPerPilot, 10) : null,
        durationDays: fields.durationDays ? parseInt(fields.durationDays, 10) : 90,
        pilotScope: fields.pilotScope || null,
        areaMatchingNote: fields.areaMatchingNote || null,
        dataSensitivity: fields.dataSensitivity || "PUBLIC",
        dataSharedDescription: fields.dataSharedDescription || null,
        ipOption: fields.ipOption || "OPTION_A",
        ipCustomNote: fields.ipCustomNote || null,
        acknowledgement: fields.acknowledgement === true || fields.acknowledgement === "true",

        status: "DRAFT",

        guardrails: {
          create: guardrails.map((g: any) => ({
            name: g.name || "",
            direction: g.direction || "AT_LEAST",
            value: Number(g.value) || 0,
            unit: g.unit || "",
          })),
        },
        evaluationCriteria: {
          create: criteriaData,
        },
        milestoneTemplates: {
          create: milestones.map((m: any, idx: number) => ({
            sequence: idx + 1,
            name: m.name || `Milestone ${idx + 1}`,
            deliverable: m.deliverable || "",
            acceptanceTest: m.acceptanceTest || "",
            description: m.name ? `${m.name}: ${m.deliverable || ""}` : m.description || "",
            expectedEvidence: m.acceptanceTest || m.expectedEvidence || "",
            paymentPercent: Number(m.paymentPercent) || 0,
            paymentPct: Number(m.paymentPercent) || 0,
            dueDayOffset: Number(m.dueDayOffset) || (idx + 1) * 30,
          })),
        },
      },
    });
  }

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "CHALLENGE_DRAFT_SAVED",
      objectType: "Challenge",
      objectId: challenge.id,
      oldValue,
      newValue: JSON.stringify({ id: challenge.id, title: challenge.title, status: challenge.status }),
    },
  });

  return { success: true, challengeId: challenge.id };
}

export async function submitChallengeAction(data: any) {
  const user = await getSimulationUser();
  if (!user || !user.departmentId) {
    throw new Error("Unauthorized: Must be associated with a department");
  }

  // MANDATORY SERVER-SIDE VALIDATION USING ZOD SCHEMA
  const parsedData: ChallengeFormData = ChallengeFormSchema.parse(data);

  const existingChallenge = data.id
    ? await prisma.challenge.findUnique({ where: { id: data.id } })
    : await prisma.challenge.findFirst({
        where: { title: parsedData.title, departmentId: user.departmentId },
      });

  if (existingChallenge && existingChallenge.status === "PUBLISHED") {
    throw new Error("Published challenges are read-only and cannot be modified.");
  }

  const oldValue = existingChallenge ? JSON.stringify(existingChallenge) : null;

  const criteriaData = [
    {
      name: "Technical approach",
      description: parsedData.scoringGuideTechnical,
      weight: parsedData.weightTechnical,
    },
    {
      name: "Team capability and delivery plan",
      description: parsedData.scoringGuideTeam,
      weight: parsedData.weightTeam,
    },
    {
      name: "Security and data handling",
      description: parsedData.scoringGuideSecurity,
      weight: parsedData.weightSecurity,
    },
    {
      name: "Cost",
      description: DEFAULT_SCORING_GUIDES.cost,
      weight: parsedData.weightCost,
    },
  ];

  let challenge;

  if (existingChallenge) {
    await prisma.challengeGuardrail.deleteMany({ where: { challengeId: existingChallenge.id } });
    await prisma.evaluationCriterion.deleteMany({ where: { challengeId: existingChallenge.id } });
    await prisma.challengeMilestoneTemplate.deleteMany({ where: { challengeId: existingChallenge.id } });

    challenge = await prisma.challenge.update({
      where: { id: existingChallenge.id },
      data: {
        title: parsedData.title,
        domain: parsedData.areaTags[0],
        areaTags: parsedData.areaTags,
        problemDescription: parsedData.problemDescription,
        problemBackground: parsedData.problemDescription,

        measureName: parsedData.measureName,
        measureUnit: parsedData.measureUnit,
        measureUnitOther: parsedData.measureUnitOther || null,
        baselineValue: parsedData.baselineValue,
        baselineDate: new Date(parsedData.baselineDate),
        baselineSource: parsedData.baselineSource,
        targetValue: parsedData.targetValue,
        measurementMethod: parsedData.measurementMethod,
        baselineMetric: `${parsedData.measureName}: ${parsedData.baselineValue} ${parsedData.measureUnit === "other" ? parsedData.measureUnitOther : parsedData.measureUnit}`,
        targetMetric: `${parsedData.measureName}: ${parsedData.targetValue} ${parsedData.measureUnit === "other" ? parsedData.measureUnitOther : parsedData.measureUnit}`,

        eligibilityLabel: parsedData.eligibilityLabel,
        relaxationDecision: parsedData.relaxationDecision,
        ruleBasis: parsedData.ruleBasis || null,
        relaxationReason: parsedData.relaxationReason,
        applicationsOpenAt: new Date(parsedData.applicationsOpenAt),
        applicationsCloseAt: new Date(parsedData.applicationsCloseAt),
        closeShortReason: parsedData.closeShortReason || null,
        shortlistAnnounceBy: new Date(parsedData.shortlistAnnounceBy),
        contactEmail: parsedData.contactEmail,
        evaluationMethod: parsedData.evaluationMethod,
        evaluationMethodOther: parsedData.evaluationMethodOther || null,
        weightTechnical: parsedData.weightTechnical,
        weightTeam: parsedData.weightTeam,
        weightSecurity: parsedData.weightSecurity,
        weightCost: parsedData.weightCost,
        scoringGuideTechnical: parsedData.scoringGuideTechnical,
        scoringGuideTeam: parsedData.scoringGuideTeam,
        scoringGuideSecurity: parsedData.scoringGuideSecurity,
        scoringGuideCost: DEFAULT_SCORING_GUIDES.cost,
        pilotsToSelect: parsedData.pilotsToSelect,
        proposalsToEvaluate: parsedData.proposalsToEvaluate,

        budgetCeiling: parsedData.budgetCeiling,
        maxPerPilot: parsedData.maxPerPilot,
        durationDays: parsedData.durationDays,
        pilotScope: parsedData.pilotScope,
        areaMatchingNote: parsedData.areaMatchingNote || null,
        dataSensitivity: parsedData.dataSensitivity,
        dataSharedDescription: parsedData.dataSharedDescription || null,
        ipOption: parsedData.ipOption,
        ipCustomNote: parsedData.ipCustomNote || null,
        acknowledgement: parsedData.acknowledgement,

        status: "UNDER_REVIEW",
        returnRemarks: null,

        guardrails: {
          create: parsedData.guardrails.map((g) => ({
            name: g.name,
            direction: g.direction,
            value: g.value,
            unit: g.unit,
          })),
        },
        evaluationCriteria: {
          create: criteriaData,
        },
        milestoneTemplates: {
          create: parsedData.milestones.map((m, idx) => ({
            sequence: idx + 1,
            name: m.name,
            deliverable: m.deliverable,
            acceptanceTest: m.acceptanceTest,
            description: `${m.name}: ${m.deliverable}`,
            expectedEvidence: m.acceptanceTest,
            paymentPercent: m.paymentPercent,
            paymentPct: m.paymentPercent,
            dueDayOffset: m.dueDayOffset,
          })),
        },
      },
    });
  } else {
    challenge = await prisma.challenge.create({
      data: {
        title: parsedData.title,
        departmentId: user.departmentId,
        ownerUserId: user.id,
        domain: parsedData.areaTags[0],
        areaTags: parsedData.areaTags,
        problemDescription: parsedData.problemDescription,
        problemBackground: parsedData.problemDescription,

        measureName: parsedData.measureName,
        measureUnit: parsedData.measureUnit,
        measureUnitOther: parsedData.measureUnitOther || null,
        baselineValue: parsedData.baselineValue,
        baselineDate: new Date(parsedData.baselineDate),
        baselineSource: parsedData.baselineSource,
        targetValue: parsedData.targetValue,
        measurementMethod: parsedData.measurementMethod,
        baselineMetric: `${parsedData.measureName}: ${parsedData.baselineValue} ${parsedData.measureUnit === "other" ? parsedData.measureUnitOther : parsedData.measureUnit}`,
        targetMetric: `${parsedData.measureName}: ${parsedData.targetValue} ${parsedData.measureUnit === "other" ? parsedData.measureUnitOther : parsedData.measureUnit}`,

        eligibilityLabel: parsedData.eligibilityLabel,
        relaxationDecision: parsedData.relaxationDecision,
        ruleBasis: parsedData.ruleBasis || null,
        relaxationReason: parsedData.relaxationReason,
        applicationsOpenAt: new Date(parsedData.applicationsOpenAt),
        applicationsCloseAt: new Date(parsedData.applicationsCloseAt),
        closeShortReason: parsedData.closeShortReason || null,
        shortlistAnnounceBy: new Date(parsedData.shortlistAnnounceBy),
        contactEmail: parsedData.contactEmail,
        evaluationMethod: parsedData.evaluationMethod,
        evaluationMethodOther: parsedData.evaluationMethodOther || null,
        weightTechnical: parsedData.weightTechnical,
        weightTeam: parsedData.weightTeam,
        weightSecurity: parsedData.weightSecurity,
        weightCost: parsedData.weightCost,
        scoringGuideTechnical: parsedData.scoringGuideTechnical,
        scoringGuideTeam: parsedData.scoringGuideTeam,
        scoringGuideSecurity: parsedData.scoringGuideSecurity,
        scoringGuideCost: DEFAULT_SCORING_GUIDES.cost,
        pilotsToSelect: parsedData.pilotsToSelect,
        proposalsToEvaluate: parsedData.proposalsToEvaluate,

        budgetCeiling: parsedData.budgetCeiling,
        maxPerPilot: parsedData.maxPerPilot,
        durationDays: parsedData.durationDays,
        pilotScope: parsedData.pilotScope,
        areaMatchingNote: parsedData.areaMatchingNote || null,
        dataSensitivity: parsedData.dataSensitivity,
        dataSharedDescription: parsedData.dataSharedDescription || null,
        ipOption: parsedData.ipOption,
        ipCustomNote: parsedData.ipCustomNote || null,
        acknowledgement: parsedData.acknowledgement,

        status: "UNDER_REVIEW",

        guardrails: {
          create: parsedData.guardrails.map((g) => ({
            name: g.name,
            direction: g.direction,
            value: g.value,
            unit: g.unit,
          })),
        },
        evaluationCriteria: {
          create: criteriaData,
        },
        milestoneTemplates: {
          create: parsedData.milestones.map((m, idx) => ({
            sequence: idx + 1,
            name: m.name,
            deliverable: m.deliverable,
            acceptanceTest: m.acceptanceTest,
            description: `${m.name}: ${m.deliverable}`,
            expectedEvidence: m.acceptanceTest,
            paymentPercent: m.paymentPercent,
            paymentPct: m.paymentPercent,
            dueDayOffset: m.dueDayOffset,
          })),
        },
      },
    });
  }

  try {
    await (prisma as any).task.updateMany({
      where: { topic: challenge.title },
      data: { status: "Under Review" },
    });
  } catch (err) {
    console.error("Failed to update task status", err);
  }

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "CHALLENGE_SUBMITTED",
      objectType: "Challenge",
      objectId: challenge.id,
      oldValue,
      newValue: JSON.stringify({ id: challenge.id, title: challenge.title, status: "UNDER_REVIEW" }),
    },
  });

  revalidatePath("/studio");
  revalidatePath(`/studio/${challenge.id}`);
  return { success: true, challengeId: challenge.id };
}

export async function returnChallengeAction(challengeId: string, remarks: string) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some((r) => r.role.name === "DEPARTMENT_ADMIN")) {
    throw new Error("Unauthorized: Only Approvers (Department Admin) can return challenges.");
  }

  if (!remarks || remarks.trim().length === 0) {
    throw new Error("A written remark is mandatory when returning a challenge.");
  }

  const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
  if (!challenge) throw new Error("Challenge not found");

  if (challenge.status === "PUBLISHED") {
    throw new Error("Cannot return a challenge that is already PUBLISHED.");
  }

  const oldValue = JSON.stringify({ status: challenge.status, returnRemarks: challenge.returnRemarks });

  await prisma.challenge.update({
    where: { id: challengeId },
    data: {
      status: "RECEIVED_FOR_REVISION",
      returnRemarks: remarks.trim(),
    },
  });

  try {
    await (prisma as any).task.updateMany({
      where: { topic: challenge.title },
      data: { status: "Received for Revision" },
    });
  } catch (err) {
    console.error("Failed to update task status", err);
  }

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "CHALLENGE_RETURNED",
      objectType: "Challenge",
      objectId: challenge.id,
      oldValue,
      newValue: JSON.stringify({ status: "RECEIVED_FOR_REVISION", returnRemarks: remarks.trim() }),
    },
  });

  revalidatePath("/studio");
  revalidatePath("/roles/co");
  revalidatePath("/tasks");
  revalidatePath(`/studio/${challengeId}`);
  return { success: true };
}

export async function publishChallengeAction(
  challengeId: string,
  confirmations: {
    confirmRelaxationReviewed: boolean;
    confirmMethodPermitted: boolean;
    confirmBudgetAvailable: boolean;
  }
) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some((r) => r.role.name === "DEPARTMENT_ADMIN")) {
    throw new Error("Unauthorized: Only Approvers (Department Admin) can publish challenges.");
  }

  const { confirmRelaxationReviewed, confirmMethodPermitted, confirmBudgetAvailable } = confirmations || {};

  if (!confirmRelaxationReviewed || !confirmMethodPermitted || !confirmBudgetAvailable) {
    throw new Error(
      "Publishing requires all three mandatory administrative confirmations to be checked."
    );
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
  });
  if (!challenge) throw new Error("Challenge not found");

  const oldValue = JSON.stringify({ status: challenge.status });

  await prisma.challenge.update({
    where: { id: challengeId },
    data: {
      status: "PUBLISHED",
      confirmRelaxationReviewed: true,
      confirmMethodPermitted: true,
      confirmBudgetAvailable: true,
      publishedByUserId: user.id,
      publishedAt: new Date(),
      exemptionConfirmed: challenge.relaxationDecision === "APPLY",
      exemptionConfirmedBy: user.id,
      exemptionConfirmedAt: new Date(),
    },
  });

  try {
    await (prisma as any).task.updateMany({
      where: { topic: challenge.title },
      data: { status: "Published" },
    });
  } catch (err) {
    console.error("Failed to update task status", err);
  }

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "CHALLENGE_PUBLISHED",
      objectType: "Challenge",
      objectId: challengeId,
      oldValue,
      newValue: JSON.stringify({
        status: "PUBLISHED",
        publishedByUserId: user.id,
        confirmations: { confirmRelaxationReviewed, confirmMethodPermitted, confirmBudgetAvailable },
      }),
    },
  });

  revalidatePath("/studio");
  revalidatePath("/roles/co");
  revalidatePath("/tasks");
  revalidatePath("/discovery");
  revalidatePath("/challenges");
  revalidatePath(`/studio/${challengeId}`);
  return { success: true };
}

export async function getChallengesByTitlesAction(titles: string[]) {
  return prisma.challenge.findMany({
    where: { title: { in: titles } },
    select: { id: true, title: true, status: true, returnRemarks: true },
  });
}

export async function getChallengeByTitleAction(title: string) {
  return prisma.challenge.findFirst({
    where: { title },
    include: {
      department: true,
      guardrails: true,
      evaluationCriteria: true,
      milestoneTemplates: true,
    },
  });
}

export async function getChallengeByIdAction(id: string) {
  return prisma.challenge.findUnique({
    where: { id },
    include: {
      department: true,
      guardrails: true,
      evaluationCriteria: true,
      milestoneTemplates: { orderBy: { sequence: "asc" } },
      owner: true,
    },
  });
}

// Deprecated wrapper for old calls
export async function createChallengeAction(data: any) {
  if (data.actionType === "SUBMIT") {
    return submitChallengeAction(data);
  }
  return saveChallengeDraftAction(data);
}

export async function requestRevisionAction(challengeId: string, remarks: string) {
  return returnChallengeAction(challengeId, remarks);
}
