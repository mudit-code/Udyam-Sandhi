"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { createAndSubmitApplicationService, confirmLonglistAction } from "./application";
import { Stage1ApplicationInput } from "@/lib/validations/application";

function checkDemoMode() {
  const isDemo =
    process.env.NEXT_PUBLIC_DEMO_MODE !== "false" &&
    process.env.NEXT_PUBLIC_DEMO_MODE !== undefined
      ? process.env.NEXT_PUBLIC_DEMO_MODE === "true"
      : true;

  if (!isDemo) {
    throw new Error("Demo Mode is disabled. This action cannot be executed.");
  }
}

/**
 * Manage Dialog Data Loader:
 * Returns aggregate counts ONLY (never application content), key dates, and last 20 audit events.
 */
export async function getChallengeManageDataAction(challengeId: string) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { department: true },
  });

  if (!challenge) throw new Error("Challenge not found");

  // Fetch aggregate status counts, pilots, and challenge application IDs in parallel
  const [statusGroups, demoCount, appList, pilotsList] = await Promise.all([
    prisma.application.groupBy({
      by: ["status"],
      where: { challengeId },
      _count: { _all: true },
    }),
    prisma.application.count({
      where: { challengeId, isDemo: true },
    }),
    prisma.application.findMany({
      where: { challengeId },
      select: { id: true },
    }),
    prisma.pilot.findMany({
      where: { challengeId },
      select: { id: true, status: true },
    }),
  ]);

  const countByStatus: Record<string, number> = {};
  let received = 0;
  for (const group of statusGroups) {
    countByStatus[group.status] = group._count._all;
    if (group.status !== "DRAFT") {
      received += group._count._all;
    }
  }

  const pendingReview = countByStatus["APPLICATION_SUBMITTED"] || 0;
  const needsCorrection = countByStatus["NEEDS_CORRECTION"] || 0;
  const notEligible = countByStatus["INELIGIBLE"] || 0;

  // Applications that passed Stage 1 eligibility screening (including subsequent pipeline stages)
  const nonEligibleStatuses = new Set([
    "DRAFT",
    "APPLICATION_SUBMITTED",
    "NEEDS_CORRECTION",
    "INELIGIBLE",
  ]);
  let eligible = 0;
  for (const [st, count] of Object.entries(countByStatus)) {
    if (!nonEligibleStatuses.has(st)) {
      eligible += count;
    }
  }

  // Proposals that reached longlist confirmation or further
  const longlistedStatuses = new Set([
    "LONGLISTED",
    "STAGE2_SUBMITTED",
    "EVALUATION",
    "EVALUATION_COMPLETED",
    "SHORTLISTED_FOR_PILOT",
    "NOT_SHORTLISTED",
  ]);
  let longlisted = 0;
  for (const [st, count] of Object.entries(countByStatus)) {
    if (longlistedStatuses.has(st)) {
      longlisted += count;
    }
  }

  // Pilot stats: direct pilot records + applications shortlisted for pilot
  const shortlistedForPilot = countByStatus["SHORTLISTED_FOR_PILOT"] || 0;
  const totalPilots = Math.max(pilotsList.length, shortlistedForPilot);
  const activePilots = pilotsList.filter((p) =>
    ["ACTIVE", "PILOT_ACTIVE", "AWAITING", "IN_PROGRESS", "ACCEPTED"].includes(p.status)
  ).length;
  const completedPilots = pilotsList.filter((p) =>
    ["COMPLETED", "VALIDATED", "FINAL_APPROVED"].includes(p.status)
  ).length;

  const appIds = appList.map((a) => a.id);

  // Last 20 audit events for this challenge
  const auditLogs = await prisma.auditEvent.findMany({
    where: {
      OR: [
        { objectId: challengeId },
        { objectType: "Challenge", objectId: challengeId },
        ...(appIds.length > 0
          ? [
              {
                objectType: "Application",
                objectId: { in: appIds },
              },
            ]
          : []),
      ],
    },
    orderBy: { timestamp: "desc" },
    take: 20,
  });

  // Check if applications have been forwarded to Stage 2 by the Challenge Owner
  const forwardedEvent = await prisma.auditEvent.findFirst({
    where: {
      objectType: "Challenge",
      objectId: challengeId,
      action: { in: ["FORWARDED_TO_STAGE2", "FORWARDED_TO_STAGE2_EVALUATIONS"] },
    },
  });
  const hasStage2Apps =
    (countByStatus["STAGE2_SUBMITTED"] || 0) +
      (countByStatus["EVALUATION_COMPLETED"] || 0) +
      (countByStatus["SHORTLISTED_FOR_PILOT"] || 0) +
      (countByStatus["NOT_SHORTLISTED"] || 0) >
    0;
  const isForwardedToStage2 = Boolean(forwardedEvent) || hasStage2Apps;

  return {
    challenge: {
      id: challenge.id,
      title: challenge.title,
      departmentName: challenge.department?.name || "Department",
      status: challenge.status,
      applicationsOpenAt: challenge.applicationsOpenAt?.toISOString() || null,
      applicationsCloseAt: challenge.applicationsCloseAt?.toISOString() || null,
      shortlistAnnounceBy: challenge.shortlistAnnounceBy?.toISOString() || null,
      proposalsToEvaluate: challenge.proposalsToEvaluate || 4,
      pilotsToSelect: challenge.pilotsToSelect || 2,
    },
    aggregates: {
      received,
      pendingReview,
      needsCorrection,
      eligible,
      notEligible,
      longlisted,
      pilots: totalPilots,
      activePilots,
      completedPilots,
      demoCount,
      isForwardedToStage2,
    },
    auditLogs: auditLogs.map((log) => ({
      id: log.id,
      actorId: log.actorId,
      action: log.action,
      objectType: log.objectType,
      objectId: log.objectId,
      oldValue: log.oldValue,
      newValue: log.newValue,
      timestamp: log.timestamp.toISOString(),
    })),
  };
}

/**
 * Button 1: Generate Demo Applications
 * Mix: 13 eligible-looking and 3 not (or proportional for count 10-20).
 * Created through createAndSubmitApplicationService so validation runs.
 */
export async function generateDemoApplicationsAction(
  challengeId: string,
  rawCount: number = 16
) {
  checkDemoMode();

  const user = await getSimulationUser();
  if (
    !user ||
    !user.roles.some((r) =>
      ["DEPARTMENT_ADMIN", "ADMIN", "CHALLENGE_OWNER"].includes(
        r.role?.name || (r as any).name || ""
      )
    )
  ) {
    throw new Error("Unauthorized: Only Department Admin can invoke demo generation.");
  }

  const count = Math.max(10, Math.min(20, rawCount || 16));

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
  });
  if (!challenge) throw new Error("Challenge not found");

  // Check if demo applications already exist
  let existingDemoCount = 0;
  try {
    const rawRes = await prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(*)::int AS count FROM "Application" 
      WHERE "challengeId" = ${challengeId} AND "isDemo" = true
    `;
    existingDemoCount = Number(rawRes[0]?.count || 0);
  } catch (_) {
    try {
      existingDemoCount = await (prisma.application as any).count({
        where: { challengeId, isDemo: true },
      });
    } catch (_) {
      existingDemoCount = 0;
    }
  }

  if (existingDemoCount > 0) {
    throw new Error(
      `Demo applications (${existingDemoCount}) already exist for this challenge. Please click "Reset demo data" first.`
    );
  }

  const areaTag = challenge.areaTags?.[0] || "Civic Technology";
  const measure = challenge.measureName || "Operational Efficiency";
  const baseline = challenge.baselineValue ?? "Baseline";
  const target = challenge.targetValue ?? "Target";
  const unit = challenge.measureUnit || "units";

  // Predefined deterministic startup data
  const startupPool = [
    { name: "EcoSarthi Dynamics", cert: "DEMO-0001", sectors: [areaTag, "Smart Cities"], tier: 5 },
    { name: "Pravaah Flow Systems", cert: "DEMO-0002", sectors: [areaTag, "Infrastructure"], tier: 4 },
    { name: "JalRakshak IoT Labs", cert: "DEMO-0003", sectors: [areaTag, "IoT"], tier: 5 },
    { name: "Kshitij Urban AI", cert: "DEMO-0004", sectors: [areaTag, "AI Analytics"], tier: 3 },
    { name: "NagarSeva Automation", cert: "DEMO-0005", sectors: [areaTag, "Civic Tech"], tier: 4 },
    { name: "UrjaTrack Solutions", cert: "DEMO-0006", sectors: [areaTag, "CleanTech"], tier: 2 },
    { name: "GraminConnect Tech", cert: "DEMO-0007", sectors: [areaTag, "Rural Logistics"], tier: 3 },
    { name: "VayuNet Networks", cert: "DEMO-0008", sectors: [areaTag, "Sensing"], tier: 4 },
    { name: "SwachhPath Technologies", cert: "DEMO-0009", sectors: [areaTag, "Sanitation"], tier: 5 },
    { name: "Setu Urban Works", cert: "DEMO-0010", sectors: [areaTag, "GovTech"], tier: 3 },
    { name: "Drishti Edge Devices", cert: "DEMO-0011", sectors: [areaTag, "Embedded Systems"], tier: 4 },
    { name: "Samriddhi Civic AI", cert: "DEMO-0012", sectors: [areaTag, "Machine Learning"], tier: 2 },
    { name: "NavGati Logix Labs", cert: "DEMO-0013", sectors: [areaTag, "Logistics"], tier: 1 },
    // 3 Ineligible cases:
    { name: "FinPay Crypto Matrix", cert: "DEMO-0014", sectors: ["Cryptocurrency", "Online Gaming"], tier: 2, ineligibleType: "SECTORS" },
    { name: "UnclearDoc Innovate", cert: "DEMO-0015", sectors: [areaTag], tier: 3, ineligibleType: "UNCLEAR_DOC" },
    { name: "Mismatch Cert Alpha", cert: "DEMO-0016", sectors: [areaTag], tier: 3, ineligibleType: "CERT_MISMATCH" },
    { name: "Apex Drone Delivery", cert: "DEMO-0017", sectors: [areaTag], tier: 4 },
    { name: "Vanguard Civic Sensors", cert: "DEMO-0018", sectors: [areaTag], tier: 3 },
    { name: "Zenith Field Analytics", cert: "DEMO-0019", sectors: [areaTag], tier: 5 },
    { name: "Matrix Telemetry Pro", cert: "DEMO-0020", sectors: [areaTag], tier: 2 },
  ];

  const selectedList = startupPool.slice(0, count);

  for (let i = 0; i < selectedList.length; i++) {
    const item = selectedList[i];
    const startupId = `demo-startup-${challengeId.slice(-6)}-${i + 1}`;

    // Create demo startup
    await prisma.startup.upsert({
      where: { id: startupId },
      update: {
        name: item.name,
        dpiitNumber: item.cert,
        sectorTags: item.sectors,
        seededFromReal: false,
      },
      create: {
        id: startupId,
        name: item.name,
        description: `Synthetic demo startup registered for ${challenge.title}.`,
        dpiitNumber: item.cert,
        sectorTags: item.sectors,
        technologyTags: ["IoT", "Next.js", "AI", "Cloud"],
        relevantExperience: `Specialized in ${item.sectors.join(", ")} deployments with verified operational capacity.`,
        seededFromReal: false,
      },
    });

    // Generate quality tier text
    let approachText = "";
    let teamText = "";
    let readinessDays = 14;
    let needsList = ["Data access", "Field access"];
    let readinessNote = "Pre-configured hardware kits ready in staging facility.";
    let certPath = `DEMO_DPIIT_${item.cert}.pdf`;

    if (item.ineligibleType === "CERT_MISMATCH") {
      certPath = `DEMO_DPIIT_MISMATCH_DEMO-9999.pdf`; // Certificate number does not match profile
    } else if (item.ineligibleType === "UNCLEAR_DOC") {
      certPath = `DEMO_DPIIT_CORRUPTED_UNCLEAR.pdf`; // Document unclear / wrong
    }

    if (item.tier === 5) {
      approachText = `Our technical architecture is built specifically to address "${challenge.title}". We deploy hardened IoT edge telemetry and dynamic optimization models directly targeting ${measure} to shift performance from baseline ${baseline} ${unit} to the specified target of ${target} ${unit}. Automated integrity logs guarantee full adherence to statutory guardrails. The primary risk of sensor latency during adverse environmental conditions is mitigated through local edge caching and dual cellular failover.`;
      teamText = `Our engineering team includes 4 systems engineers, 2 data architects, and 1 dedicated civic field liaison with 5+ years of combined experience in municipal sandbox operations. Prior government work is not a statutory prerequisite, but our technical capability in low-power firmware and cloud pipelines ensures seamless trial execution.`;
      readinessDays = 10;
      needsList = ["Data access", "Field access", "Integration with existing systems"];
    } else if (item.tier === 4) {
      approachText = `We propose an end-to-end telemetry and monitoring platform for "${challenge.title}". Our algorithms track ${measure} in near real-time, targeting the shift from ${baseline} ${unit} to ${target} ${unit}. The solution incorporates continuous validation against stated guardrail parameters. The primary operational risk is user adoption by field personnel, which we mitigate via vernacular voice-assisted mobile workflows.`;
      teamText = `Our team comprises 3 full-stack engineers and 1 operations manager with extensive background in civic technology dashboards and enterprise integrations. The team possesses all necessary core competencies to execute the pilot within the 90-day duration.`;
      readinessDays = 15;
      needsList = ["Data access", "Field access"];
    } else if (item.tier === 3) {
      approachText = `Our platform offers cloud-hosted analytics and automated reporting for "${challenge.title}". We provide weekly performance dashboards to track ${measure} relative to baseline ${baseline} and target ${target}. Automated notifications keep supervisory officers informed. The main risk involves data integration with legacy databases, which we mitigate through standardized REST endpoints.`;
      teamText = `Our software team consists of 2 full-stack developers and a product designer experienced in cloud web portals. We have established delivery processes ensuring milestones are met on schedule.`;
      readinessDays = 21;
      needsList = ["Data access", "Staff time"];
    } else if (item.tier === 2) {
      approachText = `We plan to develop an analytics dashboard and notification system to assist the department in addressing "${challenge.title}". We aim to monitor ${measure} and provide suggestions on how to reach ${target} ${unit}. We will rely on periodic data exports from department records. The main risk is intermittent data availability from manual logging.`;
      teamText = `We are an early-stage team of passionate software developers with skills in web applications and databases. We are keen to expand our civic deployment portfolio.`;
      readinessDays = 45;
      needsList = ["Data access", "Staff time", "Nothing beyond the budget"];
    } else {
      approachText = `We propose a digital solution to help improve overall workflow for "${challenge.title}". By providing digital forms and tracking tools, we will help monitor ${measure} to work towards the department's goal of ${target} ${unit}. Data will be reviewed monthly. The primary challenge is getting timely operational feedback from field supervisors.`;
      teamText = `Our startup team has general software engineering capabilities across web technologies and is committed to dedicating necessary hours to complete pilot deliverables.`;
      readinessDays = 60;
      needsList = ["Nothing beyond the budget"];
    }

    const appInput: Stage1ApplicationInput = {
      eligibilityConfirmations: true,
      proposedApproach: approachText,
      relevantExperience: teamText,
      startWithinDays: readinessDays,
      needsFromDepartment: needsList,
      readinessNote: readinessNote,
      dpiitCertificatePath: certPath,
      attachmentPaths: [`${item.name.replace(/\s+/g, "_")}_Capability_Brief.pdf`],
      declarations: true,
    };

    // Submit through shared service function
    await createAndSubmitApplicationService({
      challengeId,
      startupId,
      data: appInput,
      isDemo: true,
      actorId: user.id,
    });
  }

  // Audit event
  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "DEMO_APPLICATIONS_GENERATED",
      objectType: "Challenge",
      objectId: challengeId,
      newValue: JSON.stringify({ count: selectedList.length }),
    },
  });

  revalidatePath(`/applications`);
  revalidatePath(`/roles/co`);
  revalidatePath(`/studio/${challengeId}`);

  return { success: true, count: selectedList.length };
}

/**
 * Button 2: Close Application Window Now
 */
export async function closeApplicationWindowAction(challengeId: string) {
  checkDemoMode();

  const user = await getSimulationUser();
  if (
    !user ||
    !user.roles.some((r) =>
      ["DEPARTMENT_ADMIN", "ADMIN", "CHALLENGE_OWNER"].includes(
        r.role?.name || (r as any).name || ""
      )
    )
  ) {
    throw new Error("Unauthorized: Only Department Admin can execute demo window close.");
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
  });
  if (!challenge) throw new Error("Challenge not found");

  const oldCloseAt = challenge.applicationsCloseAt;
  const now = new Date();

  await prisma.challenge.update({
    where: { id: challengeId },
    data: { applicationsCloseAt: now },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "DEMO_WINDOW_CLOSED_NOW",
      objectType: "Challenge",
      objectId: challengeId,
      oldValue: oldCloseAt?.toISOString() || "null",
      newValue: now.toISOString(),
    },
  });

  revalidatePath(`/applications`);
  revalidatePath(`/roles/co`);
  revalidatePath(`/studio/${challengeId}`);

  return { success: true, closedAt: now.toISOString() };
}

/**
 * Reopen Window Action:
 * Re-extends the application deadline by 21 days so startups can apply again.
 */
export async function reopenApplicationWindowAction(challengeId: string) {
  checkDemoMode();

  const user = await getSimulationUser();
  if (
    !user ||
    !user.roles.some((r) =>
      ["DEPARTMENT_ADMIN", "ADMIN", "CHALLENGE_OWNER"].includes(
        r.role?.name || (r as any).name || ""
      )
    )
  ) {
    throw new Error("Unauthorized: Only Department Admin or Challenge Owner can reopen application window.");
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
  });
  if (!challenge) throw new Error("Challenge not found");

  // Prevent reopening window if applications have already been forwarded to Stage 2 by CO
  const isForwarded = await prisma.auditEvent.findFirst({
    where: {
      objectType: "Challenge",
      objectId: challengeId,
      action: { in: ["FORWARDED_TO_STAGE2", "FORWARDED_TO_STAGE2_EVALUATIONS"] },
    },
  });
  if (isForwarded) {
    throw new Error("Cannot reopen application window: Applications have already been forwarded to Stage 2 by the Challenge Owner.");
  }

  const oldCloseAt = challenge.applicationsCloseAt;
  const newCloseAt = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000);

  await prisma.challenge.update({
    where: { id: challengeId },
    data: { applicationsCloseAt: newCloseAt },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "DEMO_WINDOW_REOPENED",
      objectType: "Challenge",
      objectId: challengeId,
      oldValue: oldCloseAt?.toISOString() || "null",
      newValue: newCloseAt.toISOString(),
    },
  });

  revalidatePath(`/applications`);
  revalidatePath(`/discovery`);
  revalidatePath(`/discovery/${challengeId}`);
  revalidatePath(`/roles/co`);
  revalidatePath(`/studio/${challengeId}`);

  return { success: true, closedAt: newCloseAt.toISOString() };
}

/**
 * Button 3: Reset Demo Data
 * Deletes ONLY isDemo applications and their demo startups for this challenge.
 */
export async function resetDemoDataAction(challengeId: string) {
  checkDemoMode();

  const user = await getSimulationUser();
  if (
    !user ||
    !user.roles.some((r) =>
      ["DEPARTMENT_ADMIN", "ADMIN", "CHALLENGE_OWNER"].includes(
        r.role?.name || (r as any).name || ""
      )
    )
  ) {
    throw new Error("Unauthorized: Only Department Admin can reset demo data.");
  }

  // Find all demo applications for this challenge
  let demoApps: Array<{ id: string; startupId: string }> = [];
  try {
    demoApps = await prisma.$queryRaw<Array<{ id: string; startupId: string }>>`
      SELECT "id", "startupId" FROM "Application" 
      WHERE "challengeId" = ${challengeId} AND "isDemo" = true
    `;
  } catch (_) {
    try {
      demoApps = await (prisma.application as any).findMany({
        where: { challengeId, isDemo: true },
        select: { id: true, startupId: true },
      });
    } catch (_) {
      demoApps = [];
    }
  }

  const demoAppIds = demoApps.map((a) => a.id);
  const demoStartupIds = demoApps.map((a) => a.startupId);

  // Delete evaluations & eligibility logs
  await prisma.criterionScore.deleteMany({
    where: {
      assignment: { applicationId: { in: demoAppIds } },
    },
  });

  await prisma.evaluationAssignment.deleteMany({
    where: { applicationId: { in: demoAppIds } },
  });

  await prisma.eligibilityReview.deleteMany({
    where: { applicationId: { in: demoAppIds } },
  });

  // Delete applications
  await prisma.application.deleteMany({
    where: { id: { in: demoAppIds } },
  });

  // Delete demo startups
  await prisma.startup.deleteMany({
    where: {
      id: { in: demoStartupIds },
      seededFromReal: false,
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "DEMO_DATA_RESET",
      objectType: "Challenge",
      objectId: challengeId,
      newValue: JSON.stringify({ deletedApps: demoAppIds.length }),
    },
  });

  revalidatePath(`/applications`);
  revalidatePath(`/roles/co`);
  revalidatePath(`/studio/${challengeId}`);

  return { success: true, count: demoAppIds.length };
}

/**
 * Fast-Track Longlist for Demo Simulation:
 * Automatically reviews all pending submitted applications with deterministic ratings,
 * expires the deadline, and confirms the Top-N longlist cut-off so that the 
 * Evaluation Desk is immediately populated for testing.
 */
export async function fastTrackLonglistAction(challengeId: string) {
  checkDemoMode();

  const user = await getSimulationUser();
  if (
    !user ||
    !user.roles.some((r) =>
      ["CHALLENGE_OWNER", "DEPARTMENT_ADMIN", "ADMIN"].includes(
        r.role?.name || (r as any).name || ""
      )
    )
  ) {
    throw new Error("Unauthorized: Only Challenge Owner or Admin can fast-track the longlist.");
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { applications: true },
  });
  if (!challenge) throw new Error("Challenge not found");

  const isOwner = challenge.ownerUserId === user.id;
  const isDeptAdmin = user.roles.some((r) =>
    ["DEPARTMENT_ADMIN", "ADMIN"].includes(r.role?.name || (r as any).name || "")
  );
  if (!isOwner && !isDeptAdmin) {
    throw new Error("Unauthorized: You do not own this challenge.");
  }

  // Guard: Auto-check is disabled once Stage 2 has started
  const stage2Audit = await prisma.auditEvent.findFirst({
    where: {
      objectType: "Challenge",
      objectId: challengeId,
      action: { in: ["FORWARDED_TO_STAGE2", "FORWARDED_TO_STAGE2_EVALUATIONS"] },
    },
  });
  const stage2AppCount = await prisma.application.count({
    where: {
      challengeId,
      status: {
        in: [
          "STAGE2_SUBMITTED",
          "EVALUATION",
          "EVALUATION_COMPLETED",
          "SHORTLISTED_FOR_PILOT",
          "NOT_SHORTLISTED",
        ],
      },
    },
  });
  if (stage2Audit || stage2AppCount > 0) {
    throw new Error("Action disabled: Stage 2 has already started for this challenge.");
  }

  // 1. Process all pending submitted applications
  const pendingApps = await prisma.application.findMany({
    where: { challengeId, status: "APPLICATION_SUBMITTED" },
    orderBy: { id: "asc" },
  });

  for (let i = 0; i < pendingApps.length; i++) {
    const app = pendingApps[i];
    const isDocMismatch =
      app.dpiitCertificatePath?.includes("MISMATCH") ||
      app.dpiitCertificatePath?.includes("CORRUPTED") ||
      app.dpiitCertificatePath?.includes("UNCLEAR");

    if (isDocMismatch) {
      await prisma.application.update({
        where: { id: app.id },
        data: {
          status: "INELIGIBLE",
          recognitionChecked: false,
          areaFitConfirmed: false,
          eligibilityReasonCodes: ["DOC_UNREADABLE"],
          eligibilityRemark: "DPIIT recognition certificate does not match profile or is unreadable.",
          reviewedById: user.id,
          reviewedAt: new Date(),
        },
      });
      await prisma.eligibilityReview.create({
        data: {
          applicationId: app.id,
          passed: false,
          reasonCodes: ["DOC_UNREADABLE"],
        },
      });
    } else {
      await prisma.application.update({
        where: { id: app.id },
        data: {
          status: "ELIGIBLE",
          recognitionChecked: true,
          areaFitConfirmed: true,
          approachFitRating: null,
          reviewedById: user.id,
          reviewedAt: new Date(),
        },
      });
      await prisma.eligibilityReview.create({
        data: {
          applicationId: app.id,
          passed: true,
          reasonCodes: [],
        },
      });
    }
  }

  const isWindowOpen =
    !challenge.applicationsCloseAt ||
    new Date(challenge.applicationsCloseAt) > new Date();

  if (isWindowOpen) {
    throw new Error("Application window is still open. Actions are locked until the application window is closed by the Department Admin.");
  }

  // 3. Confirm Longlist directly for simulation
  const eligibleApps = await prisma.application.findMany({
    where: { challengeId, status: "ELIGIBLE" },
    orderBy: [
      { firstSubmittedAt: "asc" },
    ],
  });

  let rank = 1;
  const longlistUpdates = [];

  for (const elApp of eligibleApps) {
    const newStatus = "LONGLISTED";

    await prisma.application.update({
      where: { id: elApp.id },
      data: {
        status: newStatus,
        longlistRank: rank,
      },
    });

    longlistUpdates.push({
      appId: elApp.id,
      rank,
      status: newStatus,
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
        longlistedCount: eligibleApps.length,
        updates: longlistUpdates,
      }),
    },
  });

  revalidatePath(`/applications`);
  revalidatePath(`/evaluations`);
  revalidatePath(`/roles/co`);

  return { success: true, longlisted: eligibleApps.length };
}

/**
 * Button: Generate Stage 2 Demo Dossiers
 * Populates realistic Stage 2 attachments (PPT Deck, Demo Video link, Technical Architecture, Field Trial Plan)
 * for all longlisted proposals, and ensures evaluation assignments exist for the Challenge Owner.
 */
export async function generateStage2DemoDataAction(challengeId: string) {
  checkDemoMode();

  const user = await getSimulationUser();
  if (
    !user ||
    !user.roles.some((r) =>
      ["DEPARTMENT_ADMIN", "ADMIN", "CHALLENGE_OWNER"].includes(
        r.role?.name || (r as any).name || ""
      )
    )
  ) {
    throw new Error("Unauthorized: Only Admin or Challenge Owner can generate Stage 2 demo data.");
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
  });
  if (!challenge) throw new Error("Challenge not found");

  // Find all eligible longlisted demo applications (demo generated applications only)
  const longlistedApps = await prisma.application.findMany({
    where: {
      challengeId,
      status: { in: ["LONGLISTED", "STAGE2_SUBMITTED"] },
      isDemo: true,
    },
    include: { startup: true },
  });

  if (longlistedApps.length === 0) {
    throw new Error("No eligible longlisted demo applications found for this challenge. Please ensure applications have been marked eligible and longlisted first.");
  }

  for (let i = 0; i < longlistedApps.length; i++) {
    const app = longlistedApps[i];
    const sName = app.startup.name.replace(/\s+/g, "_");

    const stage2Attachments = [
      `STAGE2_DECK:${sName}_Stage2_Technical_Pitch_Deck.pdf`,
      `STAGE2_DEMO:https://demo.sandbox.gov.in/preview/${app.startupId}`,
      `STAGE2_SPECS:${sName}_System_Architecture_Specs.pdf`,
      `STAGE2_TRIAL:${sName}_90Day_Field_Deployment_Plan.pdf`,
    ];

    // Merge with any existing non-stage2 attachments
    const existing = (app.attachmentPaths || []).filter((p) => !p.startsWith("STAGE2_"));
    const mergedAttachments = [...existing, ...stage2Attachments];

    const stage2Summary = JSON.stringify({
      stage2Submitted: true,
      submittedAt: new Date().toISOString(),
      executiveSummary: `Comprehensive Stage 2 Technical Proposal by ${app.startup.name} addressing "${challenge.title}". Features hardened low-latency telemetry pipelines, modular sensor architectures, automated SLA compliance monitoring, and dedicated municipal sandbox staging.`,
      techArchitecture: `Microservices-based cloud platform with edge-computed inference models, AES-256 encrypted telematics, and direct OpenAPI integration with departmental dispatch systems.`,
      deckUrl: `${sName}_Stage2_Technical_Pitch_Deck.pdf`,
      demoUrl: `https://demo.sandbox.gov.in/preview/${app.startupId}`,
      specsUrl: `${sName}_System_Architecture_Specs.pdf`,
      trialPlan: `${sName}_90Day_Field_Deployment_Plan.pdf`,
    });

    await prisma.application.update({
      where: { id: app.id },
      data: {
        status: "STAGE2_SUBMITTED",
        attachmentPaths: mergedAttachments,
        pilotReadiness: stage2Summary,
      },
    });

    // Ensure evaluation assignment exists
    const evaluatorId = challenge.ownerUserId || user.id;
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
  }

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "STAGE2_DEMO_DATA_GENERATED",
      objectType: "Challenge",
      objectId: challengeId,
      newValue: JSON.stringify({ count: longlistedApps.length }),
    },
  });

  revalidatePath(`/applications`);
  revalidatePath(`/evaluations`);
  revalidatePath(`/roles/co`);

  return { success: true, count: longlistedApps.length };
}

/**
 * Demo Evaluate Action:
 * - Scores the Stage 2 evaluation list randomly across QCBS evaluation criteria.
 * - Shortlists 2-3 random startups total.
 * - ALWAYS shortlists manual-filled startups (app.isDemo === false).
 * - Forwards shortlisted startups strictly to Admin's pilot list (creates Pilot and PilotMilestone records with PILOT_ACTIVE).
 * - Non-shortlisted startups receive NOT_SHORTLISTED status and any previous pilot records are cleaned up.
 * - Accessible to Challenge Owner and Admin for evaluation simulation.
 */
export async function demoEvaluateAction(challengeId?: string) {
  checkDemoMode();

  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");

  // Determine which challenges to evaluate
  let targetChallengeIds: string[] = [];
  if (challengeId && challengeId !== "ALL") {
    targetChallengeIds = [challengeId];
  } else {
    const userChallenges = await prisma.challenge.findMany({
      where: {
        OR: [
          { ownerUserId: user.id },
          ...(user.departmentId ? [{ departmentId: user.departmentId }] : []),
        ],
      },
      select: { id: true },
    });
    targetChallengeIds = userChallenges.map((c) => c.id);
  }

  if (targetChallengeIds.length === 0) {
    throw new Error("No challenges found to evaluate.");
  }

  let totalEvaluated = 0;
  let totalShortlisted = 0;
  const shortlistedStartupNames: string[] = [];

  for (const cId of targetChallengeIds) {
    const challenge = await prisma.challenge.findUnique({
      where: { id: cId },
      include: {
        evaluationCriteria: true,
        milestoneTemplates: { orderBy: { sequence: "asc" } },
      },
    });

    if (!challenge) continue;

    // Ensure evaluation criteria exist (create standard QCBS if missing)
    let criteria = challenge.evaluationCriteria;
    if (criteria.length === 0) {
      const defaultCriteria = [
        { name: "Technical Architecture & Scalability", weight: 35, description: "System design, cloud/edge architecture, and scalability" },
        { name: "Feasibility & Field Readiness", weight: 35, description: "Pilot readiness, trial plan, and implementation feasibility" },
        { name: "Cost Effectiveness & Civic Impact", weight: 30, description: "TCO, alignment with departmental guidelines, and social return" },
      ];
      for (const dc of defaultCriteria) {
        await prisma.evaluationCriterion.create({
          data: {
            challengeId: cId,
            name: dc.name,
            weight: dc.weight,
            description: dc.description,
          },
        });
      }
      criteria = await prisma.evaluationCriterion.findMany({
        where: { challengeId: cId },
      });
    }

    // Find Stage 2 submitted applications
    const stage2Apps = await prisma.application.findMany({
      where: {
        challengeId: cId,
        status: { in: ["STAGE2_SUBMITTED", "EVALUATION", "EVALUATION_COMPLETED", "SHORTLISTED_FOR_PILOT", "NOT_SHORTLISTED"] },
      },
      include: {
        startup: true,
      },
    });

    if (stage2Apps.length === 0) {
      continue;
    }

    // Ensure evaluation assignments exist
    const evaluatorId = challenge.ownerUserId || user.id;
    for (const app of stage2Apps) {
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
    }

    const assignments = await prisma.evaluationAssignment.findMany({
      where: {
        applicationId: { in: stage2Apps.map((a) => a.id) },
        evaluatorId,
      },
      include: {
        application: {
          include: { startup: true },
        },
      },
    });

    if (assignments.length === 0) continue;

    // Partition into manual vs demo applications
    // MANDATORY REQUIREMENT: ALWAYS shortlist manual-filled startups
    const manualAssignments = assignments.filter(
      (a) => !a.application.isDemo || a.application.startup.seededFromReal || a.application.startup.name === "TechInnovate Solutions"
    );
    const demoAssignments = assignments.filter(
      (a) => a.application.isDemo && !a.application.startup.seededFromReal && a.application.startup.name !== "TechInnovate Solutions"
    );

    const shortlistedAssignmentIds = new Set<string>();

    // 1. Unconditionally shortlist ALL manual filled startups
    for (const ma of manualAssignments) {
      shortlistedAssignmentIds.add(ma.id);
    }

    // 2. Target total between 2 and 3 startups total
    const targetCount = Math.min(
      assignments.length,
      Math.max(shortlistedAssignmentIds.size, Math.floor(Math.random() * 2) + 2) // 2 or 3
    );

    // 3. Fill remaining slots with randomly selected demo assignments
    const shuffledDemo = [...demoAssignments].sort(() => Math.random() - 0.5);
    for (const da of shuffledDemo) {
      if (shortlistedAssignmentIds.size >= targetCount) break;
      shortlistedAssignmentIds.add(da.id);
    }

    const defaultMilestones = [
      {
        sequence: 1,
        name: "M1: Architecture Freeze & Sandbox Provisioning",
        deliverable: "Interface specification and sandbox deployment",
        acceptanceTest: "End-to-end sandbox connectivity and data schema handshake",
        paymentPercent: 30,
        dueDayOffset: 30,
      },
      {
        sequence: 2,
        name: "M2: Prototype Pilot Testing & Field Telemetry",
        deliverable: "Live sensor feeds and operational dashboard validation",
        acceptanceTest: "99.2% uptime over 14 continuous days with real field data",
        paymentPercent: 40,
        dueDayOffset: 60,
      },
      {
        sequence: 3,
        name: "M3: Final Field Validation & Outcomes Sign-off",
        deliverable: "Comprehensive validation report and municipal deployment audit",
        acceptanceTest: "Verification by designated technical officer and compliance audit",
        paymentPercent: 30,
        dueDayOffset: 90,
      },
    ];

    const milestoneTemplates =
      challenge.milestoneTemplates.length > 0
        ? challenge.milestoneTemplates
        : defaultMilestones;

    // Score and process each assignment
    for (const a of assignments) {
      const isShortlisted = shortlistedAssignmentIds.has(a.id);
      const app = a.application;

      // Delete previous criterion scores for clean scoring
      await prisma.criterionScore.deleteMany({
        where: { assignmentId: a.id },
      });

      // Score each criterion
      // Shortlisted: top scores (86..98)
      // Non-shortlisted: lower/moderate scores (52..74)
      for (const crit of criteria) {
        const score = isShortlisted
          ? Math.floor(Math.random() * 13) + 86 // 86..98
          : Math.floor(Math.random() * 23) + 52; // 52..74

        const notes = isShortlisted
          ? `Exceptional rating on ${crit.name}. Verified microservice architecture, robust sandbox readiness, and comprehensive 90-day execution milestones.`
          : `Demonstrates potential on ${crit.name}, but lacks the necessary low-latency telemetry resilience and hardware specs for immediate pilot sandbox deployment.`;

        await prisma.criterionScore.create({
          data: {
            assignmentId: a.id,
            criterionId: crit.id,
            score,
            notes,
          },
        });
      }

      // Mark assignment as submitted
      await prisma.evaluationAssignment.update({
        where: { id: a.id },
        data: {
          submitted: true,
          submittedAt: new Date(),
          conflictDeclared: false,
          conflictNotes: null,
        },
      });

      if (isShortlisted) {
        // Mark application as SHORTLISTED_FOR_PILOT
        await prisma.application.update({
          where: { id: app.id },
          data: { status: "SHORTLISTED_FOR_PILOT" },
        });

        shortlistedStartupNames.push(app.startup.name);
        totalShortlisted++;

        // Forward to Admin's pilot list: Create or activate Pilot record
        let pilot = await prisma.pilot.findFirst({
          where: { challengeId: cId, applicationId: app.id },
        });

        if (!pilot) {
          pilot = await prisma.pilot.create({
            data: {
              challengeId: cId,
              applicationId: app.id,
              status: "AWAITING",
            },
          });
        } else {
          await prisma.pilot.update({
            where: { id: pilot.id },
            data: { status: "AWAITING" },
          });
        }

        // Ensure Pilot milestones exist
        const milestoneCount = await prisma.pilotMilestone.count({
          where: { pilotId: pilot.id },
        });

        if (milestoneCount === 0) {
          for (const t of milestoneTemplates) {
            const offset = (t as any).dueDayOffset || (t.sequence * 30);
            await prisma.pilotMilestone.create({
              data: {
                pilotId: pilot.id,
                sequence: t.sequence,
                name: (t as any).name || (t as any).description?.split(":")[0] || `Milestone ${t.sequence}`,
                deliverable: (t as any).deliverable || (t as any).description || "Deliverable submission",
                acceptanceTest: (t as any).acceptanceTest || (t as any).expectedEvidence || "Acceptance criteria sign-off",
                paymentPercent: (t as any).paymentPercent || (t as any).paymentPct || 30,
                dueDayOffset: offset,
                description: (t as any).description || (t as any).name || "Pilot milestone",
                dueDate: new Date(Date.now() + offset * 24 * 60 * 60 * 1000),
                paymentPct: (t as any).paymentPercent || (t as any).paymentPct || 30,
                status: "PENDING",
              },
            });
          }
        }
      } else {
        // Non-shortlisted: status NOT_SHORTLISTED
        await prisma.application.update({
          where: { id: app.id },
          data: { status: "NOT_SHORTLISTED" },
        });

        // Clean up any stale pilot records for non-shortlisted
        const existingStalePilots = await prisma.pilot.findMany({
          where: { challengeId: cId, applicationId: app.id },
        });
        for (const sp of existingStalePilots) {
          await prisma.pilotMilestone.deleteMany({ where: { pilotId: sp.id } });
          await prisma.pilot.delete({ where: { id: sp.id } });
        }
      }

      totalEvaluated++;
    }

    await prisma.auditEvent.create({
      data: {
        actorId: user.id,
        action: "STAGE2_DEMO_EVALUATION_COMPLETED",
        objectType: "Challenge",
        objectId: cId,
        newValue: JSON.stringify({
          evaluatedCount: assignments.length,
          shortlistedCount: shortlistedAssignmentIds.size,
          shortlistedStartupNames,
        }),
      },
    });
  }

  revalidatePath("/evaluations");
  revalidatePath("/pilots");
  revalidatePath("/applications");
  revalidatePath("/roles/co");
  revalidatePath("/dashboard");

  return {
    success: true,
    totalEvaluated,
    totalShortlisted,
    shortlistedStartupNames,
  };
}

