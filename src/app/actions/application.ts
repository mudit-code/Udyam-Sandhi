"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { Stage1ApplicationSchema, Stage1ApplicationInput } from "@/lib/validations/application";

/**
 * Shared service function to create/update and submit an application.
 * Runs shared Zod validation. Used by real submissions and demo generation.
 */
export async function createAndSubmitApplicationService({
  challengeId,
  startupId,
  data,
  isDemo = false,
  actorId,
}: {
  challengeId: string;
  startupId: string;
  data: Stage1ApplicationInput;
  isDemo?: boolean;
  actorId: string;
}) {
  // 1. Run shared Zod validation
  const validated = Stage1ApplicationSchema.parse(data);

  // 2. Fetch challenge
  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
  });

  if (!challenge || challenge.status !== "PUBLISHED") {
    throw new Error("Challenge is not published or does not exist");
  }

  // Check window if not demo
  if (!isDemo && challenge.applicationsCloseAt && new Date(challenge.applicationsCloseAt) < new Date()) {
    throw new Error("Applications for this challenge are closed.");
  }

  // 3. Upsert or update application
  let existingApp = await prisma.application.findUnique({
    where: {
      challengeId_startupId: {
        challengeId,
        startupId,
      },
    },
  });

  const now = new Date();
  const firstSubmittedAt = existingApp?.firstSubmittedAt || now;

  let application;
  if (!existingApp) {
    try {
      application = await prisma.application.create({
        data: {
          challengeId,
          startupId,
          status: "APPLICATION_SUBMITTED",
          eligibilityConfirmations: validated.eligibilityConfirmations,
          proposedApproach: validated.proposedApproach,
          relevantExperience: validated.relevantExperience,
          startWithinDays: validated.startWithinDays,
          needsFromDepartment: validated.needsFromDepartment,
          pilotReadiness: validated.readinessNote || null,
          dpiitCertificatePath: validated.dpiitCertificatePath,
          attachmentPaths: validated.attachmentPaths,
          declarations: validated.declarations,
          firstSubmittedAt,
          isDemo,
        },
      });
    } catch (createErr: any) {
      if (createErr?.message?.includes("isDemo")) {
        application = await prisma.application.create({
          data: {
            challengeId,
            startupId,
            status: "APPLICATION_SUBMITTED",
            eligibilityConfirmations: validated.eligibilityConfirmations,
            proposedApproach: validated.proposedApproach,
            relevantExperience: validated.relevantExperience,
            startWithinDays: validated.startWithinDays,
            needsFromDepartment: validated.needsFromDepartment,
            pilotReadiness: validated.readinessNote || null,
            dpiitCertificatePath: validated.dpiitCertificatePath,
            attachmentPaths: validated.attachmentPaths,
            declarations: validated.declarations,
            firstSubmittedAt,
          },
        });
        if (isDemo) {
          await prisma.$executeRaw`UPDATE "Application" SET "isDemo" = true WHERE "id" = ${application.id}`;
        }
      } else {
        throw createErr;
      }
    }
  } else {
    try {
      application = await prisma.application.update({
        where: { id: existingApp.id },
        data: {
          status: "APPLICATION_SUBMITTED",
          eligibilityConfirmations: validated.eligibilityConfirmations,
          proposedApproach: validated.proposedApproach,
          relevantExperience: validated.relevantExperience,
          startWithinDays: validated.startWithinDays,
          needsFromDepartment: validated.needsFromDepartment,
          pilotReadiness: validated.readinessNote || null,
          dpiitCertificatePath: validated.dpiitCertificatePath,
          attachmentPaths: validated.attachmentPaths,
          declarations: validated.declarations,
          firstSubmittedAt,
          isDemo,
        },
      });
    } catch (updateErr: any) {
      if (updateErr?.message?.includes("isDemo")) {
        application = await prisma.application.update({
          where: { id: existingApp.id },
          data: {
            status: "APPLICATION_SUBMITTED",
            eligibilityConfirmations: validated.eligibilityConfirmations,
            proposedApproach: validated.proposedApproach,
            relevantExperience: validated.relevantExperience,
            startWithinDays: validated.startWithinDays,
            needsFromDepartment: validated.needsFromDepartment,
            pilotReadiness: validated.readinessNote || null,
            dpiitCertificatePath: validated.dpiitCertificatePath,
            attachmentPaths: validated.attachmentPaths,
            declarations: validated.declarations,
            firstSubmittedAt,
          },
        });
        if (isDemo) {
          await prisma.$executeRaw`UPDATE "Application" SET "isDemo" = true WHERE "id" = ${application.id}`;
        }
      } else {
        throw updateErr;
      }
    }
  }

  // 4. Auto-assign evaluator: strictly the challenge's Challenge Owner
  if (challenge.ownerUserId) {
    const existingAssignment = await prisma.evaluationAssignment.findFirst({
      where: { applicationId: application.id, evaluatorId: challenge.ownerUserId },
    });
    if (!existingAssignment) {
      await prisma.evaluationAssignment.create({
        data: {
          applicationId: application.id,
          evaluatorId: challenge.ownerUserId,
        },
      });
    }
  }

  // 5. Audit Log
  await prisma.auditEvent.create({
    data: {
      actorId,
      action: isDemo ? "DEMO_APPLICATION_SUBMITTED" : "APPLICATION_SUBMITTED",
      objectType: "Application",
      objectId: application.id,
      newValue: "APPLICATION_SUBMITTED",
    },
  });

  return application;
}

export async function startApplication(challengeId: string) {
  const user = await getSimulationUser();
  if (!user || !user.startupId) {
    throw new Error("Unauthorized: Startup identity required");
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
  });

  if (!challenge || challenge.status !== "PUBLISHED") {
    throw new Error("Challenge is not published or does not exist");
  }

  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

  if (!isDemo && challenge.applicationsCloseAt && new Date(challenge.applicationsCloseAt) < new Date()) {
    throw new Error("Applications for this challenge are closed.");
  }

  // Check if existing application exists
  let app = await prisma.application.findUnique({
    where: {
      challengeId_startupId: {
        challengeId,
        startupId: user.startupId,
      },
    },
  });

  if (!app) {
    app = await prisma.application.create({
      data: {
        challengeId,
        startupId: user.startupId,
        status: "DRAFT",
        isDemo: isDemo,
      },
    });
  }

  return app.id;
}

export async function saveApplication(applicationId: string, data: any) {
  const user = await getSimulationUser();
  if (!user || !user.startupId) throw new Error("Unauthorized");

  const app = await prisma.application.findUnique({ 
    where: { id: applicationId },
    include: { challenge: true }
  });
  if (!app || app.startupId !== user.startupId) throw new Error("Unauthorized");
  if (app.status !== "DRAFT" && app.status !== "NEEDS_CORRECTION") {
    throw new Error("Cannot edit application in current status");
  }

  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false" || app.isDemo;
  if (!isDemo && app.challenge.applicationsCloseAt && new Date(app.challenge.applicationsCloseAt) < new Date()) {
    throw new Error("Application window has closed. Form is now read-only.");
  }

  await prisma.application.update({
    where: { id: applicationId },
    data: {
      eligibilityConfirmations: !!data.eligibilityConfirmations,
      proposedApproach: data.proposedApproach || null,
      relevantExperience: data.relevantExperience || null,
      startWithinDays: data.startWithinDays ? parseInt(data.startWithinDays) : null,
      needsFromDepartment: Array.isArray(data.needsFromDepartment) ? data.needsFromDepartment : [],
      pilotReadiness: data.readinessNote || data.pilotReadiness || null,
      dpiitCertificatePath: data.dpiitCertificatePath || null,
      attachmentPaths: Array.isArray(data.attachmentPaths) ? data.attachmentPaths : [],
      declarations: !!data.declarations,
    },
  });

  revalidatePath(`/applications/${applicationId}/edit`);
}

export async function submitApplication(applicationId: string, data?: any) {
  const user = await getSimulationUser();
  if (!user || !user.startupId) throw new Error("Unauthorized");

  const app = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { challenge: true },
  });
  if (!app || app.startupId !== user.startupId) throw new Error("Unauthorized");
  if (app.status !== "DRAFT" && app.status !== "NEEDS_CORRECTION") {
    throw new Error("Application already submitted or in review");
  }

  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false" || app.isDemo;
  if (!isDemo && app.challenge.applicationsCloseAt && new Date(app.challenge.applicationsCloseAt) < new Date()) {
    throw new Error("Application window has closed. Submissions are no longer accepted.");
  }

  const payload: Stage1ApplicationInput = {
    eligibilityConfirmations: data?.eligibilityConfirmations ?? app.eligibilityConfirmations,
    proposedApproach: data?.proposedApproach ?? app.proposedApproach ?? "",
    relevantExperience: data?.relevantExperience ?? app.relevantExperience ?? "",
    startWithinDays: data?.startWithinDays ? parseInt(data.startWithinDays) : (app.startWithinDays ?? 0),
    needsFromDepartment: data?.needsFromDepartment ?? app.needsFromDepartment ?? [],
    readinessNote: data?.readinessNote ?? app.pilotReadiness ?? "",
    dpiitCertificatePath: data?.dpiitCertificatePath ?? app.dpiitCertificatePath ?? "",
    attachmentPaths: data?.attachmentPaths ?? app.attachmentPaths ?? [],
    declarations: data?.declarations ?? app.declarations,
  };

  const isResubmission = app.status === "NEEDS_CORRECTION";

  const updated = await createAndSubmitApplicationService({
    challengeId: app.challengeId,
    startupId: user.startupId,
    data: payload,
    isDemo: app.isDemo,
    actorId: user.id,
  });

  if (isResubmission) {
    await prisma.auditEvent.create({
      data: {
        actorId: user.id,
        action: "APPLICATION_RESUBMITTED",
        objectType: "Application",
        objectId: applicationId,
        oldValue: "NEEDS_CORRECTION",
        newValue: "APPLICATION_SUBMITTED",
      },
    });
  }

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath(`/applications/${applicationId}/edit`);
  revalidatePath("/applications");
  revalidatePath("/evaluations");

  return updated.id;
}

export async function reapplyToChallenge(applicationId: string) {
  const user = await getSimulationUser();
  if (!user || !user.startupId) throw new Error("Unauthorized");

  const app = await prisma.application.findUnique({ 
    where: { id: applicationId },
    include: { challenge: true }
  });
  if (!app || app.startupId !== user.startupId) throw new Error("Unauthorized");
  if (app.status !== "INELIGIBLE" && app.status !== "NOT_ELIGIBLE") {
    throw new Error("Can only re-apply to ineligible applications");
  }

  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false" || app.isDemo;
  if (!isDemo && app.challenge.applicationsCloseAt && new Date(app.challenge.applicationsCloseAt) < new Date()) {
    throw new Error("Application window has closed.");
  }

  await prisma.application.update({
    where: { id: applicationId },
    data: {
      status: "DRAFT",
      eligibilityConfirmations: false,
      declarations: false,
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "APPLICATION_RESTARTED",
      objectType: "Application",
      objectId: applicationId,
    },
  });

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath(`/applications/${applicationId}/edit`);
  revalidatePath("/applications");

  return applicationId;
}

/**
 * Stage 1 Eligibility Review by Challenge Owner.
 * Strictly rejects DEPARTMENT_ADMIN.
 * Allowed only for the CHALLENGE_OWNER of that specific challenge.
 */
export async function reviewEligibility({
  applicationId,
  decision,
  recognitionChecked,
  areaFitConfirmed,
  reasonCodes = [],
  remark,
  approachFitRating,
}: {
  applicationId: string;
  decision: "ELIGIBLE" | "NOT_ELIGIBLE" | "NEEDS_CORRECTION";
  recognitionChecked: boolean;
  areaFitConfirmed: boolean;
  reasonCodes?: string[];
  remark: string;
  approachFitRating?: number;
}) {
  const user = await getSimulationUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  // Reject DEPARTMENT_ADMIN
  const isDeptAdmin = user.roles.some((r) => r.role.name === "DEPARTMENT_ADMIN");
  if (isDeptAdmin) {
    throw new Error("Unauthorized: Department Admins cannot review or score applications.");
  }

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { challenge: true },
  });

  if (!application) throw new Error("Application not found");

  // Enforce Challenge Owner for this specific challenge
  const isOwner = application.challenge.ownerUserId === user.id;
  if (!isOwner) {
    throw new Error("Unauthorized: Only the assigned Challenge Owner of this challenge can review applications.");
  }

  const isWindowOpen =
    !application.challenge.applicationsCloseAt ||
    new Date(application.challenge.applicationsCloseAt) > new Date();

  let finalStatus: string;

  if (decision === "ELIGIBLE") {
    if (!recognitionChecked) {
      throw new Error("Recognition must be confirmed by checking the certificate before marking Eligible.");
    }
    if (!approachFitRating || approachFitRating < 1 || approachFitRating > 5) {
      throw new Error("Approach fit rating (1 to 5) is required for eligible applications.");
    }
    finalStatus = "ELIGIBLE";
  } else {
    // Ineligible decision flow
    if (!reasonCodes || reasonCodes.length === 0) {
      throw new Error("Reason codes are required for disqualification or correction requests.");
    }
    if (!remark || remark.trim().length < 20) {
      throw new Error("Remark must be at least 20 characters explaining the decision.");
    }

    const canBeCorrected =
      reasonCodes.includes("RECOGNITION_NOT_EVIDENCED") ||
      reasonCodes.includes("DOCUMENT_UNCLEAR_OR_WRONG");

    if (canBeCorrected && isWindowOpen) {
      finalStatus = "NEEDS_CORRECTION";
    } else {
      finalStatus = "INELIGIBLE"; // Maps to NOT_ELIGIBLE in UI
    }
  }

  const oldStatus = application.status;

  await prisma.application.update({
    where: { id: applicationId },
    data: {
      status: finalStatus,
      recognitionChecked,
      areaFitConfirmed,
      eligibilityReasonCodes: finalStatus === "ELIGIBLE" ? [] : reasonCodes,
      eligibilityRemark: remark.trim(),
      approachFitRating: finalStatus === "ELIGIBLE" ? approachFitRating : null,
      reviewedById: user.id,
      reviewedAt: new Date(),
    },
  });

  await prisma.eligibilityReview.create({
    data: {
      applicationId,
      passed: finalStatus === "ELIGIBLE",
      reasonCodes: finalStatus === "ELIGIBLE" ? [] : reasonCodes,
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: `ELIGIBILITY_REVIEW_${finalStatus}`,
      objectType: "Application",
      objectId: applicationId,
      oldValue: oldStatus,
      newValue: JSON.stringify({
        status: finalStatus,
        rating: approachFitRating,
        reasons: reasonCodes,
        remark: remark.trim(),
      }),
    },
  });

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath(`/applications`);
  revalidatePath(`/evaluations`);
}

/**
 * Longlist Panel Confirmation Action by Challenge Owner.
 * Enabled only when applicationsCloseAt has passed.
 * Fails if any application is still SUBMITTED.
 * Converts remaining NEEDS_CORRECTION to NOT_ELIGIBLE.
 * Ranks top N eligible as LONGLISTED and the rest as NOT_ADVANCED.
 */
export async function confirmLonglistAction(challengeId: string) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");

  // Reject Department Admin
  const isDeptAdmin = user.roles.some((r) => r.role.name === "DEPARTMENT_ADMIN");
  if (isDeptAdmin) {
    throw new Error("Unauthorized: Department Admins cannot confirm the longlist.");
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { applications: true },
  });

  if (!challenge) throw new Error("Challenge not found");

  if (challenge.ownerUserId !== user.id) {
    throw new Error("Unauthorized: Only the assigned Challenge Owner can confirm the longlist.");
  }

  // Check window has closed
  if (challenge.applicationsCloseAt && new Date(challenge.applicationsCloseAt) > new Date()) {
    throw new Error("The application window must be closed before confirming the longlist.");
  }

  // Check if any application is still pending review
  const pendingSubmitted = await prisma.application.count({
    where: {
      challengeId,
      status: "APPLICATION_SUBMITTED",
    },
  });

  if (pendingSubmitted > 0) {
    throw new Error(
      `Cannot confirm longlist: ${pendingSubmitted} application(s) are still pending review. Please review all applications first.`
    );
  }

  // Convert any remaining NEEDS_CORRECTION applications to INELIGIBLE
  const uncorrectedApps = await prisma.application.findMany({
    where: { challengeId, status: "NEEDS_CORRECTION" },
  });

  for (const app of uncorrectedApps) {
    await prisma.application.update({
      where: { id: app.id },
      data: { status: "INELIGIBLE" },
    });
    await prisma.auditEvent.create({
      data: {
        actorId: user.id,
        action: "CORRECTION_WINDOW_EXPIRED",
        objectType: "Application",
        objectId: app.id,
        oldValue: "NEEDS_CORRECTION",
        newValue: "INELIGIBLE",
      },
    });
  }

  // Select and rank eligible applications
  const eligibleApps = await prisma.application.findMany({
    where: { challengeId, status: "ELIGIBLE" },
    orderBy: [
      { approachFitRating: "desc" },
      { firstSubmittedAt: "asc" },
    ],
  });

  const N = challenge.proposalsToEvaluate || 4;

  let rank = 1;
  const longlistUpdates = [];

  for (const app of eligibleApps) {
    const isTopN = rank <= N;
    const newStatus = isTopN ? "LONGLISTED" : "NOT_ADVANCED";

    await prisma.application.update({
      where: { id: app.id },
      data: {
        status: newStatus,
        longlistRank: rank,
      },
    });

    longlistUpdates.push({
      appId: app.id,
      rank,
      status: newStatus,
      rating: app.approachFitRating,
    });

    rank++;
  }

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "LONGLIST_CONFIRMED",
      objectType: "Challenge",
      objectId: challengeId,
      newValue: JSON.stringify({
        totalEligible: eligibleApps.length,
        cutoffN: N,
        longlistedCount: Math.min(eligibleApps.length, N),
        notAdvancedCount: Math.max(0, eligibleApps.length - N),
        updates: longlistUpdates,
      }),
    },
  });

  revalidatePath(`/applications`);
  revalidatePath(`/evaluations`);
  return { success: true, count: eligibleApps.length, longlisted: Math.min(eligibleApps.length, N) };
}

/**
 * Action: Forward Longlisted Applications to Evaluations Desk
 * Triggered after application window closes to push applications into Stage 2 evaluations.
 */
export async function forwardToEvaluationsAction(challengeId: string) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: {
      applications: {
        where: { status: { in: ["LONGLISTED", "STAGE2_SUBMITTED", "EVALUATION"] } },
      },
    },
  });

  if (!challenge) throw new Error("Challenge not found");

  const evaluatorId = challenge.ownerUserId || user.id;

  // Auto-create evaluation assignments for all longlisted / stage 2 applications
  let assignedCount = 0;
  for (const app of challenge.applications) {
    const existing = await prisma.evaluationAssignment.findFirst({
      where: { applicationId: app.id, evaluatorId },
    });
    if (!existing) {
      await prisma.evaluationAssignment.create({
        data: {
          applicationId: app.id,
          evaluatorId,
        },
      });
      assignedCount++;
    }
  }

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "FORWARDED_TO_STAGE2_EVALUATIONS",
      objectType: "Challenge",
      objectId: challengeId,
      newValue: JSON.stringify({
        totalLonglisted: challenge.applications.length,
        newlyAssigned: assignedCount,
      }),
    },
  });

  revalidatePath(`/applications`);
  revalidatePath(`/evaluations`);
  revalidatePath(`/roles/co`);

  return { success: true, count: challenge.applications.length, assignedCount };
}

/**
 * Action: Submit Stage 2 Technical Proposal & Attachments (by Startup)
 */
export async function submitStage2ApplicationAction({
  applicationId,
  data,
}: {
  applicationId: string;
  data: {
    executiveSummary: string;
    techArchitecture: string;
    deckFileName?: string;
    demoUrl?: string;
    specsFileName?: string;
    trialPlanFileName?: string;
    keyDeliverables?: string;
  };
}) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");

  const app = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { challenge: true, startup: true },
  });

  if (!app) throw new Error("Application not found");

  const isOwner = user.roles.some((r: any) =>
    ["CHALLENGE_OWNER", "DEPARTMENT_ADMIN", "ADMIN"].includes(r.role?.name || (r as any).name)
  );
  const isStartup = app.startupId === user.startupId;

  if (!isStartup && !isOwner) {
    throw new Error("Unauthorized to submit Stage 2 dossier for this startup.");
  }

  const sName = app.startup.name.replace(/\s+/g, "_");
  const stage2Attachments = [
    `STAGE2_DECK:${data.deckFileName || `${sName}_Stage2_Pitch_Deck.pdf`}`,
    ...(data.demoUrl ? [`STAGE2_DEMO:${data.demoUrl}`] : [`STAGE2_DEMO:https://demo.sandbox.gov.in/preview/${app.startupId}`]),
    `STAGE2_SPECS:${data.specsFileName || `${sName}_Technical_Specifications.pdf`}`,
    `STAGE2_TRIAL:${data.trialPlanFileName || `${sName}_Field_Trial_Plan.pdf`}`,
  ];

  const existing = (app.attachmentPaths || []).filter((p) => !p.startsWith("STAGE2_"));
  const mergedAttachments = [...existing, ...stage2Attachments];

  const stage2Payload = JSON.stringify({
    stage2Submitted: true,
    submittedAt: new Date().toISOString(),
    executiveSummary: data.executiveSummary,
    techArchitecture: data.techArchitecture,
    keyDeliverables: data.keyDeliverables,
    deckUrl: data.deckFileName || `${sName}_Stage2_Pitch_Deck.pdf`,
    demoUrl: data.demoUrl || `https://demo.sandbox.gov.in/preview/${app.startupId}`,
    specsUrl: data.specsFileName || `${sName}_Technical_Specifications.pdf`,
    trialPlan: data.trialPlanFileName || `${sName}_Field_Trial_Plan.pdf`,
  });

  await prisma.application.update({
    where: { id: applicationId },
    data: {
      status: "STAGE2_SUBMITTED",
      attachmentPaths: mergedAttachments,
      pilotReadiness: stage2Payload,
    },
  });

  // Ensure evaluator has assignment
  const evaluatorId = app.challenge.ownerUserId || user.id;
  const existingAssignment = await prisma.evaluationAssignment.findFirst({
    where: { applicationId: app.id, evaluatorId },
  });

  if (!existingAssignment) {
    await prisma.evaluationAssignment.create({
      data: {
        applicationId: app.id,
        evaluatorId,
      },
    });
  }

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "STAGE2_DOSSIER_SUBMITTED",
      objectType: "Application",
      objectId: applicationId,
      newValue: JSON.stringify({ startupId: app.startupId }),
    },
  });

  revalidatePath(`/applications`);
  revalidatePath(`/applications/${applicationId}`);
  revalidatePath(`/evaluations`);

  return { success: true };
}
