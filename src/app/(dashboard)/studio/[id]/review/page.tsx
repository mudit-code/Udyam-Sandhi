import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { publishChallengeAction } from "@/app/actions/challenge";

export default async function ChallengeReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'GOVERNMENT_APPROVER')) {
    redirect("/studio");
  }

  const { id } = await params;

  const challenge = await prisma.challenge.findUnique({
    where: { id },
    include: {
      evaluationCriteria: true,
      milestoneTemplates: true,
      owner: true,
      department: true
    }
  });

  if (!challenge || challenge.departmentId !== user.departmentId) {
    redirect("/studio");
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Review Challenge Brief</h1>
          <p className="text-muted-foreground mt-2">
            Review the drafted innovation challenge before publishing to the registry.
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800`}>
          {challenge.status}
        </span>
      </div>

      <div className="space-y-8">
        <section className="bg-card p-6 rounded-xl border">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">1. Problem Definition</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="font-semibold text-muted-foreground">Title:</span><p>{challenge.title}</p></div>
            <div><span className="font-semibold text-muted-foreground">Domain:</span><p>{challenge.domain}</p></div>
            <div className="col-span-2"><span className="font-semibold text-muted-foreground">Problem Background:</span><p>{challenge.problemBackground}</p></div>
            <div className="col-span-2"><span className="font-semibold text-muted-foreground">Current Process:</span><p>{challenge.currentProcess}</p></div>
            <div className="col-span-2"><span className="font-semibold text-muted-foreground">Affected Stakeholders:</span><p>{challenge.affectedStakeholders}</p></div>
          </div>
        </section>

        <section className="bg-card p-6 rounded-xl border">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">2. Baseline & Outcome</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="font-semibold text-muted-foreground">Baseline Metric:</span><p>{challenge.baselineMetric}</p></div>
            <div><span className="font-semibold text-muted-foreground">Target Metric:</span><p>{challenge.targetMetric}</p></div>
            <div className="col-span-2"><span className="font-semibold text-muted-foreground">Desired Outcome:</span><p>{challenge.desiredOutcome}</p></div>
            <div><span className="font-semibold text-muted-foreground">Baseline Method:</span><p>{challenge.baselineMeasurementMethod}</p></div>
            <div><span className="font-semibold text-muted-foreground">Target Method:</span><p>{challenge.targetMeasurementMethod}</p></div>
          </div>
        </section>

        <section className="bg-card p-6 rounded-xl border">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">3. Constraints & Eligibility</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="font-semibold text-muted-foreground">Budget Ceiling:</span><p>INR {challenge.budgetCeiling}</p></div>
            <div><span className="font-semibold text-muted-foreground">Data Sensitivity:</span><p>{challenge.dataSensitivity}</p></div>
            <div><span className="font-semibold text-muted-foreground">Startup Type:</span><p>{challenge.startupType}</p></div>
            <div><span className="font-semibold text-muted-foreground">DPIIT Requirement:</span><p>{challenge.dpiitRequirement}</p></div>
          </div>
          
          {challenge.exemptionSuggested && (
            <div className="bg-blue-50 p-4 rounded-md border border-blue-100 text-sm mt-4">
              <h4 className="font-semibold text-blue-900">Rule 1: Exemption Action Required</h4>
              <p className="text-blue-800 mt-1">
                The Challenge Owner targeted recognized startups. GFR Rule 173(i) exemption (relaxing turnover/experience) is suggested. By publishing, you confirm this exemption.
              </p>
            </div>
          )}
        </section>

        <section className="bg-card p-6 rounded-xl border">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">4. Evaluation Criteria</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left"><th className="pb-2">Criterion</th><th className="pb-2">Description</th><th className="pb-2 text-right">Weight</th></tr>
            </thead>
            <tbody>
              {challenge.evaluationCriteria.map(c => (
                <tr key={c.id} className="border-b last:border-0">
                  <td className="py-2 font-medium">{c.name}</td>
                  <td className="py-2 text-muted-foreground">{c.description}</td>
                  <td className="py-2 text-right">{c.weight}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2} className="py-2 text-right font-bold">Total:</td>
                <td className="py-2 text-right font-bold">100%</td>
              </tr>
            </tfoot>
          </table>
        </section>

        <section className="bg-card p-6 rounded-xl border">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">5. Pilot Milestones</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left"><th className="pb-2">Seq</th><th className="pb-2">Description</th><th className="pb-2">Evidence</th><th className="pb-2 text-right">Payment</th></tr>
            </thead>
            <tbody>
              {challenge.milestoneTemplates.map(m => (
                <tr key={m.id} className="border-b last:border-0">
                  <td className="py-2 font-medium">{m.sequence}</td>
                  <td className="py-2">{m.description}</td>
                  <td className="py-2 text-muted-foreground">{m.expectedEvidence}</td>
                  <td className="py-2 text-right">{m.paymentPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      {challenge.status === 'UNDER_REVIEW' && (
        <form action={publishChallengeAction.bind(null, challenge.id)} className="mt-8 flex justify-end">
          <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700">
            Confirm & Publish Challenge
          </button>
        </form>
      )}
    </div>
  );
}
