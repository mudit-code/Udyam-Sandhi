import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import ApplicationForm from "./ApplicationForm";

export default async function EditApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user || !user.startupId) redirect("/");

  const application = await prisma.application.findUnique({
    where: { id: resolvedParams.id },
    include: {
      challenge: {
        include: {
          guardrails: true,
          department: true,
        },
      },
      startup: true,
    },
  });

  if (!application) notFound();
  if (application.startupId !== user.startupId) notFound();
  
  // Allow editing for DRAFT and NEEDS_CORRECTION
  if (application.status !== "DRAFT" && application.status !== "NEEDS_CORRECTION") {
    redirect(`/applications/${application.id}`);
  }

  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false" || application.isDemo;
  const isWindowClosed = !isDemo && application.challenge.applicationsCloseAt
    ? new Date(application.challenge.applicationsCloseAt) < new Date()
    : false;

  return (
    <div className="h-[calc(100vh-4rem)] p-2 sm:p-4 md:p-6 flex flex-col max-w-5xl mx-auto w-full min-h-0">
      <ApplicationForm 
        applicationId={application.id} 
        startup={application.startup} 
        challenge={application.challenge}
        status={application.status}
        isReadOnly={isWindowClosed}
        eligibilityRemark={application.eligibilityRemark}
        eligibilityReasonCodes={application.eligibilityReasonCodes}
        initialData={{
          eligibilityConfirmations: application.eligibilityConfirmations,
          proposedApproach: application.proposedApproach || "",
          relevantExperience: application.relevantExperience || "",
          startWithinDays: application.startWithinDays || 14,
          needsFromDepartment: application.needsFromDepartment || [],
          readinessNote: application.pilotReadiness || "",
          dpiitCertificatePath: application.dpiitCertificatePath || "",
          attachmentPaths: application.attachmentPaths || [],
          declarations: application.declarations,
        }}
      />
    </div>
  );
}
