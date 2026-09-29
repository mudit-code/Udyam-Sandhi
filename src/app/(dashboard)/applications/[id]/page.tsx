import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { reviewEligibility, reapplyToChallenge } from "@/app/actions/application";
import { assignEvaluator, shortlistApplication } from "@/app/actions/evaluation";

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const application = await prisma.application.findUnique({
    where: { id: resolvedParams.id },
    include: {
      challenge: { include: { department: true, evaluationCriteria: true } },
      startup: true,
      eligibilityLog: { orderBy: { reviewedAt: 'desc' } },
      evaluations: {
        include: { evaluator: true, scores: true }
      }
    }
  });

  if (!application) notFound();

  const isStartup = user.roles.some(r => r.role.name === 'STARTUP');
  const isGovReviewer = user.roles.some(r => ['DEPARTMENT_ADMIN', 'CHALLENGE_OWNER'].includes(r.role.name));
  const isChallengeOwner = user.roles.some(r => r.role.name === 'CHALLENGE_OWNER');

  // Authorization check
  if (isStartup && application.startupId !== user.startupId) {
    notFound();
  }
  if (!isStartup && user.departmentId && application.challenge.departmentId !== user.departmentId && !user.roles.some(r => ['PROCUREMENT_OFFICER', 'PILOT_MANAGER'].includes(r.role.name))) {
    notFound();
  }
  if (isChallengeOwner && !isGovReviewer && application.challenge.ownerUserId !== user.id) {
    notFound();
  }

  const potentialEvaluators = await prisma.user.findMany({
    where: {
      roles: {
        some: {
          role: {
            name: {
              in: ['DEPARTMENT_ADMIN', 'CHALLENGE_OWNER', 'PILOT_MANAGER', 'PROCUREMENT_OFFICER']
            }
          }
        }
      }
    },
    include: { roles: { include: { role: true } } }
  });

  const canReview = isGovReviewer && application.status === 'APPLICATION_SUBMITTED';

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <Link href="/applications" className="text-sm text-blue-600 hover:underline">
        &larr; Back to Applications
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-card border rounded-lg p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-bold">Application Details</h1>
              {isStartup && application.status === 'INELIGIBLE' && (
                <form action={async () => {
                  "use server";
                  await reapplyToChallenge(application.id);
                  redirect(`/applications/${application.id}/edit`);
                }}>
                  <button type="submit" className="px-4 py-2 border border-blue-600 text-blue-600 rounded text-sm hover:bg-blue-100 transition-colors">
                    Re-apply
                  </button>
                </form>
              )}
            </div>
            <div className="mb-4">
              <span className={`px-2 py-1 text-sm rounded-full font-medium ${
                application.status === 'ELIGIBLE' ? 'bg-green-100 text-green-800' :
                application.status === 'INELIGIBLE' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                Status: {application.status}
              </span>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h2 className="text-lg font-semibold">Startup Profile</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-semibold text-muted-foreground block">Name</span>
                  {application.startup.name}
                </div>
                <div>
                  <span className="font-semibold text-muted-foreground block">DPIIT Number</span>
                  {application.startup.dpiitNumber || 'N/A'}
                </div>
                <div className="col-span-2">
                  <span className="font-semibold text-muted-foreground block">Description</span>
                  {application.startup.description || 'N/A'}
                </div>
                <div className="col-span-2">
                  <span className="font-semibold text-muted-foreground block">Sectors</span>
                  {application.startup.sectorTags.join(', ') || 'N/A'}
                </div>
                <div className="col-span-2">
                  <span className="font-semibold text-muted-foreground block">Technology</span>
                  {application.startup.technologyTags.join(', ') || 'N/A'}
                </div>
                <div className="col-span-2">
                  <span className="font-semibold text-muted-foreground block">Relevant Experience (Registry)</span>
                  {application.startup.relevantExperience || 'N/A'}
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h2 className="text-lg font-semibold">Stage A Application Data</h2>
              <div className="space-y-4 text-sm">
                <div>
                  <span className="font-semibold text-muted-foreground block">Proposed Approach</span>
                  <p className="mt-1 bg-muted/30 p-3 rounded">{application.proposedApproach || 'N/A'}</p>
                </div>
                <div>
                  <span className="font-semibold text-muted-foreground block">Relevant Experience (Challenge-specific)</span>
                  <p className="mt-1 bg-muted/30 p-3 rounded">{application.relevantExperience || 'N/A'}</p>
                </div>
                <div>
                  <span className="font-semibold text-muted-foreground block">Pilot Readiness</span>
                  <p className="mt-1 bg-muted/30 p-3 rounded">{application.pilotReadiness || 'N/A'}</p>
                </div>
                <div className="flex space-x-4">
                  <span className="font-semibold text-muted-foreground">Eligibility Confirmed:</span>
                  <span className="text-foreground">{application.eligibilityConfirmations ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex space-x-4">
                  <span className="font-semibold text-muted-foreground">Declarations Accepted:</span>
                  <span className="text-foreground">{application.declarations ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </div>
          </div>

          {isGovReviewer && application.status === 'ELIGIBLE' && (
            <div className="bg-card border rounded-lg p-6 shadow-sm space-y-4">
              <h2 className="text-xl font-bold">Assign Evaluator</h2>
              <form action={async (formData) => {
                "use server";
                const evaluatorId = formData.get("evaluatorId") as string;
                await assignEvaluator(application.id, evaluatorId);
              }} className="flex space-x-4">
                <select name="evaluatorId" required className="border rounded p-2 text-sm flex-1 bg-background">
                  <option value="">Select Evaluator...</option>
                  {potentialEvaluators.map((ev: any) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.name} ({ev.roles.map((r: any) => r.role.name.replace(/_/g, ' ')).join(', ')})
                    </option>
                  ))}
                </select>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700">Assign</button>
              </form>
            </div>
          )}

          {isGovReviewer && (application.status === 'EVALUATION' || application.status === 'EVALUATION_COMPLETED' || application.status === 'SHORTLISTED_FOR_PILOT' || application.status === 'NOT_SHORTLISTED') && (
            <div className="bg-card border rounded-lg p-6 shadow-sm space-y-4">
              <h2 className="text-xl font-bold">Evaluations</h2>
              {application.evaluations.map(ev => {
                let totalScore = 0;
                return (
                  <div key={ev.id} className="p-4 border rounded bg-muted/30">
                    <div className="font-semibold">{ev.evaluator.name} {ev.conflictDeclared && <span className="text-red-600 font-normal">(Conflict Declared)</span>}</div>
                    {ev.submitted ? (
                      <div className="mt-2 space-y-2 text-sm">
                        {ev.scores.map(s => {
                          const c = application.challenge.evaluationCriteria.find(x => x.id === s.criterionId);
                          if(c) totalScore += s.score * (c.weight/100);
                          return (
                            <div key={s.id} className="flex justify-between border-b pb-1">
                              <span>{c?.name}</span>
                              <span className="font-medium">{s.score}/100</span>
                            </div>
                          );
                        })}
                        <div className="pt-2 font-bold text-right text-blue-700">Total: {totalScore.toFixed(1)}</div>
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground mt-2">Pending Submission</div>
                    )}
                  </div>
                );
              })}

              {application.status === 'EVALUATION_COMPLETED' && (
                <div className="pt-4 border-t">
                  <h3 className="font-bold mb-2">Shortlist Decision</h3>
                  <form action={async (formData) => {
                    "use server";
                    const isShortlisted = formData.get("decision") === "yes";
                    await shortlistApplication(application.id, isShortlisted);
                  }} className="flex space-x-4">
                    <button type="submit" name="decision" value="yes" className="px-6 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700">Shortlist for Pilot</button>
                    <button type="submit" name="decision" value="no" className="px-6 py-2 bg-red-600 text-white rounded font-medium hover:bg-red-700">Do Not Shortlist</button>
                  </form>
                </div>
              )}
            </div>
          )}

          <div className="bg-card border rounded-lg p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold">Challenge Reference</h2>
            <div className="text-sm">
              <Link href={`/discovery/${application.challengeId}`} className="text-blue-600 hover:underline font-semibold text-lg block mb-2">
                {application.challenge.title}
              </Link>
              <p className="text-muted-foreground mb-4">{application.challenge.department.name}</p>
              
              <h3 className="font-semibold mb-1">Eligibility Criteria</h3>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li>Type: {application.challenge.startupType}</li>
                <li>DPIIT: {application.challenge.dpiitRequirement}</li>
                <li>Experience: {application.challenge.experienceRequirement}</li>
                <li>Turnover: {application.challenge.turnoverRequirement}</li>
                {application.challenge.sectorEligibility && <li>Sector: {application.challenge.sectorEligibility}</li>}
                {application.challenge.otherMandatoryCriteria && <li>Other: {application.challenge.otherMandatoryCriteria}</li>}
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {canReview && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-blue-900 mb-4">Eligibility Review</h2>
              <p className="text-sm text-blue-800 mb-6">Verify the startup's information against the challenge eligibility criteria.</p>
              
              <form action={async (formData) => {
                "use server";
                const decision = formData.get("decision") as string;
                const reason = formData.get("reason") as string;
                await reviewEligibility(application.id, decision === 'ELIGIBLE', reason ? [reason] : []);
              }} className="space-y-4">
                
                <div>
                  <label className="block text-sm font-medium mb-1">Decision</label>
                  <select name="decision" required className="w-full border rounded p-2 text-sm bg-white">
                    <option value="">Select decision...</option>
                    <option value="ELIGIBLE">Eligible (Proceed to Shortlisting)</option>
                    <option value="INELIGIBLE">Ineligible</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Reason (if ineligible)</label>
                  <input type="text" name="reason" className="w-full border rounded p-2 text-sm bg-white" placeholder="E.g. Missing DPIIT certificate" />
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 transition-colors">
                  Submit Review
                </button>
              </form>
            </div>
          )}

          <div className="bg-card border rounded-lg p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Review History</h2>
            {application.eligibilityLog.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reviews yet.</p>
            ) : (
              <div className="space-y-4">
                {application.eligibilityLog.map(log => (
                  <div key={log.id} className="text-sm border-l-2 pl-3 pb-2 border-muted">
                    <div className="font-semibold">{log.passed ? 'Marked Eligible' : 'Marked Ineligible'}</div>
                    <div className="text-xs text-muted-foreground">{new Date(log.reviewedAt).toLocaleString()}</div>
                    {log.reasonCodes.length > 0 && (
                      <div className="mt-1 text-red-600 font-medium">Reason: {log.reasonCodes.join(', ')}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
