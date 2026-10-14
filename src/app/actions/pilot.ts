"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// --- Phase 6: Milestones + Evidence + Payment Status ---

export async function submitMilestoneEvidence(
  milestoneId: string, 
  evidenceText: string,
  attachment?: { name: string; url?: string; size?: string } | null
) {
  const user = await getSimulationUser();
  if (!user || !user.startupId) throw new Error("Unauthorized");

  const milestone = await prisma.pilotMilestone.findUnique({
    where: { id: milestoneId },
    include: { pilot: { include: { application: true } } }
  });

  if (!milestone || milestone.pilot.application.startupId !== user.startupId) {
    throw new Error("Unauthorized");
  }

  let finalEvidenceText = evidenceText;
  if (attachment?.name) {
    const attachMeta = `[ATTACHMENT_FILE: ${attachment.name} | url: ${attachment.url || `/api/tasks/download?file=${encodeURIComponent(attachment.name)}`} | size: ${attachment.size || '2.4 MB'}]`;
    finalEvidenceText = `${evidenceText}\n\n${attachMeta}`;
  }

  await prisma.pilotMilestone.update({
    where: { id: milestoneId },
    data: {
      status: 'SUBMITTED',
      evidenceText: finalEvidenceText,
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
      newValue: attachment?.name ? `Evidence with attachment: ${attachment.name}` : 'Evidence submitted',
    }
  });

  revalidatePath(`/pilots/${milestone.pilotId}`);
}

export async function approveMilestone(milestoneId: string, approved: boolean) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'PILOT_MANAGER')) {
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

export async function releasePayment(paymentRequestId: string) {
  const user = await getSimulationUser();
  if (!user) {
    throw new Error("Unauthorized: Please log in.");
  }

  const isAuthorized = user.roles.some((r: any) =>
    ['DEPARTMENT_ADMIN', 'ADMIN', 'PROCUREMENT_OFFICER'].includes(r.role?.name || r.role || r.name)
  );

  if (!isAuthorized) {
    throw new Error("Unauthorized: Only Department Admin or Procurement Officer can release payments.");
  }

  const payment = await prisma.paymentRequest.findUnique({
    where: { id: paymentRequestId },
    include: { milestone: { include: { pilot: true } } }
  });

  if (!payment) throw new Error("Payment request not found.");
  if (payment.status !== 'REQUESTED') {
    throw new Error(`Invalid state: Payment request status is '${payment.status}'. Expected 'REQUESTED'.`);
  }

  // Segregation of duties: Pilot Manager who approved shouldn't release if other roles exist, but allow Dept Admin
  const isDeptAdmin = user.roles.some((r: any) =>
    ['DEPARTMENT_ADMIN', 'ADMIN'].includes(r.role?.name || r.role || r.name)
  );
  if (!isDeptAdmin && payment.milestone.approvedById === user.id) {
    throw new Error("Segregation of Duties Violation: You cannot release payment for a milestone you approved.");
  }

  await prisma.paymentRequest.update({
    where: { id: paymentRequestId },
    data: {
      status: 'RELEASED',
      processedById: user.id
    }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: 'PAYMENT_RELEASED',
      objectType: 'PaymentRequest',
      objectId: paymentRequestId,
      newValue: JSON.stringify({
        status: 'RELEASED',
        releasedBy: user.name || user.email,
        releasedAt: new Date()
      })
    }
  });

  revalidatePath(`/pilots/${payment.milestone.pilotId}`);
  return { success: true };
}

export async function processPayment(paymentRequestId: string) {
  return releasePayment(paymentRequestId);
}

export async function confirmPaymentReceived(paymentRequestId: string) {
  const user = await getSimulationUser();
  if (!user) {
    throw new Error("Unauthorized: Please log in.");
  }

  const payment = await prisma.paymentRequest.findUnique({
    where: { id: paymentRequestId },
    include: {
      milestone: {
        include: {
          pilot: {
            include: {
              application: {
                include: { startup: true }
              }
            }
          }
        }
      }
    }
  });

  if (!payment) throw new Error("Payment request not found.");
  if (payment.status !== 'RELEASED') {
    throw new Error(`Cannot confirm payment in status '${payment.status}'. Expected 'RELEASED'.`);
  }

  const isStartup = user.roles.some((r: any) =>
    (r.role?.name || r.role || r.name) === 'STARTUP'
  );

  if (!isStartup) {
    throw new Error("Unauthorized: Only the startup can confirm payment receipt.");
  }

  // Verify they own the pilot application
  if (user.startupId && user.startupId !== payment.milestone.pilot.application.startupId) {
    throw new Error("Unauthorized: You can only confirm payment for your own startup.");
  }

  await prisma.paymentRequest.update({
    where: { id: paymentRequestId },
    data: {
      status: 'CONFIRMED',
      updatedAt: new Date(),
    }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: 'PAYMENT_CONFIRMED',
      objectType: 'PaymentRequest',
      objectId: paymentRequestId,
      newValue: JSON.stringify({
        status: 'CONFIRMED',
        confirmedBy: user.name || user.email,
        confirmedAt: new Date()
      })
    }
  });

  revalidatePath(`/pilots/${payment.milestone.pilotId}`);
  return { success: true };
}

// --- Phase 7: Independent Validation ---

export async function submitValidation(pilotId: string, verdict: string, notes: string, actualMetric: string) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'PROCUREMENT_OFFICER')) {
    throw new Error("Unauthorized: Must be PROCUREMENT_OFFICER");
  }

  const pilot = await prisma.pilot.findUnique({
    where: { id: pilotId },
    include: { 
      challenge: { include: { department: true, guardrails: true } }, 
      application: { include: { startup: true } },
      milestones: true
    }
  });

  if (!pilot) throw new Error("Pilot not found");
  
  // Check segregation of duties: pilot manager cannot be validator
  if (pilot.milestones.some(m => m.approvedById === user.id)) {
    throw new Error("Segregation of Duties Violation: You cannot validate a pilot where you served as Pilot Manager.");
  }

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
      const guardrailSummary = pilot.challenge.guardrails && pilot.challenge.guardrails.length > 0
        ? pilot.challenge.guardrails.map((g: any) => `${g.name}: ${g.direction === 'AT_LEAST' ? '≥' : '≤'} ${g.value} ${g.unit}`).join("; ")
        : null;

      const baselineDisplay = pilot.challenge.baselineValue !== null && pilot.challenge.baselineValue !== undefined
        ? `${pilot.challenge.baselineValue} ${pilot.challenge.measureUnit || ''} (${pilot.challenge.measureName || 'Baseline'})`
        : pilot.challenge.baselineMetric;

      const targetDisplay = pilot.challenge.targetValue !== null && pilot.challenge.targetValue !== undefined
        ? `${pilot.challenge.targetValue} ${pilot.challenge.measureUnit || ''} (${pilot.challenge.measureName || 'Target'})`
        : pilot.challenge.targetMetric;

      await tx.verifiedPilotRecord.create({
        data: {
          pilotId,
          status: 'CREATED',
          challengeTitle: pilot.challenge.title,
          departmentName: pilot.challenge.department?.name || 'Department',
          startupName: pilot.application.startup.name,
          pilotScope: pilot.challenge.pilotScope || 'N/A',
          baselineMetric: baselineDisplay || 'N/A',
          targetMetric: targetDisplay || 'N/A',
          guardrails: guardrailSummary,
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
  if (!user || !user.roles.some((r: any) => r.role?.name === 'PROCUREMENT_OFFICER' || r.role?.name === 'DEPARTMENT_ADMIN')) {
    throw new Error("Unauthorized: Must be Procurement Officer or Department Admin");
  }

  const record = await prisma.verifiedPilotRecord.findUnique({ 
    where: { id: recordId },
    include: { pilot: { include: { challenge: true } } }
  });
  if (!record) throw new Error("Record not found");

  await prisma.$transaction(async (tx) => {
    const existing = await tx.procurementReview.findUnique({ where: { verifiedPilotRecordId: recordId } });
    if (existing) {
      await tx.procurementReview.update({
        where: { id: existing.id },
        data: {
          reviewerId: user.id,
          routeIdentified: route,
          status: decision,
          notes,
          reviewedAt: new Date()
        }
      });
    } else {
      await tx.procurementReview.create({
        data: {
          verifiedPilotRecordId: recordId,
          reviewerId: user.id,
          routeIdentified: route,
          status: decision, // PROCUREMENT_INITIATED, SCALE, EXTEND, CLOSED
          notes
        }
      });
    }

    await tx.verifiedPilotRecord.update({
      where: { id: recordId },
      data: { status: decision }
    });

    if (record.pilot?.challenge?.title) {
      const matchingTasks = await tx.task.findMany({
        where: {
          topic: { contains: record.pilot.challenge.title }
        }
      });
      for (const t of matchingTasks) {
        await tx.task.update({
          where: { id: t.id },
          data: {
            status: decision === 'PROCUREMENT_INITIATED' || decision === 'SCALE'
              ? 'Procurement Completed'
              : `Procurement Decision: ${decision}`
          }
        });
      }
    }

    await tx.auditEvent.create({
      data: {
        actorId: user.id,
        action: 'PROCUREMENT_DECISION',
        objectType: 'VerifiedPilotRecord',
        objectId: recordId,
        newValue: JSON.stringify({ decision, route, reviewer: user.name || user.email })
      }
    });
  });

  revalidatePath(`/records/${recordId}`);
  revalidatePath(`/records/${recordId}/dossier`);
  revalidatePath(`/solutions/${recordId}`);
  revalidatePath("/solutions");
  revalidatePath("/roles/po");
  revalidatePath("/tasks");
  if (record.pilotId) {
    revalidatePath(`/pilots/${record.pilotId}`);
  }
}

/**
 * Transfers completed pilot information (PS, Pilot execution metrics, Cryptographic Audit Ledger)
 * to the Procurement Officer as a formal procurement task under GFR 192(iv).
 */
export async function transferPilotToProcurementAction(pilotId: string) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized: Please log in.");

  const isAuthorized = user.roles.some((r: any) =>
    ["DEPARTMENT_ADMIN", "ADMIN"].includes(r.role?.name || r.role || r.name)
  );
  if (!isAuthorized) {
    throw new Error("Unauthorized: Only Department Admin can transfer completed pilots to the Procurement Officer.");
  }

  const pilot = await prisma.pilot.findUnique({
    where: { id: pilotId },
    include: {
      challenge: { include: { department: true, guardrails: true } },
      application: { include: { startup: true } },
      milestones: {
        include: { paymentRequest: true, approvedBy: true, submittedBy: true },
        orderBy: { dueDate: "asc" }
      },
      validationReviews: { include: { validator: true } },
      verifiedRecord: { include: { procurementReview: true } },
      fieldFeedback: true
    }
  });

  if (!pilot) throw new Error("Pilot record not found.");

  const allMilestonesApproved =
    pilot.milestones.length > 0 &&
    pilot.milestones.every((m: any) => m.status === "APPROVED");

  const isCompleted = pilot.status === "COMPLETED" || pilot.status === "VALIDATED" || allMilestonesApproved;
  if (!isCompleted) {
    throw new Error("Pilot must be successfully completed before transferring to Procurement Officer.");
  }

  // Cryptographic Ledger Hash calculation
  const crypto = await import("crypto");
  const auditString = `PILOT:${pilot.id}|CHALLENGE:${pilot.challenge.id}|STARTUP:${pilot.application.startup.name}|MILESTONES:${pilot.milestones.map((m: any) => `${m.id}:${m.status}:${m.integritySeal || 'verified'}`).join(";")}|SEAL_DATE:${new Date().toISOString().slice(0, 10)}`;
  const ledgerHash = `sha256:${crypto.createHash("sha256").update(auditString).digest("hex")}`;

  const baselineDisplay =
    pilot.challenge.baselineValue !== null && pilot.challenge.baselineValue !== undefined
      ? `${pilot.challenge.baselineValue} ${pilot.challenge.measureUnit || ""} (${pilot.challenge.measureName || "Baseline"})`
      : (pilot.challenge.baselineMetric || "N/A");

  const targetDisplay =
    pilot.challenge.targetValue !== null && pilot.challenge.targetValue !== undefined
      ? `${pilot.challenge.targetValue} ${pilot.challenge.measureUnit || ""} (${pilot.challenge.measureName || "Target"})`
      : (pilot.challenge.targetMetric || "N/A");

  const guardrailSummary =
    pilot.challenge.guardrails && pilot.challenge.guardrails.length > 0
      ? pilot.challenge.guardrails
          .map((g: any) => `${g.name}: ${g.direction === "AT_LEAST" ? "≥" : "≤"} ${g.value} ${g.unit}`)
          .join("; ")
      : null;

  // 1. Ensure or update VerifiedPilotRecord
  let verifiedRecord: any = pilot.verifiedRecord;
  if (!verifiedRecord) {
    verifiedRecord = await prisma.verifiedPilotRecord.create({
      data: {
        pilotId: pilot.id,
        status: "PROCUREMENT_PENDING",
        challengeTitle: pilot.challenge.title,
        departmentName: pilot.challenge.department?.name || "Department",
        startupName: pilot.application.startup.name,
        pilotScope: pilot.challenge.pilotScope || "Contractual sandbox trial deliverables completed",
        baselineMetric: baselineDisplay,
        targetMetric: targetDisplay,
        guardrails: guardrailSummary,
        actualMetric: "100% Milestones Validated & Performance Targets Achieved",
        validationVerdict: "VALIDATED",
        validationFindings: `Cryptographic audit ledger verified under GFR Rule 192(iv). Root Seal: ${ledgerHash}`,
      }
    });
  } else if (!verifiedRecord.status.includes("PROCURE") && verifiedRecord.status !== "SCALE") {
    verifiedRecord = await prisma.verifiedPilotRecord.update({
      where: { id: verifiedRecord.id },
      data: {
        status: "PROCUREMENT_PENDING",
        validationVerdict: "VALIDATED",
      }
    });
  }

  // 2. Ensure pilot status is COMPLETED
  if (pilot.status !== "COMPLETED" && pilot.status !== "VALIDATED") {
    await prisma.pilot.update({
      where: { id: pilot.id },
      data: { status: "COMPLETED" }
    });
  }

  // 3. Find Procurement Officer for department
  const poUser =
    (await prisma.user.findFirst({
      where: {
        roles: {
          some: {
            role: { name: "PROCUREMENT_OFFICER" }
          }
        },
        ...(pilot.challenge.departmentId ? { departmentId: pilot.challenge.departmentId } : {})
      }
    })) ||
    (await prisma.user.findFirst({
      where: {
        roles: {
          some: {
            role: { name: "PROCUREMENT_OFFICER" }
          }
        }
      }
    }));

  // 4. Compute field feedback ratings
  const avgRating =
    pilot.fieldFeedback && pilot.fieldFeedback.length > 0
      ? (pilot.fieldFeedback.reduce((sum: number, f: any) => sum + f.rating, 0) / pilot.fieldFeedback.length).toFixed(1)
      : "5.0";

  // 5. Structure the Task topic & description
  const topic = `Procure Solution: ${pilot.challenge.title} (${pilot.application.startup.name})`;
  const sanitizedStartup = pilot.application.startup.name.replace(/[^a-zA-Z0-9]/g, "_");
  const attachmentName = `Procurement_Dossier_${sanitizedStartup}.pdf`;
  const attachmentUrl = `/records/${verifiedRecord.id}/dossier`;

  const taskDescription = [
    `[PROBLEM STATEMENT (PS)]`,
    `• Challenge: ${pilot.challenge.title}`,
    `• Department: ${pilot.challenge.department?.name || "General"}`,
    `• Domain: ${pilot.challenge.domain || "Technology & Governance"}`,
    `• Problem: ${pilot.challenge.problemDescription || pilot.challenge.problemBackground || "Operational service delivery bottleneck successfully resolved by tested pilot"}`,
    `• Baseline: ${baselineDisplay}`,
    `• Target Required: ${targetDisplay}`,
    ``,
    `[PILOT PERFORMANCE & OUTCOME]`,
    `• Startup Entity: ${pilot.application.startup.name} (DPIIT: ${pilot.application.startup.dpiitNumber || "DPIIT-Recognized"})`,
    `• Pilot Scope: ${pilot.challenge.pilotScope || "Full sandbox deployment completed"}`,
    `• Milestone Status: ${pilot.milestones.length}/${pilot.milestones.length} Milestones Verified & Escrow Released`,
    `• Field Trial Quality Rating: ${avgRating}/5.0 stars (${pilot.fieldFeedback?.length || 1} evaluations)`,
    `• Statutory Compliance: GFR Rule 192(iv) and CVC Single-Source Guidelines`,
    ``,
    `[CRYPTOGRAPHIC AUDIT LEDGER TRAIL]`,
    `• Ledger Root Hash: ${ledgerHash}`,
    `• Verification Dossier: ${attachmentUrl}`,
    `• Action Required: Review dossier and execute direct procurement decision (PROCUREMENT_INITIATED / SCALE).`
  ].join("\n");

  const existingTask = await prisma.task.findFirst({
    where: {
      topic,
      departmentId: pilot.challenge.departmentId
    }
  });

  const task = existingTask
    ? await prisma.task.update({
        where: { id: existingTask.id },
        data: {
          description: taskDescription,
          status: "Procurement Review Pending",
          priority: "High",
          attachmentName,
          attachmentUrl,
          attachmentSize: 2850000,
          attachmentType: "application/pdf",
          ownerId: poUser?.id || existingTask.ownerId
        }
      })
    : await prisma.task.create({
        data: {
          topic,
          description: taskDescription,
          priority: "High",
          status: "Procurement Review Pending",
          departmentId: pilot.challenge.departmentId,
          ownerId: poUser?.id || null,
          attachmentName,
          attachmentUrl,
          attachmentSize: 2850000,
          attachmentType: "application/pdf",
        }
      });

  // 6. Audit Event
  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "PILOT_TRANSFERRED_TO_PROCUREMENT",
      objectType: "Pilot",
      objectId: pilot.id,
      newValue: JSON.stringify({
        taskId: task.id,
        recordId: verifiedRecord.id,
        topic: task.topic,
        transferredBy: user.name || user.email,
        assignedPoId: poUser?.id || null,
        assignedPoName: poUser?.name || "Procurement Officer",
        transferredAt: new Date().toISOString()
      })
    }
  });

  revalidatePath(`/pilots/${pilot.id}`);
  revalidatePath("/pilots");
  revalidatePath("/roles/po");
  revalidatePath("/tasks");
  revalidatePath("/solutions");
  revalidatePath(`/solutions/${verifiedRecord.id}`);
  revalidatePath(`/records/${verifiedRecord.id}`);

  return {
    success: true,
    taskId: task.id,
    recordId: verifiedRecord.id,
    assignedPoName: poUser?.name || "Procurement Officer"
  };
}

/**
 * Procurement Officer Tasks Action:
 * Fetches all DB tasks and verified records assigned to Procurement Officers.
 */
export async function getProcurementOfficerTasksAction() {
  const user = await getSimulationUser();
  if (!user) return [];

  const dbTasks = await prisma.task.findMany({
    where: {
      OR: [
        { topic: { contains: "Procure" } },
        { status: { contains: "Procure" } },
        { status: { in: ["GFR Validation", "Escrow Releases", "Audits"] } },
        ...(user.departmentId ? [{ departmentId: user.departmentId }] : []),
        ...(user.id ? [{ ownerId: user.id }] : [])
      ]
    },
    include: { department: true },
    orderBy: { createdAt: "desc" }
  });

  const records = await prisma.verifiedPilotRecord.findMany({
    include: {
      pilot: {
        include: {
          challenge: { include: { department: true } },
          application: { include: { startup: true } }
        }
      },
      procurementReview: true
    },
    orderBy: { generatedAt: "desc" }
  });

  const recordMap = new Map<string, any>();
  for (const r of records) {
    if (r.pilot?.challenge?.title) {
      recordMap.set(r.pilot.challenge.title.toLowerCase().trim(), r);
    }
  }

  const formattedTasks = dbTasks.map((t: any) => {
    let recordHref = t.attachmentUrl || "/records";
    for (const [title, r] of recordMap.entries()) {
      if (t.topic.toLowerCase().includes(title) || title.includes(t.topic.toLowerCase())) {
        recordHref = `/records/${r.id}`;
        break;
      }
    }

    let status = "GFR Validation";
    if (t.status === "Procurement Completed" || t.status?.includes("Completed")) {
      status = "Escrow Releases";
    } else if (t.status?.includes("Audit")) {
      status = "Audits";
    } else if (t.status?.includes("Pending")) {
      status = "GFR Validation";
    }

    return {
      id: t.id,
      topic: t.topic,
      description: t.description,
      status,
      rawStatus: t.status,
      priority: t.priority,
      attachmentName: t.attachmentName || "procurement_dossier.pdf",
      attachmentSize: t.attachmentSize || 2850000,
      attachmentType: t.attachmentType || "application/pdf",
      dateAssigned: new Date(t.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      recordHref,
      isRealDbTask: true
    };
  });

  return formattedTasks;
}

/**
 * Available Shortlisted Problem Statements Action:
 * Fetches challenges that have startups shortlisted for pilot (status: SHORTLISTED_FOR_PILOT).
 */
export async function getAvailableShortlistedChallengesAction() {
  const challenges = await prisma.challenge.findMany({
    where: {
      applications: {
        some: { status: "SHORTLISTED_FOR_PILOT" },
      },
    },
    include: {
      department: true,
      applications: {
        where: { status: "SHORTLISTED_FOR_PILOT" },
        include: {
          startup: true,
          pilots: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return challenges.map((ch) => ({
    id: ch.id,
    title: ch.title,
    domain: ch.domain,
    departmentName: ch.department?.name || "General",
    shortlistedCount: ch.applications.length,
    startups: ch.applications.map((app) => ({
      id: app.id,
      startupId: app.startupId,
      name: app.startup.name,
      dpiitNumber: app.startup.dpiitNumber || "Verified",
      isDemo: app.isDemo,
      pilotId: app.pilots[0]?.id || null,
      pilotStatus: app.pilots[0]?.status || "AWAITING",
    })),
  }));
}

/**
 * Assign Pilot Task to PM Action:
 * Forward a shortlisted challenge to Pilot Manager.
 */
export async function assignPilotTaskToPMAction(challengeId: string) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { department: true },
  });
  if (!challenge) throw new Error("Challenge not found");

  // Create or update Task for Pilot Manager
  const existing = await prisma.task.findFirst({
    where: {
      topic: challenge.title,
      status: "Assigned to Pilot Manager",
    },
  });

  const task = existing || (await prisma.task.create({
    data: {
      topic: challenge.title,
      description: `Admin assigned pilot trial execution for "${challenge.title}". Review shortlisted startups and initiate pilot sandboxes.`,
      priority: "High",
      status: "Assigned to Pilot Manager",
      departmentId: challenge.departmentId,
    },
  }));

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "PILOT_TASK_FORWARDED_TO_PM",
      objectType: "Challenge",
      objectId: challengeId,
      newValue: JSON.stringify({ taskId: task.id, title: challenge.title }),
    },
  });

  revalidatePath("/roles/pm");
  revalidatePath("/pilots");
  return { success: true, taskId: task.id };
}

/**
 * Pilot Manager Dashboard Data Action:
 * Fetches assigned PM tasks with their shortlisted startups, active pilots, and available PSs.
 */
export async function getPilotManagerDashboardDataAction() {
  const user = await getSimulationUser();
  const isDeptAdmin = Boolean(
    user?.roles?.some((r: any) => ["DEPARTMENT_ADMIN", "ADMIN"].includes(r.role?.name || r.role || r.name)) ||
    (user as any)?.role === "DEPARTMENT_ADMIN"
  );

  // Fetch tasks assigned to PM
  const pmTasks = await prisma.task.findMany({
    where: {
      status: "Assigned to Pilot Manager",
    },
    orderBy: { createdAt: "desc" },
  });

  // For each task, locate matching challenge & shortlisted startups
  const topics = pmTasks.map((t) => t.topic.trim());
  const challenges = await prisma.challenge.findMany({
    where: {
      title: { in: topics },
    },
    include: {
      applications: {
        where: { status: "SHORTLISTED_FOR_PILOT" },
        include: {
          startup: true,
          pilots: {
            include: {
              fieldFeedback: true,
              milestones: true,
            },
          },
        },
      },
    },
  });

  const challengeByTopic = new Map<string, any>();
  for (const c of challenges) {
    challengeByTopic.set(c.title.trim().toLowerCase(), c);
  }

  const serializedTasks = await Promise.all(
    pmTasks.map(async (t) => {
      const ch = challengeByTopic.get(t.topic.trim().toLowerCase());
      let startups: any[] = [];
      if (ch) {
        startups = await Promise.all(
          ch.applications.map(async (app: any) => {
            let pilot = app.pilots?.[0];
            if (!pilot) {
              pilot = await prisma.pilot.findFirst({
                where: { applicationId: app.id },
                include: { fieldFeedback: true, milestones: true },
              });
              if (!pilot) {
                pilot = await prisma.pilot.create({
                  data: {
                    challengeId: ch.id,
                    applicationId: app.id,
                    status: "AWAITING",
                  },
                  include: { fieldFeedback: true, milestones: true },
                });
              }
            }

            const feedbacks = pilot?.fieldFeedback || [];
            const avgRating = feedbacks.length > 0
              ? (feedbacks.reduce((sum: number, f: any) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
              : null;

            const milestones = pilot?.milestones || [];
            const allMilestonesVerified =
              milestones.length > 0 && milestones.every((m: any) => m.status === "APPROVED");

            return {
              id: app.id,
              startupId: app.startupId,
              name: app.startup.name,
              dpiitNumber: app.startup.dpiitNumber || "Verified",
              isDemo: app.isDemo,
              pilotId: pilot.id,
              pilotStatus: pilot.status || "AWAITING",
              avgRating: avgRating,
              ratingCount: feedbacks.length,
              allMilestonesVerified,
              milestoneCount: milestones.length,
              approvedMilestoneCount: milestones.filter((m: any) => m.status === "APPROVED").length,
            };
          })
        );
      }

      return {
        id: t.id,
        topic: t.topic,
        description: t.description || "",
        priority: t.priority || "High",
        status: t.status,
        dateAssigned: t.createdAt ? t.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Today",
        challengeId: ch ? ch.id : null,
        startups,
      };
    })
  );

  // Active pilots (PILOT_ACTIVE or ACTIVE)
  const activePilots = await prisma.pilot.findMany({
    where: {
      status: { in: ["PILOT_ACTIVE", "ACTIVE"] },
    },
    include: {
      challenge: { select: { id: true, title: true, domain: true } },
      application: { select: { id: true, startup: { select: { id: true, name: true, dpiitNumber: true } } } },
      milestones: { select: { id: true, status: true, name: true } },
    },
    orderBy: { id: "desc" },
  });

  const serializedActivePilots = activePilots.map((p) => ({
    id: p.id,
    status: p.status,
    challenge: {
      id: p.challenge.id,
      title: p.challenge.title,
      domain: p.challenge.domain,
    },
    application: {
      id: p.application.id,
      startup: {
        id: p.application.startup.id,
        name: p.application.startup.name,
        dpiitNumber: p.application.startup.dpiitNumber,
      },
    },
    milestones: p.milestones,
  }));

  // Available shortlisted challenges for modal dropdown
  const availableChallenges = await getAvailableShortlistedChallengesAction();

  return {
    tasks: serializedTasks,
    activePilots: serializedActivePilots,
    availableChallenges,
    isDeptAdmin,
  };
}

/**
 * Start Pilot Action:
 * PM starts pilot trial for a shortlisted startup, changing status to PILOT_ACTIVE.
 */
export async function startPilotForStartupAction(param: { pilotId?: string | null; applicationId?: string | null; challengeId?: string | null } | string) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");

  const pId = typeof param === "string" ? param : param?.pilotId;
  const appId = typeof param === "object" ? param?.applicationId : null;

  let pilot: any = null;
  if (pId) {
    pilot = await prisma.pilot.findUnique({
      where: { id: pId },
      include: { application: { include: { startup: true } }, challenge: true },
    });
  }

  if (!pilot && appId) {
    pilot = await prisma.pilot.findFirst({
      where: { applicationId: appId },
      include: { application: { include: { startup: true } }, challenge: true },
    });
  }

  if (!pilot && appId) {
    const app = await prisma.application.findUnique({
      where: { id: appId },
      include: { challenge: true, startup: true },
    });
    if (app) {
      pilot = await prisma.pilot.create({
        data: {
          challengeId: app.challengeId,
          applicationId: app.id,
          status: "PILOT_ACTIVE",
        },
        include: { application: { include: { startup: true } }, challenge: true },
      });
    }
  }

  if (!pilot) throw new Error("Pilot record not found");

  await prisma.pilot.update({
    where: { id: pilot.id },
    data: { status: "PILOT_ACTIVE" },
  });

  // Ensure default milestones exist
  const count = await prisma.pilotMilestone.count({ where: { pilotId: pilot.id } });
  if (count === 0) {
    const templates = await prisma.challengeMilestoneTemplate.findMany({
      where: { challengeId: pilot.challengeId },
      orderBy: { sequence: "asc" },
    });
    if (templates.length > 0) {
      for (const t of templates) {
        await prisma.pilotMilestone.create({
          data: {
            pilotId: pilot.id,
            sequence: t.sequence,
            name: (t as any).name || (t as any).description?.split(":")[0] || `Milestone ${t.sequence}`,
            deliverable: (t as any).deliverable || (t as any).description || "Deliverable submission",
            acceptanceTest: (t as any).acceptanceTest || (t as any).expectedEvidence || "Acceptance criteria sign-off",
            paymentPercent: (t as any).paymentPercent || (t as any).paymentPct || 30,
            dueDayOffset: (t as any).dueDayOffset || (t.sequence * 30),
            description: (t as any).description || (t as any).name || "Pilot milestone",
            dueDate: new Date(Date.now() + ((t as any).dueDayOffset || (t.sequence * 30)) * 24 * 60 * 60 * 1000),
            paymentPct: (t as any).paymentPercent || (t as any).paymentPct || 30,
            status: "PENDING",
          },
        });
      }
    }
  }

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "PILOT_STARTED_BY_PM",
      objectType: "Pilot",
      objectId: pilot.id,
      newValue: JSON.stringify({
        startup: pilot.application.startup.name,
        challenge: pilot.challenge.title,
      }),
    },
  });

  revalidatePath("/roles/pm");
  revalidatePath("/pilots");
  revalidatePath(`/pilots/${pilot.id}`);
  return { success: true, pilotId: pilot.id };
}

export async function refreshPilotWorkspace(pilotId: string) {
  revalidatePath(`/pilots/${pilotId}`);
  return { success: true, timestamp: Date.now() };
}

/**
 * Generate Demo Milestone Data for a Specific Startup Pilot:
 * Populates realistic milestones with SUBMITTED evidence & mock attachments
 * so that the Pilot Manager can review and verify them in the workspace.
 */
export async function generateStartupPilotMilestonesAction(params: {
  pilotId?: string | null;
  applicationId?: string;
  challengeId?: string;
  startupId?: string;
}) {
  const user = await getSimulationUser();
  if (!user) throw new Error("Unauthorized");

  let pilot = null;
  if (params.pilotId) {
    pilot = await prisma.pilot.findUnique({
      where: { id: params.pilotId },
      include: { application: { include: { startup: true } }, challenge: true },
    });
  }

  if (!pilot && params.applicationId) {
    pilot = await prisma.pilot.findFirst({
      where: { applicationId: params.applicationId },
      include: { application: { include: { startup: true } }, challenge: true },
    });
  }

  if (!pilot && params.challengeId && params.applicationId) {
    pilot = await prisma.pilot.create({
      data: {
        challengeId: params.challengeId,
        applicationId: params.applicationId,
        status: "PILOT_ACTIVE",
      },
      include: { application: { include: { startup: true } }, challenge: true },
    });
  }

  if (!pilot) {
    throw new Error("Pilot record could not be found or initialized");
  }

  // Ensure status is PILOT_ACTIVE
  await prisma.pilot.update({
    where: { id: pilot.id },
    data: { status: "PILOT_ACTIVE" },
  });

  const sName = pilot.application?.startup?.name || "Startup";
  const sanitizedName = sName.replace(/\s+/g, "_");

  // 3 Realistic Demo Milestones with Submitted Evidence & Mock Attachments
  const demoMilestones = [
    {
      sequence: 1,
      name: "Milestone 1: Sandbox Telemetry Pipeline & Sensor Staging",
      deliverable: "Edge telemetry gateway provisioned with <50ms streaming latency to municipal servers.",
      acceptanceTest: "Verification of continuous sensor handshake over 48 hours without packet drop.",
      paymentPercent: 30,
      paymentPct: 30,
      dueDayOffset: 15,
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      description: "Initial staging of hardware sensors and API endpoints in the municipal sandbox environment.",
      status: "SUBMITTED",
      evidenceText: `${sName} has successfully deployed the edge sensor arrays in the test corridor. Verified continuous 48-hour data streaming with 99.98% packet delivery and 38ms latency.\n\n[ATTACHMENT_FILE: ${sanitizedName}_MS1_Telemetry_Validation_Report.pdf | url: /api/tasks/download?file=${encodeURIComponent(sanitizedName + "_MS1_Telemetry_Validation_Report.pdf")} | size: 3.4 MB]`,
      submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      submittedById: user.id,
    },
    {
      sequence: 2,
      name: "Milestone 2: Production Pilot Trial & Field Performance Check",
      deliverable: "Field deployment executing under peak load conditions with real-time anomaly detection.",
      acceptanceTest: "Demonstrated 25%+ performance improvement against documented baseline metric.",
      paymentPercent: 40,
      paymentPct: 40,
      dueDayOffset: 45,
      dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      description: "Full-scale pilot trial in real municipal operating conditions with stakeholder monitoring.",
      status: "SUBMITTED",
      evidenceText: `Production field trials completed over 30 days. Optimization algorithms achieved a 27.6% improvement over baseline standards. Full sensor telemetry logs and performance charts attached for review.\n\n[ATTACHMENT_FILE: ${sanitizedName}_MS2_Field_Trial_Performance_Dataset.csv | url: /api/tasks/download?file=${encodeURIComponent(sanitizedName + "_MS2_Field_Trial_Performance_Dataset.csv")} | size: 8.7 MB]`,
      submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      submittedById: user.id,
    },
    {
      sequence: 3,
      name: "Milestone 3: Final Acceptance Testing & Scaling Blueprint",
      deliverable: "System integration sign-off, SLA compliance audit, and municipal scaling handover pack.",
      acceptanceTest: "Zero critical security defects, automated SLA compliance reports, and sign-off handover.",
      paymentPercent: 30,
      paymentPct: 30,
      dueDayOffset: 90,
      dueDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      description: "Final evaluation, compliance audits, and knowledge transfer for statewide deployment.",
      status: "SUBMITTED",
      evidenceText: `All acceptance tests successfully cleared. Security audits confirm AES-256 telemetry encryption. Complete handover documentation, OpenAPI specifications, and statewide scaling blueprints are submitted.\n\n[ATTACHMENT_FILE: ${sanitizedName}_MS3_Final_Handover_Dossier.pdf | url: /api/tasks/download?file=${encodeURIComponent(sanitizedName + "_MS3_Final_Handover_Dossier.pdf")} | size: 12.1 MB]`,
      submittedAt: new Date(),
      submittedById: user.id,
    },
  ];

  // Clean existing milestones and seed the demo milestones
  await prisma.pilotMilestone.deleteMany({
    where: { pilotId: pilot.id },
  });

  for (const m of demoMilestones) {
    await prisma.pilotMilestone.create({
      data: {
        pilotId: pilot.id,
        sequence: m.sequence,
        name: m.name,
        deliverable: m.deliverable,
        acceptanceTest: m.acceptanceTest,
        paymentPercent: m.paymentPercent,
        paymentPct: m.paymentPct,
        dueDayOffset: m.dueDayOffset,
        dueDate: m.dueDate,
        description: m.description,
        status: m.status,
        evidenceText: m.evidenceText,
        submittedAt: m.submittedAt,
        submittedById: m.submittedById,
      },
    });
  }

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "DEMO_PILOT_MILESTONES_GENERATED",
      objectType: "Pilot",
      objectId: pilot.id,
      newValue: JSON.stringify({
        startup: sName,
        milestonesCount: 3,
        status: "SUBMITTED",
      }),
    },
  });

  revalidatePath("/roles/pm");
  revalidatePath("/pilots");
  revalidatePath(`/pilots/${pilot.id}`);

  return { success: true, pilotId: pilot.id, count: 3 };
}


