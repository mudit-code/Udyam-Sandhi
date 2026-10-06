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

  // Find the most recent challenge
  const challenge = await prisma.challenge.findFirst({
    orderBy: { createdAt: 'desc' }
  });

  if (!challenge) {
    console.error("No challenges found! Please create a challenge first.");
    return;
  }

  console.log(`Using Challenge: ${challenge.title}`);

  const mockStartups = [
    { name: 'EcoWater Analytics', dpiit: 'DIPP54321', desc: 'AI for water management' },
    { name: 'AquaSense IoT', dpiit: 'DIPP98765', desc: 'IoT sensors for urban water' },
    { name: 'NeerTech Innovations', dpiit: 'DIPP11223', desc: 'Smart water quality grids' }
  ];

  for (const s of mockStartups) {
    const startup = await prisma.startup.create({
      data: {
        name: s.name,
        description: s.desc,
        dpiitNumber: s.dpiit,
        sectorTags: ['Water', 'IoT', 'Civic Tech'],
        technologyTags: ['Sensors', 'AI'],
        seededFromReal: false
      }
    });

    const application = await prisma.application.create({
      data: {
        challengeId: challenge.id,
        startupId: startup.id,
        status: 'ELIGIBLE',
        eligibilityConfirmations: true,
        proposedApproach: `Our approach uses edge IoT sensors to tackle ${challenge.title}...`,
        relevantExperience: `We have deployed similar systems in 2 other smart cities...`,
        pilotReadiness: `Ready to deploy within 3 weeks...`,
        declarations: true
      }
    });

    // Assign to Challenge Owner for evaluation
    await prisma.evaluationAssignment.create({
      data: {
        applicationId: application.id,
        evaluatorId: challengeOwner.id,
      }
    });

    await prisma.application.update({
      where: { id: application.id },
      data: { status: 'EVALUATION' }
    });

    console.log(`Created and assigned eligible application for ${s.name}`);
  }
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
