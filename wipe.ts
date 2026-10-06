import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log("Starting wipe...");

  await prisma.procurementReview.deleteMany();
  await prisma.verifiedPilotRecord.deleteMany();
  await prisma.validationReview.deleteMany();
  await prisma.paymentRequest.deleteMany();
  await prisma.pilotMilestone.deleteMany();
  await prisma.pilot.deleteMany();
  await prisma.eligibilityReview.deleteMany();
  await prisma.criterionScore.deleteMany();
  await prisma.evaluationAssignment.deleteMany();
  await prisma.application.deleteMany();

  const challengesToDelete = await prisma.challenge.findMany({
    where: {
      NOT: { title: { contains: 'Water Quality' } }
    }
  });

  for (const c of challengesToDelete) {
    await prisma.challengeMilestoneTemplate.deleteMany({ where: { challengeId: c.id }});
    await prisma.evaluationCriterion.deleteMany({ where: { challengeId: c.id }});
    await prisma.challenge.delete({ where: { id: c.id }});
  }

  console.log("Wiped successfully.");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
