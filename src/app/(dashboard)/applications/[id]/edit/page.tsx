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
      challenge: true,
      startup: true,
    }
  });

  if (!application) notFound();
  if (application.startupId !== user.startupId) notFound();
  
  if (application.status !== 'DRAFT') {
    // If it's already submitted, redirect to view
    redirect(`/applications/${application.id}`);
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Stage A Application Form</h1>
        <p className="text-muted-foreground">Challenge: <span className="font-semibold text-foreground">{application.challenge.title}</span></p>
      </div>
      
      <ApplicationForm 
        applicationId={application.id} 
        startup={application.startup} 
        initialData={{
          eligibilityConfirmations: application.eligibilityConfirmations,
          proposedApproach: application.proposedApproach || '',
          relevantExperience: application.relevantExperience || application.startup.relevantExperience || '',
          pilotReadiness: application.pilotReadiness || '',
          declarations: application.declarations,
        }}
      />
    </div>
  );
}
