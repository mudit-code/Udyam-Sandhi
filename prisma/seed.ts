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
    { name: 'Alice (Dept Admin)', email: 'admin@gov.in', role: 'DEPARTMENT_ADMIN', departmentId: bmc?.id },
    { name: 'Bob (Challenge Owner)', email: 'owner@gov.in', role: 'CHALLENGE_OWNER', departmentId: bmc?.id },
    { name: 'Carol (Pilot Manager)', email: 'pilot@gov.in', role: 'PILOT_MANAGER', departmentId: bmc?.id },
    { name: 'Dave (Procurement)', email: 'procurement@gov.in', role: 'PROCUREMENT_OFFICER', departmentId: bmc?.id },
    { name: 'Eve (Startup)', email: 'startup@example.com', role: 'STARTUP', departmentId: undefined },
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
