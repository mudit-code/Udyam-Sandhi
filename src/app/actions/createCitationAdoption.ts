"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createCitationAdoption(
  sourceVprId: string,
  adoptingDepartmentId: string,
  adoptingOfficerUserId: string,
  justificationNote: string
) {
  // Check for duplicate
  const existing = await (prisma as any).citationAdoption.findFirst({
    where: { sourceVprId, adoptingDepartmentId, status: { in: ["REQUESTED", "APPROVED"] } },
  });
  if (existing) throw new Error("A citation adoption request already exists for this VPR from your department.");

  const adoption = await (prisma as any).citationAdoption.create({
    data: {
      sourceVprId,
      adoptingDepartmentId,
      adoptingOfficerUserId,
      justificationNote,
      status: "REQUESTED",
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: adoptingOfficerUserId,
      action: "CITATION_ADOPTION_REQUESTED",
      objectType: "VerifiedPilotRecord",
      objectId: sourceVprId,
      newValue: "REQUESTED",
    },
  });

  revalidatePath("/solutions");
  return adoption;
}
