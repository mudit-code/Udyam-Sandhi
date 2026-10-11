"use server";

import { prisma } from "@/lib/prisma";
import { parsePitchDeckText } from "@/lib/trl-parser";
import { revalidatePath } from "next/cache";

export async function parseStartupProfile(startupId: string, rawText: string) {
  const result = parsePitchDeckText(rawText);

  try {
    await (prisma as any).startup.update({
      where: { id: startupId },
      data: {
        trlLevel: result.trlLevel,
        trlJustification: result.trlJustification,
        aiParsedDomain: result.domain,
        pitchDeckText: rawText,
        technologyTags: result.technologyTags.length > 0 ? result.technologyTags : undefined,
      },
    });
    revalidatePath("/discovery");
  } catch (err) {
    // DB offline fallback
  }

  return result;
}
