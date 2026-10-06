"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function startApplication(challengeId: string) {
  const user = await getSimulationUser();
  if (!user || !user.startupId) {
    throw new Error("Unauthorized: Startup identity required");
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
  });

  if (!challenge || challenge.status !== 'PUBLISHED') {
    throw new Error("Challenge is not published or does not exist");
  }

  // Check if existing application exists
  let app = await prisma.application.findUnique({
    where: {
      challengeId_startupId: {
        challengeId,
        startupId: user.startupId,
      }
    }
  });

  if (!app) {
    app = await prisma.application.create({
      data: {
        challengeId,
        startupId: user.startupId,
        status: 'DRAFT',
      }
    });
  }

  return app.id;
}

export async function saveApplication(applicationId: string, data: any) {
  const user = await getSimulationUser();
  if (!user || !user.startupId) throw new Error("Unauthorized");

  const app = await prisma.application.findUnique({ where: { id: applicationId } });
  if (!app || app.startupId !== user.startupId) throw new Error("Unauthorized");
  if (app.status !== 'DRAFT') throw new Error("Cannot edit submitted application");

  await prisma.application.update({
    where: { id: applicationId },
    data: {
      eligibilityConfirmations: data.eligibilityConfirmations,
      proposedApproach: data.proposedApproach,
      relevantExperience: data.relevantExperience,
      pilotReadiness: data.pilotReadiness,
      declarations: data.declarations,
    }
  });

  revalidatePath(`/applications/${applicationId}/edit`);
}

export async function submitApplication(applicationId: string) {
  const user = await getSimulationUser();
  if (!user || !user.startupId) throw new Error("Unauthorized");

  const app = await prisma.application.findUnique({ where: { id: applicationId } });
  if (!app || app.startupId !== user.startupId) throw new Error("Unauthorized");
  if (app.status !== 'DRAFT') throw new Error("Application already submitted");

  await prisma.application.update({
    where: { id: applicationId },
    data: { status: 'APPLICATION_SUBMITTED' }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: 'APPLICATION_SUBMITTED',
      objectType: 'Application',
      objectId: applicationId,
    }
  });

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath('/applications');
}

export async function reapplyToChallenge(applicationId: string) {
  const user = await getSimulationUser();
  if (!user || !user.startupId) throw new Error("Unauthorized");

  const app = await prisma.application.findUnique({ where: { id: applicationId } });
  if (!app || app.startupId !== user.startupId) throw new Error("Unauthorized");
  if (app.status !== 'INELIGIBLE') throw new Error("Can only re-apply to ineligible applications");

  await prisma.application.update({
    where: { id: applicationId },
    data: { 
      status: 'DRAFT',
      eligibilityConfirmations: false,
      declarations: false,
    }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: 'APPLICATION_RESTARTED',
      objectType: 'Application',
      objectId: applicationId,
    }
  });

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath(`/applications/${applicationId}/edit`);
  revalidatePath('/applications');
  
  return applicationId;
}

export async function reviewEligibility(applicationId: string, passed: boolean, reasonCodes: string[]) {
  const user = await getSimulationUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  const reviewerRoles = ['DEPARTMENT_ADMIN', 'CHALLENGE_OWNER', 'PILOT_MANAGER', 'PROCUREMENT_OFFICER'];
  const isReviewer = user.roles.some(r => reviewerRoles.includes(r.role.name));
  if (!isReviewer) {
    throw new Error("Unauthorized: Reviewer role required");
  }

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { challenge: true }
  });

  if (!application) throw new Error("Application not found");

  if (application.challenge.departmentId !== user.departmentId && !user.roles.some(r => r.role.name === 'PROCUREMENT_OFFICER')) {
     // validator might not have dept id, but approver/admin should match dept.
     if (user.departmentId) {
        if (application.challenge.departmentId !== user.departmentId) {
           throw new Error("Unauthorized for this department's challenges");
        }
     }
  }

  const status = passed ? 'ELIGIBLE' : 'INELIGIBLE';

  await prisma.application.update({
    where: { id: applicationId },
    data: { status }
  });

  await prisma.eligibilityReview.create({
    data: {
      applicationId,
      passed,
      reasonCodes: passed ? [] : reasonCodes,
    }
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: `ELIGIBILITY_${status}`,
      objectType: 'Application',
      objectId: applicationId,
      newValue: status
    }
  });

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath('/applications');
}
