import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Roles
  const roles = [
    'DEPARTMENT_ADMIN',
    'CHALLENGE_OWNER',
    'PILOT_MANAGER',
    'PROCUREMENT_OFFICER',
    'STARTUP'
  ]

  console.log('Seeding Roles...')
  for (const roleName of roles) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName }
    })
  }

  // Departments
  const departments = [
    { name: 'Municipal Corporation of Greater Mumbai (BMC)' },
    { name: 'Pune Municipal Corporation (PMC)' },
    { name: 'Nagpur Municipal Corporation (NMC)' },
    { name: 'Maharashtra State Innovation Society (MSInS)' }
  ]

  console.log('Seeding Departments...')
  const existingDeptCount = await prisma.department.count()
  if (existingDeptCount === 0) {
    for (const dept of departments) {
      await prisma.department.create({
        data: { name: dept.name }
      })
    }
  }

  const bmc = await prisma.department.findFirst({ where: { name: { contains: 'BMC' } } })

  // Users
  const users = [
    { name: 'Ananya Sharma', email: 'admin@gov.in', role: 'DEPARTMENT_ADMIN', departmentId: bmc?.id },
    { name: 'Rohan Deshmukh', email: 'owner@gov.in', role: 'CHALLENGE_OWNER', departmentId: bmc?.id },
    { name: 'Meera Iyer', email: 'pilot@gov.in', role: 'PILOT_MANAGER', departmentId: bmc?.id },
    { name: 'Vikram Patil', email: 'procurement@gov.in', role: 'PROCUREMENT_OFFICER', departmentId: bmc?.id },
    { name: 'Aarav Mehta', email: 'startup@example.com', role: 'STARTUP', departmentId: undefined },
  ]

  console.log('Seeding Users...')
  for (const u of users) {
    const roleRecord = await prisma.role.findUnique({ where: { name: u.role } })
    if (!roleRecord) continue

    let userStartupId: string | undefined = undefined;
    if (u.role === 'STARTUP') {
      const startup = await prisma.startup.upsert({
        where: { id: 'seed-startup-1' },
        update: {},
        create: {
          id: 'seed-startup-1',
          name: 'TechInnovate Solutions',
          description: 'A leading AI and data analytics startup focusing on civic tech.',
          dpiitNumber: 'DIPP12345',
          sectorTags: ['AI', 'Data', 'Civic Tech'],
          technologyTags: ['Next.js', 'PostgreSQL', 'Machine Learning'],
          relevantExperience: 'Worked with 2 municipalities previously.',
          publicCompanyInfo: 'Founded in 2023, based in Pune.'
        }
      });
      userStartupId = startup.id;
    }

    const createdUser = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        departmentId: u.departmentId,
        startupId: userStartupId
      },
      create: {
        name: u.name,
        email: u.email,
        departmentId: u.departmentId,
        startupId: userStartupId
      }
    })

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: createdUser.id,
          roleId: roleRecord.id
        }
      },
      update: {},
      create: {
        userId: createdUser.id,
        roleId: roleRecord.id
      }
    })
  }

  // Seed Realistic Challenges
  console.log('Seeding Realistic Challenges...')
  const bob = await prisma.user.findUnique({ where: { email: 'owner@gov.in' } })
  const alice = await prisma.user.findUnique({ where: { email: 'admin@gov.in' } })
  const pmc = await prisma.department.findFirst({ where: { name: { contains: 'PMC' } } })
  const nmc = await prisma.department.findFirst({ where: { name: { contains: 'NMC' } } })

  if (bmc && bob && alice) {
    // 1. BMC Waste Route Optimization Example (Exact Spec)
    const bmcChallenge = await prisma.challenge.upsert({
      where: { id: 'seed-challenge-bmc-waste' },
      update: {},
      create: {
        id: 'seed-challenge-bmc-waste',
        title: 'Municipal Solid Waste Route Optimization and Turnaround Improvement',
        departmentId: bmc.id,
        ownerUserId: bob.id,
        publishedByUserId: alice.id,
        status: 'PUBLISHED',
        publishedAt: new Date(),
        areaTags: ['Waste & Sanitation', 'Urban Mobility'],
        domain: 'Waste & Sanitation',
        problemDescription: 'Urban waste collection vehicles in high-density wards encounter significant traffic bottlenecks, irregular community bin overflow, and unstructured collection routing. What happens today: collection vehicles operate on rigid legacy routes resulting in missed collections, citizen grievances, and 4.0-hour vehicle turnaround. Affected: ward sanitation officers, collection truck crews, and over 450,000 residents across high-density wards. What goes wrong: lack of dynamic route telemetry leads to fuel waste, bin overflows during peak morning hours, and delayed disposal turnaround at transfer stations.',
        problemBackground: 'Urban waste collection vehicles in high-density wards encounter significant traffic bottlenecks, irregular community bin overflow, and unstructured collection routing.',
        
        // Section 2
        measureName: 'Average route clearance time',
        measureUnit: 'hours',
        measureUnitOther: null,
        baselineValue: 4.0,
        baselineDate: new Date('2026-09-01'),
        baselineSource: 'Illustrative demo value, not an official statistic',
        targetValue: 2.5,
        measurementMethod: 'GPS timestamp verification from vehicle depot departure to dumping ground weighbridge confirmation across all monitored wards.',
        baselineMetric: '4.0 hours',
        targetMetric: '2.5 hours',
        
        // Section 3
        eligibilityLabel: 'DPIIT-recognised startups',
        relaxationDecision: 'APPLY',
        ruleBasis: 'GFR Rule 173(i) (central)',
        relaxationReason: 'Innovative civic route optimisation solution requiring waiver of prior turnover and experience barriers under central procurement guidelines.',
        applicationsOpenAt: new Date('2026-10-01T00:00:00Z'),
        applicationsCloseAt: new Date('2026-10-22T23:59:59Z'),
        shortlistAnnounceBy: new Date('2026-10-29T00:00:00Z'),
        contactEmail: 'procurement@bmc.gov.in',
        evaluationMethod: 'Weighted quality + cost (QCBS)',
        evaluationMethodOther: null,
        weightTechnical: 50,
        weightTeam: 20,
        weightSecurity: 10,
        weightCost: 20,
        scoringGuideTechnical: 'Robustness of dynamic routing algorithm, handling of peak congestion hours, and offline failover capability.',
        scoringGuideTeam: 'Key personnel experience in municipal GIS, telemetry pipelines, and field logistics execution.',
        scoringGuideSecurity: 'Data encryption standards for GPS telemetry, role-based access control, and adherence to municipal IT policies.',
        scoringGuideCost: 'Cost score = lowest valid bid / your bid x 100',
        pilotsToSelect: 2,
        proposalsToEvaluate: 8,
        
        // Section 4
        budgetCeiling: 1800000,
        maxPerPilot: 900000,
        durationDays: 90,
        pilotScope: 'Field sandbox trial across 2 distinct municipal zones deploying smart route guidance on 15 collection vehicles and pairing with 60 community bin sensors.',
        areaMatchingNote: 'Ward A and Ward B assigned sequentially based on highest technical ranking to avoid overlap.',
        dataSensitivity: 'PUBLIC',
        dataSharedDescription: 'Historical bin location GIS coordinates and road network graphs. No personal citizen records or financial data are exposed.',
        ipOption: 'OPTION_A',
        ipCustomNote: null,
        acknowledgement: true,
        
        // Approver confirmations
        confirmRelaxationReviewed: true,
        confirmMethodPermitted: true,
        confirmBudgetAvailable: true,

        // Legacy compatibility
        startupType: 'DPIIT-recognised startups',
        dpiitRequirement: 'Required',
        experienceRequirement: 'Relaxed under GFR Rule 173(i)',
        turnoverRequirement: 'Relaxed under GFR Rule 173(i)',
      }
    });

    // Guardrail for BMC Challenge
    await prisma.challengeGuardrail.deleteMany({ where: { challengeId: bmcChallenge.id } });
    await prisma.challengeGuardrail.create({
      data: {
        challengeId: bmcChallenge.id,
        name: 'Street coverage percentage',
        direction: 'AT_LEAST',
        value: 100,
        unit: 'percent'
      }
    });

    // Milestones for BMC Challenge
    await prisma.challengeMilestoneTemplate.deleteMany({ where: { challengeId: bmcChallenge.id } });
    await prisma.challengeMilestoneTemplate.createMany({
      data: [
        {
          challengeId: bmcChallenge.id,
          sequence: 1,
          name: 'Integration',
          deliverable: 'Fleet GPS sensor telemetry pipeline connected to municipal control center.',
          acceptanceTest: 'Continuous real-time ping verification over 72 consecutive hours with 99.5% uptime.',
          paymentPercent: 30,
          dueDayOffset: 30,
          paymentPct: 30,
          description: 'Integration: Fleet GPS sensor telemetry pipeline connected to municipal control center.'
        },
        {
          challengeId: bmcChallenge.id,
          sequence: 2,
          name: 'Deployment',
          deliverable: 'Field deployment across 15 collection vehicles in Ward A and training for 10 supervisors.',
          acceptanceTest: '100% route adherence recorded and confirmed by field inspection logs.',
          paymentPercent: 40,
          dueDayOffset: 60,
          paymentPct: 40,
          description: 'Deployment: Field deployment across 15 collection vehicles in Ward A and training for 10 supervisors.'
        },
        {
          challengeId: bmcChallenge.id,
          sequence: 3,
          name: 'Performance Validation',
          deliverable: 'Final operational efficiency audit report comparing baseline to actual clearance durations.',
          acceptanceTest: 'Verified average route clearance time reduced to 2.5 hours or below with 100% street coverage.',
          paymentPercent: 30,
          dueDayOffset: 90,
          paymentPct: 30,
          description: 'Performance Validation: Final operational efficiency audit report comparing baseline to actual clearance durations.'
        }
      ]
    });

    // Evaluation Criteria for BMC Challenge
    await prisma.evaluationCriterion.deleteMany({ where: { challengeId: bmcChallenge.id } });
    await prisma.evaluationCriterion.createMany({
      data: [
        {
          challengeId: bmcChallenge.id,
          name: 'Technical approach',
          weight: 50,
          description: 'Robustness of dynamic routing algorithm, handling of peak congestion hours, and offline failover capability.'
        },
        {
          challengeId: bmcChallenge.id,
          name: 'Team capability and delivery plan',
          weight: 20,
          description: 'Key personnel experience in municipal GIS, telemetry pipelines, and field logistics execution.'
        },
        {
          challengeId: bmcChallenge.id,
          name: 'Security and data handling',
          weight: 10,
          description: 'Data encryption standards for GPS telemetry, role-based access control, and adherence to municipal IT policies.'
        },
        {
          challengeId: bmcChallenge.id,
          name: 'Cost',
          weight: 20,
          description: 'Cost score = lowest valid bid / your bid x 100'
        }
      ]
    });

    // 2. PMC Water Supply Leakage Challenge
    if (pmc) {
      const pmcChallenge = await prisma.challenge.upsert({
        where: { id: 'seed-challenge-pmc-water' },
        update: {},
        create: {
          id: 'seed-challenge-pmc-water',
          title: 'Non-Revenue Water Loss Detection in Distribution Mains',
          departmentId: pmc.id,
          ownerUserId: bob.id,
          publishedByUserId: alice.id,
          status: 'PUBLISHED',
          publishedAt: new Date(),
          areaTags: ['Water & Sewerage', 'Energy & Environment'],
          domain: 'Water & Sewerage',
          problemDescription: 'Distribution pipeline network experiences unaccounted commercial and physical water leakages. What happens today: manual valve inspections fail to identify micro-fractures, causing treated water loss of 38.5%. Affected: 600,000 citizens in elevated distribution sectors facing intermittent low pressure. What goes wrong: slow acoustic detection and delayed response lead to treated water waste and infrastructure degradation.',
          problemBackground: 'Distribution pipeline network experiences unaccounted commercial and physical water leakages.',
          measureName: 'Non-revenue water loss percentage',
          measureUnit: 'percent',
          baselineValue: 38.5,
          baselineDate: new Date('2026-08-15'),
          baselineSource: 'Illustrative demo value, not an official statistic',
          targetValue: 22.0,
          measurementMethod: 'Electromagnetic flow meter telemetry and pressure differential logs at sector inlets.',
          baselineMetric: '38.5%',
          targetMetric: '22.0%',
          eligibilityLabel: 'DPIIT-recognised startups',
          relaxationDecision: 'APPLY',
          ruleBasis: 'Maharashtra State Innovative Startup Policy 2018',
          relaxationReason: 'Encouraging indigenous acoustic sensor innovators under state startup policy with prior turnover waiver.',
          applicationsOpenAt: new Date('2026-10-05T00:00:00Z'),
          applicationsCloseAt: new Date('2026-10-26T23:59:59Z'),
          shortlistAnnounceBy: new Date('2026-11-02T00:00:00Z'),
          contactEmail: 'water.innovation@punecorporation.org',
          evaluationMethod: 'Weighted quality + cost (QCBS)',
          weightTechnical: 50,
          weightTeam: 20,
          weightSecurity: 10,
          weightCost: 20,
          pilotsToSelect: 2,
          proposalsToEvaluate: 8,
          budgetCeiling: 2000000,
          maxPerPilot: 1000000,
          durationDays: 90,
          pilotScope: 'Installation of IoT acoustic leak sensors across 40km of distribution network in Sector 4.',
          areaMatchingNote: 'Sector 4 North and Sector 4 South allocated respectively.',
          dataSensitivity: 'PUBLIC',
          dataSharedDescription: 'Hydraulic network maps and nodal pressure logs without customer account data.',
          ipOption: 'OPTION_A',
          acknowledgement: true,
          confirmRelaxationReviewed: true,
          confirmMethodPermitted: true,
          confirmBudgetAvailable: true,
        }
      });

      await prisma.challengeGuardrail.deleteMany({ where: { challengeId: pmcChallenge.id } });
      await prisma.challengeGuardrail.create({
        data: {
          challengeId: pmcChallenge.id,
          name: 'Water quality potability',
          direction: 'AT_LEAST',
          value: 99.5,
          unit: 'percent'
        }
      });
    }

    // 3. NMC Draft Challenge (for drafting / review testing)
    if (nmc) {
      const nmcChallenge = await prisma.challenge.upsert({
        where: { id: 'seed-challenge-nmc-transit' },
        update: {},
        create: {
          id: 'seed-challenge-nmc-transit',
          title: 'Transit Hub Commuter Waiting Time Reduction',
          departmentId: nmc.id,
          ownerUserId: bob.id,
          status: 'UNDER_REVIEW',
          areaTags: ['Urban Mobility', 'Citizen Services'],
          domain: 'Urban Mobility',
          problemDescription: 'Peak hour congestion at central transit interchanges causes unpredictable bus headway and prolonged commuter wait times averaging 28 minutes. What happens today: passengers crowd bus bays with no dynamic arrival predictability. Affected: 85,000 daily commuters and city bus operators. What goes wrong: uncoordinated feeder dispatches cause passenger overcrowding and extended delays.',
          problemBackground: 'Peak hour congestion at central transit interchanges causes unpredictable bus headway.',
          measureName: 'Average commuter waiting time at transit hubs',
          measureUnit: 'minutes',
          baselineValue: 28.0,
          baselineDate: new Date('2026-09-10'),
          baselineSource: 'Illustrative demo value, not an official statistic',
          targetValue: 14.0,
          measurementMethod: 'Automated passenger count camera timestamp logs from platform entry to bus boarding.',
          baselineMetric: '28.0 minutes',
          targetMetric: '14.0 minutes',
          eligibilityLabel: 'DPIIT-recognised startups',
          relaxationDecision: 'APPLY',
          ruleBasis: 'GFR Rule 173(i) (central)',
          relaxationReason: 'Pioneering multimodal transit analytics requiring waiver of standard prior experience conditions.',
          applicationsOpenAt: new Date('2026-10-10T00:00:00Z'),
          applicationsCloseAt: new Date('2026-10-31T23:59:59Z'),
          shortlistAnnounceBy: new Date('2026-11-07T00:00:00Z'),
          contactEmail: 'transit@nagpurcorporation.gov.in',
          evaluationMethod: 'Weighted quality + cost (QCBS)',
          weightTechnical: 50,
          weightTeam: 20,
          weightSecurity: 10,
          weightCost: 20,
          pilotsToSelect: 1,
          proposalsToEvaluate: 4,
          budgetCeiling: 1200000,
          maxPerPilot: 1200000,
          durationDays: 60,
          pilotScope: 'Dynamic dispatch and display algorithm deployed across 3 major terminal interchanges.',
          areaMatchingNote: null,
          dataSensitivity: 'PUBLIC',
          dataSharedDescription: 'Transit arrival schedule feeds and vehicle tracking timestamps.',
          ipOption: 'OPTION_A',
          acknowledgement: true,
        }
      });

      await prisma.challengeGuardrail.deleteMany({ where: { challengeId: nmcChallenge.id } });
      await prisma.challengeGuardrail.create({
        data: {
          challengeId: nmcChallenge.id,
          name: 'Bus route adherence',
          direction: 'AT_LEAST',
          value: 95,
          unit: 'percent'
        }
      });
    }
  }

  console.log('Database seeded!')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
