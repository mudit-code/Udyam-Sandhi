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

  // Aggregate counts ONLY
  const [
    received,
    pendingReview,
    needsCorrection,
    eligible,
    notEligible,
    longlisted,
    demoCount,
  ] = await Promise.all([
    prisma.application.count({
      where: { challengeId, status: { not: "DRAFT" } },
    }),
    prisma.application.count({
      where: { challengeId, status: "APPLICATION_SUBMITTED" },
    }),
    prisma.application.count({
      where: { challengeId, status: "NEEDS_CORRECTION" },
    }),
    prisma.application.count({
      where: { challengeId, status: "ELIGIBLE" },
    }),
    prisma.application.count({
      where: { challengeId, status: "INELIGIBLE" },
    }),
    prisma.application.count({
      where: { challengeId, status: "LONGLISTED" },
    }),
    prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(*)::int AS count FROM "Application" 
      WHERE "challengeId" = ${challengeId} AND "isDemo" = true
    `.then((r) => Number(r[0]?.count || 0)).catch(() => 0),
  ]);

  // Last 20 audit events for this challenge
  const auditLogs = await prisma.auditEvent.findMany({
    where: {
      OR: [
        { objectId: challengeId },
        { objectType: "Challenge", objectId: challengeId },
        {
          objectType: "Application",
          objectId: {
            in: (
              await prisma.application.findMany({
                where: { challengeId },
                select: { id: true },
              })
            ).map((a) => a.id),
          },
        },
      ],
    },
    orderBy: { timestamp: "desc" },
    take: 20,
  });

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
      demoCount,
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
  if (!user || !user.roles.some((r) => r.role.name === "DEPARTMENT_ADMIN")) {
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
  if (!user || !user.roles.some((r) => r.role.name === "DEPARTMENT_ADMIN")) {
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
  if (!user || !user.roles.some((r) => r.role.name === "DEPARTMENT_ADMIN" || r.role.name === "CHALLENGE_OWNER")) {
    throw new Error("Unauthorized: Only Department Admin or Challenge Owner can reopen application window.");
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
  });
  if (!challenge) throw new Error("Challenge not found");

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
  if (!user || !user.roles.some((r) => r.role.name === "DEPARTMENT_ADMIN")) {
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
  if (!user || !user.roles.some((r) => r.role.name === "CHALLENGE_OWNER")) {
    throw new Error("Unauthorized: Only Challenge Owner can fast-track the longlist.");
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { applications: true },
  });
  if (!challenge) throw new Error("Challenge not found");
  if (challenge.ownerUserId !== user.id) {
    throw new Error("Unauthorized: You do not own this challenge.");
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
      // Deterministic ratings: 5, 5, 4, 4, 4, 3, 3, 2...
      const rating = i === 0 || i === 1 ? 5 : i < 5 ? 4 : i < 10 ? 3 : 2;
      await prisma.application.update({
        where: { id: app.id },
        data: {
          status: "ELIGIBLE",
          recognitionChecked: true,
          areaFitConfirmed: true,
          approachFitRating: rating,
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

  // 2. Close the application window
  await prisma.challenge.update({
    where: { id: challengeId },
    data: { applicationsCloseAt: new Date(Date.now() - 1000) },
  });

  // 3. Confirm Longlist
  const res = await confirmLonglistAction(challengeId);

  revalidatePath(`/applications`);
  revalidatePath(`/evaluations`);
  revalidatePath(`/roles/co`);

  return { success: true, longlisted: res.longlisted };
}

