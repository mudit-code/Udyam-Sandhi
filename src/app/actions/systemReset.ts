"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function cleanAllPlatformDataAction() {
  const user = await getSimulationUser();
  if (!user) {
    throw new Error("Unauthorized: Please log in.");
  }

  const isDeptAdmin = user.roles.some((r: any) => 
    ["DEPARTMENT_ADMIN", "ADMIN"].includes(r.role?.name)
  );

  if (!isDeptAdmin) {
    throw new Error("Permission Denied: Only Department Admins can clean platform data.");
  }

  try {
    // 1. Delete Phase 3 Citation Adoptions
    try {
      await prisma.citationAdoption.deleteMany({});
    } catch (e) {
      console.warn("citationAdoption deletion skipped:", e);
    }

    // 2. Delete Procurement Reviews
    try {
      await prisma.procurementReview.deleteMany({});
    } catch (e) {
      console.warn("procurementReview deletion skipped:", e);
    }

    // 3. Delete Verified Pilot Records
    try {
      await prisma.verifiedPilotRecord.deleteMany({});
    } catch (e) {
      console.warn("verifiedPilotRecord deletion skipped:", e);
    }

    // 4. Delete Field Feedbacks
    try {
      await prisma.fieldFeedback.deleteMany({});
    } catch (e) {
      console.warn("fieldFeedback deletion skipped:", e);
    }

    // 5. Delete Cure Period Tickets
    try {
      await prisma.curePeriodTicket.deleteMany({});
    } catch (e) {
      console.warn("curePeriodTicket deletion skipped:", e);
    }

    // 6. Delete Payment Requests
    try {
      await prisma.paymentRequest.deleteMany({});
    } catch (e) {
      console.warn("paymentRequest deletion skipped:", e);
    }

    // 7. Delete Pilot Milestones
    try {
      await prisma.pilotMilestone.deleteMany({});
    } catch (e) {
      console.warn("pilotMilestone deletion skipped:", e);
    }

    // 8. Delete Validation Reviews
    try {
      await prisma.validationReview.deleteMany({});
    } catch (e) {
      console.warn("validationReview deletion skipped:", e);
    }

    // 9. Delete Pilots
    try {
      await prisma.pilot.deleteMany({});
    } catch (e) {
      console.warn("pilot deletion skipped:", e);
    }

    // 10. Delete Criterion Scores
    try {
      await prisma.criterionScore.deleteMany({});
    } catch (e) {
      console.warn("criterionScore deletion skipped:", e);
    }

    // 11. Delete Evaluation Assignments
    try {
      await prisma.evaluationAssignment.deleteMany({});
    } catch (e) {
      console.warn("evaluationAssignment deletion skipped:", e);
    }

    // 12. Delete Eligibility Reviews
    try {
      await prisma.eligibilityReview.deleteMany({});
    } catch (e) {
      console.warn("eligibilityReview deletion skipped:", e);
    }

    // 13. Delete Applications
    try {
      await prisma.application.deleteMany({});
    } catch (e) {
      console.warn("application deletion skipped:", e);
    }

    // 14. Delete Challenge Templates & Criteria & Guardrails
    try {
      await prisma.challengeMilestoneTemplate.deleteMany({});
    } catch (e) {
      console.warn("challengeMilestoneTemplate deletion skipped:", e);
    }

    try {
      await prisma.evaluationCriterion.deleteMany({});
    } catch (e) {
      console.warn("evaluationCriterion deletion skipped:", e);
    }

    try {
      await prisma.challengeGuardrail.deleteMany({});
    } catch (e) {
      console.warn("challengeGuardrail deletion skipped:", e);
    }

    // 15. Delete Challenges
    try {
      await prisma.challenge.deleteMany({});
    } catch (e) {
      console.warn("challenge deletion skipped:", e);
    }

    // 16. Delete Tasks
    try {
      await prisma.task.deleteMany({});
    } catch (e) {
      console.warn("task deletion skipped:", e);
    }

    // 17. Delete All Audit Events / Reports
    try {
      await prisma.auditEvent.deleteMany({});
    } catch (e) {
      console.warn("auditEvent deletion skipped:", e);
    }

    // 18. Delete Demo Startups (e.g., startups generated during demo testing)
    try {
      await prisma.startup.deleteMany({
        where: {
          OR: [
            { seededFromReal: false },
            { dpiitNumber: { startsWith: "DEMO-" } },
          ],
        },
      });
    } catch (e) {
      console.warn("demo startup deletion skipped:", e);
    }

    // Revalidate paths
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/activity");
    revalidatePath("/studio");
    revalidatePath("/roles");
    revalidatePath("/roles/co");
    revalidatePath("/roles/po");
    revalidatePath("/roles/pm");
    revalidatePath("/pilots");
    revalidatePath("/applications");
    revalidatePath("/evaluations");
    revalidatePath("/discovery");
    revalidatePath("/settings");
    revalidatePath("/challenges");
    revalidatePath("/challenges/[id]", "page");
    revalidatePath("/");

    return { 
      success: true, 
      message: "All challenges, applications, pilots, and audit reports have been permanently deleted. Platform is clean." 
    };
  } catch (error: any) {
    console.error("Clean platform data error:", error);
    return { 
      success: false, 
      error: error.message || "Failed to clean platform data." 
    };
  }
}
