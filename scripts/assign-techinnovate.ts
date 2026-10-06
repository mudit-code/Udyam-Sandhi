import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const challengeOwner = await prisma.user.findFirst({
    where: { email: 'owner@gov.in' }
  });

  if (!challengeOwner) {
    console.error("Challenge owner not found!");
    return;
  }

  const startup = await prisma.startup.findFirst({
    where: { name: 'TechInnovate Solutions' }
  });

  if (!startup) {
    console.error("TechInnovate Solutions not found!");
    return;
  }

  const application = await prisma.application.findFirst({
    where: { startupId: startup.id }
  });

  if (!application) {
    console.error("Application for TechInnovate Solutions not found!");
    return;
  }

  // Assign to Challenge Owner for evaluation
  await prisma.evaluationAssignment.upsert({
    where: {
      id: `assign-${application.id}-${challengeOwner.id}` // Use a deterministic ID or just find it
    },
    update: {},
    create: {
      applicationId: application.id,
      evaluatorId: challengeOwner.id,
    }
  }).catch(async () => {
    // Upsert might fail if ID is a random cuid without unique constraints.
    // Let's do findFirst instead.
    const existing = await prisma.evaluationAssignment.findFirst({
      where: { applicationId: application.id, evaluatorId: challengeOwner.id }
    });
    if (!existing) {
       await prisma.evaluationAssignment.create({
        data: {
          applicationId: application.id,
          evaluatorId: challengeOwner.id,
        }
      });
    }
  });


  await prisma.application.update({
    where: { id: application.id },
    data: { status: 'EVALUATION' }
  });

  console.log(`Added TechInnovate Solutions to evaluation tab!`);
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
