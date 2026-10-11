"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function submitFieldFeedback(
  pilotId: string,
  rating: number,
  category: string,
  notes: string,
  submittedById?: string
) {
  if (rating < 1 || rating > 5) throw new Error("Invalid rating");
  const validCategories = ["Usability", "Reliability", "Speed", "Accuracy", "Overall"];
  if (!validCategories.includes(category)) throw new Error("Invalid category");

  await (prisma as any).fieldFeedback.create({
    data: {
      pilotId,
      rating,
      category,
      notes: notes || null,
      submittedById: submittedById || null,
    },
  });

  // Log audit event
  await prisma.auditEvent.create({
    data: {
      actorId: submittedById || "anonymous",
      action: "FIELD_FEEDBACK_SUBMITTED",
      objectType: "Pilot",
      objectId: pilotId,
      newValue: `${rating}/5 - ${category}`,
    },
  });

  revalidatePath(`/pilots/${pilotId}`);
}
