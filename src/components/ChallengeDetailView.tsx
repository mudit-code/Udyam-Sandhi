import React from 'react';

export function ChallengeDetailView({ challenge }: { challenge: any }) {
  return (
    <div className="space-y-8">
      <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 border-b pb-2 text-slate-800">1. Problem Definition</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="font-semibold text-slate-500">Title:</span><p className="font-medium mt-1">{challenge.title}</p></div>
          <div><span className="font-semibold text-slate-500">Domain:</span><p className="font-medium mt-1">{challenge.domain}</p></div>
          <div className="col-span-2"><span className="font-semibold text-slate-500">Problem Background:</span><p className="mt-1">{challenge.problemBackground}</p></div>
          <div className="col-span-2"><span className="font-semibold text-slate-500">Current Process:</span><p className="mt-1">{challenge.currentProcess}</p></div>
          <div className="col-span-2"><span className="font-semibold text-slate-500">Affected Stakeholders:</span><p className="mt-1">{challenge.affectedStakeholders}</p></div>
        </div>
      </section>

      <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 border-b pb-2 text-slate-800">2. Baseline & Outcome</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="font-semibold text-slate-500">Baseline Metric:</span><p className="mt-1">{challenge.baselineMetric}</p></div>
          <div><span className="font-semibold text-slate-500">Target Metric:</span><p className="mt-1">{challenge.targetMetric}</p></div>
          <div className="col-span-2"><span className="font-semibold text-slate-500">Desired Outcome:</span><p className="mt-1">{challenge.desiredOutcome}</p></div>
          <div><span className="font-semibold text-slate-500">Baseline Method:</span><p className="mt-1">{challenge.baselineMeasurementMethod}</p></div>
          <div><span className="font-semibold text-slate-500">Target Method:</span><p className="mt-1">{challenge.targetMeasurementMethod}</p></div>
        </div>
      </section>

      <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 border-b pb-2 text-slate-800">3. Constraints & Eligibility</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="font-semibold text-slate-500">Budget Ceiling:</span><p className="mt-1">INR {challenge.budgetCeiling}</p></div>
          <div><span className="font-semibold text-slate-500">Data Sensitivity:</span><p className="mt-1">{challenge.dataSensitivity}</p></div>
          <div><span className="font-semibold text-slate-500">Startup Type:</span><p className="mt-1">{challenge.startupType}</p></div>
          <div><span className="font-semibold text-slate-500">DPIIT Requirement:</span><p className="mt-1">{challenge.dpiitRequirement}</p></div>
        </div>
      </section>

      <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 border-b pb-2 text-slate-800">4. Evaluation Criteria</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left"><th className="pb-2">Criterion</th><th className="pb-2">Description</th><th className="pb-2 text-right">Weight</th></tr>
          </thead>
          <tbody>
            {challenge.evaluationCriteria.map((c: any) => (
              <tr key={c.id} className="border-b last:border-0 border-slate-100">
                <td className="py-3 font-medium">{c.name}</td>
                <td className="py-3 text-slate-600">{c.description}</td>
                <td className="py-3 text-right font-semibold">{c.weight}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 border-b pb-2 text-slate-800">5. Pilot Milestones</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left"><th className="pb-2">Seq</th><th className="pb-2">Description</th><th className="pb-2">Evidence</th><th className="pb-2 text-right">Payment</th></tr>
          </thead>
          <tbody>
            {challenge.milestoneTemplates.map((m: any) => (
              <tr key={m.id} className="border-b last:border-0 border-slate-100">
                <td className="py-3 font-medium">{m.sequence}</td>
                <td className="py-3">{m.description}</td>
                <td className="py-3 text-slate-600">{m.expectedEvidence}</td>
                <td className="py-3 text-right font-semibold">{m.paymentPct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
