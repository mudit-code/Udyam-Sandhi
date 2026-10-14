"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getSimulationUser } from "@/lib/auth";

export async function submitFieldFeedback(
  pilotId: string,
  rating: number,
  category: string,
  notes: string,
  submittedById?: string,
  completeWorkspace: boolean = false
) {
  const user = await getSimulationUser();
  if (!user) {
    throw new Error("Authentication required");
  }

  const isPilotManager = user.roles.some(
    (r: any) => (r.role?.name || r.role || r.name) === "PILOT_MANAGER"
  );
  const isDeptAdmin = user.roles.some(
    (r: any) => (r.role?.name || r.role || r.name) === "DEPARTMENT_ADMIN"
  );

  if (!isPilotManager && !isDeptAdmin) {
    throw new Error("Unauthorized: Only Pilot Manager or Department Admin can submit pilot ratings.");
  }

  // Ensure pilot exists and check milestones
  const pilot = await (prisma as any).pilot.findUnique({
    where: { id: pilotId },
    include: { milestones: true },
  });

  if (!pilot) {
    throw new Error("Pilot record not found.");
  }

  const parsedRating = Number(rating);
  if (isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    throw new Error("Invalid rating: must be between 1 and 5");
  }

  const validCategories = ["Usability", "Reliability", "Speed", "Accuracy", "Overall"];
  const matchedCategory =
    validCategories.find(
      (c) => c.toLowerCase() === (category || "").trim().toLowerCase()
    ) || "Overall";

  // If completeWorkspace is true (invoked from PilotRatingModal to submit workspace and complete pilot)
  if (completeWorkspace) {
    const allMilestonesApproved =
      pilot.milestones.length === 0 ||
      pilot.milestones.every((m: any) => m.status === "APPROVED");

    if (!allMilestonesApproved) {
      throw new Error("Verify all milestones first before submitting the workspace.");
    }

    const txOps: any[] = [
      (prisma as any).fieldFeedback.create({
        data: {
          pilotId,
          rating: parsedRating,
          category: matchedCategory,
          notes: notes || null,
          submittedById: submittedById || user.id,
        },
      }),
    ];

    if (pilot.status !== "COMPLETED") {
      txOps.push(
        (prisma as any).pilot.update({
          where: { id: pilotId },
          data: { status: "COMPLETED" },
        })
      );
    }

    txOps.push(
      prisma.auditEvent.create({
        data: {
          actorId: user.id,
          action: "PILOT_WORKSPACE_COMPLETED",
          objectType: "Pilot",
          objectId: pilotId,
          newValue: `COMPLETED - Rating: ${parsedRating}/5 (${matchedCategory})`,
        },
      })
    );

    await (prisma as any).$transaction(txOps);
  } else {
    // Ad-hoc or category-specific field feedback rating (e.g. from /pilots/[id]/feedback)
    await (prisma as any).$transaction([
      (prisma as any).fieldFeedback.create({
        data: {
          pilotId,
          rating: parsedRating,
          category: matchedCategory,
          notes: notes || null,
          submittedById: submittedById || user.id,
        },
      }),
      prisma.auditEvent.create({
        data: {
          actorId: user.id,
          action: "FIELD_FEEDBACK_RECORDED",
          objectType: "Pilot",
          objectId: pilotId,
          newValue: `Rating: ${parsedRating}/5 (${matchedCategory})`,
        },
      }),
    ]);
  }

  revalidatePath(`/pilots/${pilotId}`);
  revalidatePath(`/pilots/${pilotId}/feedback`);
  revalidatePath(`/pilots`);
  revalidatePath(`/roles/pm`);
  revalidatePath(`/tasks`);

  return { success: true };
}

