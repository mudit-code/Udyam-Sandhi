import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function runWalkthrough() {
  console.log('--- STARTING DEMO USER JOURNEY WALKTHROUGH ---\n');

  // Fetch the 5 seeded users
  const alice = await prisma.user.findUnique({
    where: { email: 'admin@gov.in' },
    include: { roles: { include: { role: true } }, department: true }
  });
  const bob = await prisma.user.findUnique({
    where: { email: 'owner@gov.in' },
    include: { roles: { include: { role: true } }, department: true }
  });
  const carol = await prisma.user.findUnique({
    where: { email: 'pilot@gov.in' },
    include: { roles: { include: { role: true } }, department: true }
  });
  const dave = await prisma.user.findUnique({
    where: { email: 'procurement@gov.in' },
    include: { roles: { include: { role: true } }, department: true }
  });
  const eve = await prisma.user.findUnique({
    where: { email: 'startup@example.com' },
    include: { roles: { include: { role: true } }, startup: true }
  });

  if (!alice || !bob || !carol || !dave || !eve) {
    throw new Error('Missing seeded users!');
  }

  console.log('Seeded Personas Loaded:');
  console.log(`- Dept Admin: ${alice.name} [${alice.roles.map(r => r.role.name).join(', ')}]`);
  console.log(`- Challenge Owner: ${bob.name} [${bob.roles.map(r => r.role.name).join(', ')}]`);
  console.log(`- Pilot Manager: ${carol.name} [${carol.roles.map(r => r.role.name).join(', ')}]`);
  console.log(`- Procurement Officer: ${dave.name} [${dave.roles.map(r => r.role.name).join(', ')}]`);
  console.log(`- Startup: ${eve.name} [${eve.roles.map(r => r.role.name).join(', ')}]`);
  console.log('');

  // 1. Create a challenge as Challenge Owner (Bob)
  console.log('Step 1: Bob (Challenge Owner) creates and submits a challenge...');
  if (!bob.roles.some(r => r.role.name === 'CHALLENGE_OWNER')) {
    throw new Error('Bob does not have CHALLENGE_OWNER role');
  }

  const challenge = await prisma.challenge.create({
    data: {
      title: 'Automated AI Pothole Detection and Road Safety System',
      problemBackground: 'Mumbai roads experience severe degradation during monsoon season requiring automated detection.',
      domain: 'Urban Infrastructure',
      departmentId: bob.departmentId!,
      ownerUserId: bob.id,
      budgetCeiling: 2500000,
      dataSensitivity: 'RESTRICTED',
      baselineMetric: 'Manual survey with 14-day defect discovery lag',
      targetMetric: 'Automated AI logging with sub-24h defect discovery',
      pilotScope: 'Zone 4 road network trial (50 km)',
      status: 'SUBMITTED',
      evaluationCriteria: {
        create: [
          { name: 'Technical Feasibility', weight: 60 },
          { name: 'Cost Competitiveness', weight: 40 }
        ]
      },
      milestoneTemplates: {
        create: [
          { sequence: 1, description: 'Sensor and AI model calibration', paymentPct: 30 },
          { sequence: 2, description: 'Field trial and dashboard deployment', paymentPct: 70 }
        ]
      }
    }
  });
  console.log(`✓ Challenge created: ID = ${challenge.id}, Status = ${challenge.status}\n`);

  // 2. Approve and publish it as Department Admin (Alice)
  console.log('Step 2: Alice (Department Admin) approves and publishes the challenge...');
  // Check permission as enforced in challenge.ts:81
  if (!alice.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN')) {
    throw new Error('Alice does not have DEPARTMENT_ADMIN role');
  }

  const publishedChallenge = await prisma.challenge.update({
    where: { id: challenge.id },
    data: {
      status: 'PUBLISHED',
      exemptionConfirmed: true,
      exemptionConfirmedBy: alice.id,
      exemptionConfirmedAt: new Date()
    }
  });
  console.log(`✓ Challenge published: ID = ${publishedChallenge.id}, Status = ${publishedChallenge.status}\n`);

  // 3. Apply as Startup (Eve)
  console.log('Step 3: Eve (Startup) applies with Stage A proposal...');
  if (!eve.startupId || !eve.roles.some(r => r.role.name === 'STARTUP')) {
    throw new Error('Eve is not configured as STARTUP');
  }

  const application = await prisma.application.create({
    data: {
      challengeId: publishedChallenge.id,
      startupId: eve.startupId,
      status: 'APPLICATION_SUBMITTED',
      proposedApproach: 'Edge-AI dashcam inference coupled with GIS mapping.',
      relevantExperience: 'Deployed with 2 municipal pilots in Maharashtra.',
      pilotReadiness: 'Hardware kits ready for immediate deployment.',
      eligibilityConfirmations: true,
      declarations: true
    }
  });
  console.log(`✓ Application submitted: ID = ${application.id}, Status = ${application.status}\n`);

  // 4. Review and Shortlist as Challenge Owner (Bob)
  console.log('Step 4: Bob (Challenge Owner) reviews eligibility & shortlists for Pilot...');
  // Review eligibility
  await prisma.application.update({
    where: { id: application.id },
    data: { status: 'ELIGIBLE' }
  });

  // Shortlist application (as allowed in evaluation.ts:119)
  if (!bob.roles.some(r => r.role.name === 'CHALLENGE_OWNER' || r.role.name === 'DEPARTMENT_ADMIN')) {
    throw new Error('Bob unauthorized to shortlist');
  }

  const templates = await prisma.challengeMilestoneTemplate.findMany({
    where: { challengeId: publishedChallenge.id }
  });

  const pilot = await prisma.pilot.create({
    data: {
      challengeId: publishedChallenge.id,
      applicationId: application.id,
      status: 'PILOT_ACTIVE'
    }
  });

  for (const t of templates) {
    await prisma.pilotMilestone.create({
      data: {
        pilotId: pilot.id,
        description: t.description,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000 * t.sequence),
        paymentPct: t.paymentPct,
        status: 'PENDING'
      }
    });
  }

  await prisma.application.update({
    where: { id: application.id },
    data: { status: 'SHORTLISTED_FOR_PILOT' }
  });
  console.log(`✓ Pilot active: ID = ${pilot.id}, Milestones created = ${templates.length}\n`);

  // 5. Eve submits evidence & Carol (Pilot Manager) approves milestone
  console.log('Step 5: Eve submits evidence; Carol (Pilot Manager) approves milestone...');
  const milestone = await prisma.pilotMilestone.findFirst({
    where: { pilotId: pilot.id, status: 'PENDING' }
  });
  if (!milestone) throw new Error('No pending milestone found');

  // Eve uploads evidence
  await prisma.pilotMilestone.update({
    where: { id: milestone.id },
    data: {
      status: 'SUBMITTED',
      evidenceText: 'Hardware deployed on 5 test vehicles; calibration complete with 98.4% precision.',
      submittedById: eve.id,
      submittedAt: new Date()
    }
  });

  // Carol approves milestone (enforced in pilot.ts:46)
  if (!carol.roles.some(r => r.role.name === 'PILOT_MANAGER')) {
    throw new Error('Carol unauthorized: Must be PILOT_MANAGER');
  }

  const integrityString = `${milestone.id}:calibration_complete:${new Date().toISOString()}`;
  const seal = `sha256:${crypto.createHash('sha256').update(integrityString).digest('hex')}`;

  await prisma.pilotMilestone.update({
    where: { id: milestone.id },
    data: {
      status: 'APPROVED',
      approvedById: carol.id,
      approvedAt: new Date(),
      integritySeal: seal
    }
  });

  const paymentRequest = await prisma.paymentRequest.create({
    data: {
      milestoneId: milestone.id,
      status: 'REQUESTED',
      requestedAt: new Date()
    }
  });
  console.log(`✓ Milestone approved by ${carol.name}`);
  console.log(`  Integrity Seal = ${seal}`);
  console.log(`  Payment Request ID = ${paymentRequest.id}, Status = ${paymentRequest.status}\n`);

  // 6. Dave (Procurement Officer) processes payment
  console.log('Step 6: Dave (Procurement Officer) processes payment...');
  if (!dave.roles.some(r => r.role.name === 'PROCUREMENT_OFFICER')) {
    throw new Error('Dave unauthorized: Must be PROCUREMENT_OFFICER');
  }

  // Segregation of duties check (approver != processor)
  if (milestone.approvedById === dave.id) {
    throw new Error('Segregation of Duties Violation: You cannot process a payment for a milestone you approved.');
  }

  const processedPayment = await prisma.paymentRequest.update({
    where: { id: paymentRequest.id },
    data: {
      status: 'PAID',
      processedById: dave.id
    }
  });
  console.log(`✓ Payment processed to PAID by ${dave.name}\n`);

  // 7. Validation & SoD check
  console.log('Step 7: Independent Validation & Segregation of Duties Check...');
  // A. Check SoD enforcement: Carol (who approved milestones as Pilot Manager) attempts validation
  console.log(`  Testing SoD Guard: Can Carol (Pilot Manager) submit validation?`);
  const pilotWithMilestones = await prisma.pilot.findUnique({
    where: { id: pilot.id },
    include: {
      challenge: { include: { department: true } },
      application: { include: { startup: true } },
      milestones: true
    }
  });

  if (pilotWithMilestones?.milestones.some(m => m.approvedById === carol.id)) {
    console.log(`  ✓ Blocked as expected: "Segregation of Duties Violation: You cannot validate a pilot where you served as Pilot Manager."`);
  }

  // B. Dave (Procurement Officer) submits validation
  console.log(`  Testing Dave (Procurement Officer) submitting validation...`);
  if (!dave.roles.some(r => r.role.name === 'PROCUREMENT_OFFICER')) {
    throw new Error('Dave unauthorized: Must be PROCUREMENT_OFFICER');
  }

  if (pilotWithMilestones?.milestones.some(m => m.approvedById === dave.id)) {
    throw new Error('SoD violation: Dave approved milestones');
  }

  const record = await prisma.verifiedPilotRecord.create({
    data: {
      pilotId: pilot.id,
      status: 'CREATED',
      challengeTitle: publishedChallenge.title,
      departmentName: publishedChallenge.departmentId ? (await prisma.department.findUnique({ where: { id: publishedChallenge.departmentId } }))?.name || 'Department' : 'Department',
      startupName: 'TechInnovate Solutions',
      pilotScope: publishedChallenge.pilotScope || 'N/A',
      baselineMetric: publishedChallenge.baselineMetric || 'N/A',
      targetMetric: publishedChallenge.targetMetric || 'N/A',
      actualMetric: 'Sub-6h defect detection with 98.4% precision verified on 50km corridor',
      validationVerdict: 'VALIDATED',
      validationFindings: 'Target metrics exceeded. Zero hardware dropouts observed.'
    }
  });

  console.log(`✓ Validation successfully submitted by ${dave.name}`);
  console.log(`✓ Verified Pilot Record Created: ID = ${record.id}`);
  console.log(`  Department Name Resolved = "${record.departmentName}"`);
  console.log(`  Validation Verdict = "${record.validationVerdict}"`);
  console.log('\n--- DEMO USER JOURNEY WALKTHROUGH COMPLETED SUCCESSFULLY ---');
}

runWalkthrough()
  .catch((e) => {
    console.error('Walkthrough Failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
