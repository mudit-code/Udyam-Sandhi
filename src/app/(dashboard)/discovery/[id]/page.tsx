import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { startApplication, reapplyToChallenge } from "@/app/actions/application";

export default async function ChallengeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const challenge = await prisma.challenge.findUnique({
    where: { id: resolvedParams.id, status: 'PUBLISHED' },
    include: {
      department: true,
      evaluationCriteria: true,
      milestoneTemplates: { orderBy: { sequence: 'asc' } },
    }
  });

  if (!challenge) notFound();

  // Check if startup has already applied
  let existingApplication = null;
  if (user.startupId) {
    existingApplication = await prisma.application.findUnique({
      where: {
        challengeId_startupId: {
          challengeId: challenge.id,
          startupId: user.startupId,
        }
      }
    });
  }

  const isStartup = user.roles.some(r => r.role.name === 'STARTUP_ADMIN' || r.role.name === 'STARTUP_TEAM_MEMBER');

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center space-x-4">
        <Link href="/discovery" className="text-sm text-blue-600 hover:underline">
          &larr; Back to Discovery
        </Link>
      </div>

      <div className="bg-card border rounded-lg p-8 shadow-sm">
        <div className="text-sm text-blue-600 font-semibold mb-2 uppercase">{challenge.department.name}</div>
        <h1 className="text-4xl font-bold mb-4">{challenge.title}</h1>
        <div className="flex flex-wrap gap-2 mb-8">
          <span className="px-3 py-1 bg-muted rounded-full text-sm">Domain: {challenge.domain}</span>
          <span className="px-3 py-1 bg-muted rounded-full text-sm">Budget: ₹{challenge.budgetCeiling}</span>
        </div>

        {isStartup && (
          <div className="mb-8 p-6 bg-blue-50 border border-blue-100 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Apply to this Challenge</h3>
            {existingApplication ? (
              <div>
                <p className="text-blue-800 mb-3">You have already applied. Current Status: <span className="font-bold">{existingApplication.status}</span></p>
                <div className="flex space-x-4">
                  <Link href={`/applications`} className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                    View My Applications
                  </Link>
                  {existingApplication.status === 'INELIGIBLE' && (
                    <form action={async () => {
                      "use server";
                      await reapplyToChallenge(existingApplication.id);
                      redirect(`/applications/${existingApplication.id}/edit`);
                    }}>
                      <button type="submit" className="px-4 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-100">
                        Re-apply
                      </button>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              <form action={async () => {
                "use server";
                const appId = await startApplication(challenge.id);
                redirect(`/applications/${appId}/edit`);
              }}>
                <p className="text-blue-800 mb-4">Submit an expression of interest to be evaluated for Stage A eligibility.</p>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 transition-colors">
                  Submit Application
                </button>
              </form>
            )}
          </div>
        )}

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Problem Statement</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-muted-foreground">Background</h3>
                <p className="mt-1">{challenge.problemBackground}</p>
              </div>
              <div>
                <h3 className="font-semibold text-muted-foreground">Affected Stakeholders</h3>
                <p className="mt-1">{challenge.affectedStakeholders}</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Desired Outcome</h2>
            <div className="space-y-4">
              <p>{challenge.desiredOutcome}</p>
              <div>
                <h3 className="font-semibold text-muted-foreground">Success Criterion</h3>
                <p className="mt-1">{challenge.successCriterion}</p>
              </div>
              <div>
                <h3 className="font-semibold text-muted-foreground">Target Metric</h3>
                <p className="mt-1">{challenge.targetMetric}</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Constraints & Environment</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-muted-foreground">Data Sensitivity</h3>
                <p className="mt-1">{challenge.dataSensitivity}</p>
              </div>
              <div>
                <h3 className="font-semibold text-muted-foreground">Deployment</h3>
                <p className="mt-1">{challenge.deploymentEnvironment}</p>
              </div>
              <div>
                <h3 className="font-semibold text-muted-foreground">Technical Constraints</h3>
                <p className="mt-1">{challenge.technicalConstraints}</p>
              </div>
              <div>
                <h3 className="font-semibold text-muted-foreground">Operational Constraints</h3>
                <p className="mt-1">{challenge.operationalConstraints}</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Eligibility Requirements</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Type:</strong> {challenge.startupType}</li>
              <li><strong>DPIIT:</strong> {challenge.dpiitRequirement}</li>
              <li><strong>Experience:</strong> {challenge.experienceRequirement}</li>
              <li><strong>Turnover:</strong> {challenge.turnoverRequirement}</li>
              {challenge.sectorEligibility && <li><strong>Sector:</strong> {challenge.sectorEligibility}</li>}
              {challenge.otherMandatoryCriteria && <li><strong>Other:</strong> {challenge.otherMandatoryCriteria}</li>}
            </ul>
          </section>
          
          <section>
            <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Pilot Scope</h2>
            <p>{challenge.pilotScope}</p>
            <div className="mt-4">
              <h3 className="font-semibold text-muted-foreground">Duration</h3>
              <p className="mt-1">{challenge.pilotDuration}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
