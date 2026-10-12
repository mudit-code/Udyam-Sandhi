import { prisma } from "../src/lib/prisma";

async function main() {
  const challenge = await prisma.challenge.findFirst({
    where: { title: { contains: "Traffic" } },
  });
  if (!challenge) {
    console.log("Challenge not found");
    return;
  }

  const user = await prisma.user.findFirst({
    where: { email: "owner@gov.in" },
  });

  const apps = await prisma.application.findMany({
    where: { challengeId: challenge.id },
    include: { startup: true },
    orderBy: { id: "asc" },
  });

  console.log(`Processing ${apps.length} applications...`);

  for (let i = 0; i < apps.length; i++) {
    const app = apps[i];
    // Ineligible ones (e.g. last 3 with doc issues or unreadable)
    if (i >= 13) {
      await prisma.application.update({
        where: { id: app.id },
        data: {
          status: "NOT_ELIGIBLE",
          recognitionChecked: false,
          areaFitConfirmed: false,
          approachFitRating: 1,
          eligibilityReasonCodes: ["DOC_UNREADABLE"],
          eligibilityRemark: "DPIIT certificate unreadable or mandatory documentation mismatch.",
          reviewedById: user?.id,
          reviewedAt: new Date(),
        },
      });
    } else {
      const isTop4 = i < 4;
      const rating = i === 0 || i === 1 ? 5 : i < 4 ? 4 : i < 8 ? 3 : 2;
      await prisma.application.update({
        where: { id: app.id },
        data: {
          status: isTop4 ? "LONGLISTED" : "ELIGIBLE",
          longlistRank: isTop4 ? i + 1 : null,
          recognitionChecked: true,
          areaFitConfirmed: true,
          approachFitRating: rating,
          eligibilityRemark: isTop4
            ? "Statutory DPIIT compliance verified. Top-N longlisted for Stage 2 pilot evaluation."
            : "Statutory DPIIT compliance verified. Meets sandbox eligibility criteria.",
          reviewedById: user?.id,
          reviewedAt: new Date(),
        },
      });
    }
  }

  console.log("Successfully updated applications!");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
