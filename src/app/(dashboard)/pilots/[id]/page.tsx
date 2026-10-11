import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { MilestoneList, IndependentValidationForm } from "./PilotClientComponents";

export default async function PilotWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const pilot = await prisma.pilot.findUnique({
    where: { id: resolvedParams.id },
    include: {
      challenge: { include: { department: true, guardrails: true } },
      application: { include: { startup: true } },
      milestones: {
        include: { paymentRequest: true, approvedBy: true, submittedBy: true },
        orderBy: { dueDate: 'asc' }
      },
      validationReviews: { include: { validator: true } }
    }
  });

  if (!pilot) notFound();

  const isStartup = user.roles.some(r => r.role.name === 'STARTUP');
  const isGovReviewer = user.roles.some(r => ['PILOT_MANAGER', 'DEPARTMENT_ADMIN', 'CHALLENGE_OWNER'].includes(r.role.name));
  const isValidator = user.roles.some(r => r.role.name === 'PROCUREMENT_OFFICER');
  const isPaymentProcessor = user.roles.some(r => r.role.name === 'PROCUREMENT_OFFICER');

  // Basic auth
  if (isStartup && pilot.application.startupId !== user.startupId) notFound();

  const allMilestonesApproved = pilot.milestones.every(m => m.status === 'APPROVED');

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        <div className="md:col-span-2 space-y-6 sm:space-y-8">
          <div className="bg-card border rounded-xl p-4 sm:p-6 shadow-sm">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">Pilot Workspace</h1>
            <div className="flex gap-2 mb-6">
              <span className="bg-blue-100 text-blue-800 px-3 py-1 text-xs sm:text-sm rounded-full font-medium">Status: {pilot.status}</span>
            </div>

            <h2 className="text-base sm:text-lg font-semibold mb-3">Scope & Design</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm bg-muted/30 p-4 rounded-lg mb-6">
              <div><strong className="block text-muted-foreground">Challenge</strong> {pilot.challenge.title}</div>
              <div><strong className="block text-muted-foreground">Startup</strong> {pilot.application.startup.name}</div>
              <div className="sm:col-span-2"><strong className="block text-muted-foreground">Pilot Scope</strong> {pilot.challenge.pilotScope || 'N/A'}</div>
              <div><strong className="block text-muted-foreground">Duration</strong> {pilot.challenge.durationDays ? `${pilot.challenge.durationDays} days` : (pilot.challenge.pilotDuration || 'N/A')}</div>
              <div><strong className="block text-muted-foreground">Measure</strong> {pilot.challenge.measureName || pilot.challenge.pilotSuccessCriteria || 'N/A'}</div>
              <div><strong className="block text-muted-foreground">Baseline</strong> {pilot.challenge.baselineValue !== null ? `${pilot.challenge.baselineValue} ${pilot.challenge.measureUnit || ''}` : (pilot.challenge.baselineMetric || 'N/A')}</div>
              <div><strong className="block text-muted-foreground">Target</strong> {pilot.challenge.targetValue !== null ? `${pilot.challenge.targetValue} ${pilot.challenge.measureUnit || ''}` : (pilot.challenge.targetMetric || 'N/A')}</div>
              {pilot.challenge.guardrails && pilot.challenge.guardrails.length > 0 && (
                <div className="sm:col-span-2 border-t pt-2">
                  <strong className="block text-muted-foreground mb-1">Operational Guardrails</strong>
                  <ul className="list-disc pl-5 space-y-0.5 text-xs text-slate-700">
                    {pilot.challenge.guardrails.map((g: any) => (
                      <li key={g.id}>
                        {g.name}: {g.direction === 'AT_LEAST' ? '≥' : '≤'} {g.value} {g.unit}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <h2 className="text-lg font-semibold mb-3">Milestones & Evidence</h2>
            <MilestoneList 
              milestones={pilot.milestones} 
              isStartup={isStartup} 
              isGovReviewer={isGovReviewer} 
              isPaymentProcessor={isPaymentProcessor} 
              userId={user.id} 
            />
          </div>
        </div>

        <div className="space-y-6">
          {/* Feature 6: Field Feedback quick link */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h3 className="font-semibold text-orange-900 text-sm mb-1">Field Feedback</h3>
            <p className="text-xs text-orange-700 mb-3">Collect and view field user ratings for this pilot.</p>
            <Link
              href={`/pilots/${resolvedParams.id}/feedback`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-800 border border-orange-300 bg-white px-3 py-1.5 rounded-lg hover:bg-orange-100 transition-colors"
            >
              View Field Feedback &rarr;
            </Link>
          </div>
          {isValidator && pilot.status === 'PILOT_ACTIVE' && allMilestonesApproved && (
            <IndependentValidationForm pilotId={pilot.id} />
          )}

          <div className="bg-card border rounded-lg p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Validation History</h2>
            {pilot.validationReviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">No validation reviews yet.</p>
            ) : (
              <div className="space-y-4">
                {pilot.validationReviews.map(rev => (
                  <div key={rev.id} className="text-sm border-l-2 pl-3 pb-2 border-muted">
                    <div className="font-semibold">{rev.verdict}</div>
                    <div className="text-xs text-muted-foreground">By {rev.validator.name} at {new Date(rev.reviewedAt).toLocaleString()}</div>
                    <div className="mt-1">{rev.notes}</div>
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
