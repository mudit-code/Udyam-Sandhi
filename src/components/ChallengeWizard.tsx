/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { createChallengeAction } from "@/app/actions/challenge";
import { useRouter } from "next/navigation";

export function ChallengeWizard({ userId, departmentId }: { userId: string; departmentId: string }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<any>({
    title: "", domain: "", problemBackground: "", affectedStakeholders: "", currentProcess: "",
    currentState: "", baselineMetric: "", baselineMeasurementMethod: "", baselineEvidence: "",
    desiredOutcome: "", successCriterion: "", targetMetric: "", targetMeasurementMethod: "",
    budgetCeiling: "", dataSensitivity: "PUBLIC", deploymentEnvironment: "", existingIntegrations: "",
    technicalConstraints: "", operationalConstraints: "",
    startupType: "Any", dpiitRequirement: "Not Required", experienceRequirement: "", turnoverRequirement: "",
    sectorEligibility: "", otherMandatoryCriteria: "",
    pilotScope: "", pilotDuration: "", pilotSuccessCriteria: "", pilotExitConditions: ""
  });

  const [criteria, setCriteria] = useState([{ name: "", description: "", weight: 100 }]);
  const [milestones, setMilestones] = useState([{ sequence: 1, description: "", expectedEvidence: "", paymentPct: 100 }]);

  const handleInput = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const nextStep = () => {
    if (step === 6) {
      const totalWeight = criteria.reduce((sum, c) => sum + Number(c.weight), 0);
      if (totalWeight !== 100) {
        setError(`Weights must total exactly 100. Current total: ${totalWeight}`);
        return;
      }
    }
    if (step === 7) {
      const totalPct = milestones.reduce((sum, m) => sum + Number(m.paymentPct), 0);
      if (totalPct !== 100) {
        setError(`Milestone payment percentages must total exactly 100. Current total: ${totalPct}`);
        return;
      }
    }
    setError(null);
    setStep((s) => Math.min(8, s + 1));
  };
  const prevStep = () => setStep((s) => Math.max(1, s - 1));

  const submitAction = async (actionType: "DRAFT" | "SUBMIT") => {
    setIsSubmitting(true);
    try {
      await createChallengeAction({
        ...formData,
        criteria,
        milestones,
        actionType
      });
      router.push("/studio");
    } catch (e: any) {
      setError(e.message || "Failed to submit challenge");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="bg-card p-4 sm:p-8 rounded-xl shadow-sm border space-y-6 sm:space-y-8">
      <div className="flex gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground border-b pb-3 mb-4 overflow-x-auto no-scrollbar">
        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
          <span key={s} className={`px-2 py-1 rounded shrink-0 ${step === s ? "bg-primary text-primary-foreground font-bold" : step > s ? "text-primary font-medium" : ""}`}>
            Step {s}
          </span>
        ))}
      </div>

      {error && <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-md">{error}</div>}

      {step === 1 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">1. Problem Definition</h2>
          <div><label className="block text-sm font-medium">Title *</label><input name="title" value={formData.title} onChange={handleInput} required className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Domain *</label><input name="domain" value={formData.domain} onChange={handleInput} required className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Problem Background *</label><textarea name="problemBackground" value={formData.problemBackground} onChange={handleInput} required className="w-full border rounded p-2 h-24" /></div>
          <div><label className="block text-sm font-medium">Affected Stakeholders</label><input name="affectedStakeholders" value={formData.affectedStakeholders} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Current Process</label><textarea name="currentProcess" value={formData.currentProcess} onChange={handleInput} className="w-full border rounded p-2" /></div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">2. Baseline</h2>
          <div><label className="block text-sm font-medium">Current State</label><input name="currentState" value={formData.currentState} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Baseline Metric *</label><input name="baselineMetric" value={formData.baselineMetric} onChange={handleInput} required className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Measurement Method</label><input name="baselineMeasurementMethod" value={formData.baselineMeasurementMethod} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Baseline Evidence/Source</label><input name="baselineEvidence" value={formData.baselineEvidence} onChange={handleInput} className="w-full border rounded p-2" /></div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">3. Desired Outcome</h2>
          <div><label className="block text-sm font-medium">Desired Outcome</label><textarea name="desiredOutcome" value={formData.desiredOutcome} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Target Metric *</label><input name="targetMetric" value={formData.targetMetric} onChange={handleInput} required className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Success Criterion</label><input name="successCriterion" value={formData.successCriterion} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Measurement Method</label><input name="targetMeasurementMethod" value={formData.targetMeasurementMethod} onChange={handleInput} className="w-full border rounded p-2" /></div>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">4. Constraints</h2>
          <div><label className="block text-sm font-medium">Budget Ceiling (INR)</label><input type="number" name="budgetCeiling" value={formData.budgetCeiling} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div>
            <label className="block text-sm font-medium">Data Sensitivity *</label>
            <select name="dataSensitivity" value={formData.dataSensitivity} onChange={handleInput} className="w-full border rounded p-2">
              <option value="PUBLIC">Public</option><option value="RESTRICTED">Restricted</option><option value="CONFIDENTIAL">Confidential</option>
            </select>
          </div>
          <div><label className="block text-sm font-medium">Deployment Environment</label><input name="deploymentEnvironment" value={formData.deploymentEnvironment} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Existing Integrations</label><input name="existingIntegrations" value={formData.existingIntegrations} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Technical Constraints</label><textarea name="technicalConstraints" value={formData.technicalConstraints} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Operational Constraints</label><textarea name="operationalConstraints" value={formData.operationalConstraints} onChange={handleInput} className="w-full border rounded p-2" /></div>
        </section>
      )}

      {step === 5 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">5. Eligibility</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Startup Type</label>
              <select name="startupType" value={formData.startupType} onChange={handleInput} className="w-full border rounded p-2">
                <option value="Any">Any</option><option value="Recognized Startup">Recognized Startup</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">DPIIT Requirement</label>
              <select name="dpiitRequirement" value={formData.dpiitRequirement} onChange={handleInput} className="w-full border rounded p-2">
                <option value="Not Required">Not Required</option><option value="Required">Required</option>
              </select>
            </div>
          </div>
          <div><label className="block text-sm font-medium">Experience Requirement</label><input name="experienceRequirement" value={formData.experienceRequirement} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Turnover Requirement</label><input name="turnoverRequirement" value={formData.turnoverRequirement} onChange={handleInput} className="w-full border rounded p-2" /></div>
        </section>
      )}

      {step === 6 && (
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">6. Evaluation Criteria</h2>
            <button type="button" onClick={() => setCriteria([...criteria, { name: "", description: "", weight: 0 }])} className="text-sm bg-gray-200 px-3 py-1 rounded">Add Criterion</button>
          </div>
          {criteria.map((c, i) => (
            <div key={i} className="p-4 border rounded bg-gray-50 grid gap-2">
              <input placeholder="Criterion Name" required value={c.name} onChange={e => { const newC = [...criteria]; newC[i].name = e.target.value; setCriteria(newC); }} className="w-full border rounded p-2" />
              <textarea placeholder="Description" value={c.description} onChange={e => { const newC = [...criteria]; newC[i].description = e.target.value; setCriteria(newC); }} className="w-full border rounded p-2 h-16" />
              <div className="flex items-center gap-2">
                <label className="text-sm">Weight (%)</label>
                <input type="number" required value={c.weight} onChange={e => { const newC = [...criteria]; newC[i].weight = Number(e.target.value); setCriteria(newC); }} className="border rounded p-2 w-24" />
                <button type="button" onClick={() => setCriteria(criteria.filter((_, idx) => idx !== i))} className="ml-auto text-red-500 text-sm">Remove</button>
              </div>
            </div>
          ))}
          <div className="text-right text-sm font-semibold">Total Weight: {criteria.reduce((s, c) => s + Number(c.weight), 0)}% (Must be 100%)</div>
        </section>
      )}

      {step === 7 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">7. Pilot Design</h2>
          <div><label className="block text-sm font-medium">Pilot Scope</label><textarea name="pilotScope" value={formData.pilotScope} onChange={handleInput} className="w-full border rounded p-2" /></div>
          <div><label className="block text-sm font-medium">Expected Duration</label><input name="pilotDuration" value={formData.pilotDuration} onChange={handleInput} className="w-full border rounded p-2" /></div>
          
          <div className="mt-8 border-t pt-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">Milestones</h3>
              <button type="button" onClick={() => setMilestones([...milestones, { sequence: milestones.length + 1, description: "", expectedEvidence: "", paymentPct: 0 }])} className="text-sm bg-gray-200 px-3 py-1 rounded">Add Milestone</button>
            </div>
            {milestones.map((m, i) => (
              <div key={i} className="p-4 border rounded bg-gray-50 grid gap-2 mb-2">
                <div className="font-semibold">Milestone {m.sequence}</div>
                <textarea placeholder="Description" required value={m.description} onChange={e => { const newM = [...milestones]; newM[i].description = e.target.value; setMilestones(newM); }} className="w-full border rounded p-2" />
                <input placeholder="Expected Evidence" value={m.expectedEvidence} onChange={e => { const newM = [...milestones]; newM[i].expectedEvidence = e.target.value; setMilestones(newM); }} className="w-full border rounded p-2" />
                <div className="flex items-center gap-2">
                  <label className="text-sm">Payment Pct (%)</label>
                  <input type="number" required value={m.paymentPct} onChange={e => { const newM = [...milestones]; newM[i].paymentPct = Number(e.target.value); setMilestones(newM); }} className="border rounded p-2 w-24" />
                  <button type="button" onClick={() => setMilestones(milestones.filter((_, idx) => idx !== i))} className="ml-auto text-red-500 text-sm">Remove</button>
                </div>
              </div>
            ))}
            <div className="text-right text-sm font-semibold">Total Pct: {milestones.reduce((s, m) => s + Number(m.paymentPct), 0)}% (Must be 100%)</div>
          </div>
        </section>
      )}

      {step === 8 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">8. Review & Publish</h2>
          <div className="bg-gray-50 p-4 rounded text-sm space-y-4">
            <div><strong>Title:</strong> {formData.title}</div>
            <div><strong>Baseline Metric:</strong> {formData.baselineMetric}</div>
            <div><strong>Target Metric:</strong> {formData.targetMetric}</div>
            <div><strong>Criteria Total:</strong> {criteria.reduce((s, c) => s + Number(c.weight), 0)}%</div>
            <div><strong>Milestones Total:</strong> {milestones.reduce((s, m) => s + Number(m.paymentPct), 0)}%</div>
            <p className="text-muted-foreground italic mt-4">As the Challenge Owner, you can submit this for review. A Government Approver must publish it.</p>
          </div>
        </section>
      )}

      <div className="pt-4 border-t flex justify-between">
        <button type="button" onClick={prevStep} disabled={step === 1} className="px-4 py-2 border rounded disabled:opacity-50">Back</button>
        {step < 8 ? (
          <button type="button" onClick={nextStep} className="px-4 py-2 bg-primary text-primary-foreground rounded">Next Step</button>
        ) : (
          <div className="flex gap-4">
            <button type="button" disabled={isSubmitting} onClick={() => submitAction("DRAFT")} className="px-4 py-2 border rounded">Save Draft</button>
            <button type="button" disabled={isSubmitting} onClick={() => submitAction("SUBMIT")} className="px-4 py-2 bg-blue-600 text-white rounded">Submit for Review</button>
          </div>
        )}
      </div>
    </div>
  );
}
