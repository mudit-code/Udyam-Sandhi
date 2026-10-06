/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { createChallengeAction } from "@/app/actions/challenge";
import { useRouter, useSearchParams } from "next/navigation";

export function ChallengeWizard({ userId, departmentId }: { userId: string; departmentId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const taskId = searchParams.get("task");
  const taskTitle = searchParams.get("title") || "";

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

  useEffect(() => {
    if (taskId && taskId !== "1" && taskId !== "2") {
      setFormData({
        title: taskTitle || "Smart City Optimization Challenge",
        domain: "Urban Infrastructure",
        problemBackground: "Currently, municipal operations rely on static scheduling and manual monitoring, leading to inefficient resource allocation, delayed responses to citizen complaints, and high operational costs in high-traffic areas.",
        affectedStakeholders: "Municipal Corporation, Field Workers, City Residents",
        currentProcess: "Teams follow fixed daily routes and schedules regardless of real-time demand. Supervisors manually log status updates from citizens.",
        currentState: "Fixed scheduling with 45% of trips resulting in redundant or unnecessary field visits.",
        baselineMetric: "Average operational cost per successful intervention",
        baselineMeasurementMethod: "Monthly expenditure logs divided by completed work orders",
        baselineEvidence: "Department Annual Operations Report 2025",
        desiredOutcome: "A dynamic monitoring and routing system that prioritizes real-time demand.",
        successCriterion: "Reduce operational costs by at least 20% while maintaining zero SLA breaches.",
        targetMetric: "20% reduction in average cost per intervention",
        targetMeasurementMethod: "Automated tracking and API integration with billing",
        budgetCeiling: "2500000",
        dataSensitivity: "RESTRICTED",
        deploymentEnvironment: "AWS Cloud (MeitY Empaneled)",
        existingIntegrations: "City GIS Database, legacy field worker mobile app",
        technicalConstraints: "Must integrate securely with existing legacy databases via REST API.",
        operationalConstraints: "System must be usable by field supervisors in low-bandwidth areas.",
        startupType: "Recognized Startup",
        dpiitRequirement: "Required",
        experienceRequirement: "At least 1 prior deployment in municipal or government logistics.",
        turnoverRequirement: "Minimum 50 Lakhs INR",
        sectorEligibility: "Logistics, Smart Cities, IoT",
        otherMandatoryCriteria: "Must have ISO 27001 certification for data security.",
        pilotScope: "Deployment of monitoring dashboard in Zone A and routing app for 10 field teams.",
        pilotDuration: "3 Months",
        pilotSuccessCriteria: "Demonstrated 15% cost saving in Zone A.",
        pilotExitConditions: "Failure to integrate with existing GIS within first 30 days."
      });

      setCriteria([
        { name: "Technical Feasibility", description: "Viability of the proposed architecture and API integration.", weight: 30 },
        { name: "Cost Effectiveness", description: "Overall cost of deployment and SaaS subscription.", weight: 40 },
        { name: "Past Experience", description: "Demonstrated success in similar municipal projects.", weight: 30 }
      ]);

      setMilestones([
        { sequence: 1, description: "System Architecture & API Integration", expectedEvidence: "Successful API handshake and approved design document", paymentPct: 30 },
        { sequence: 2, description: "Deployment & Training", expectedEvidence: "Installation completion and training log for 10 supervisors", paymentPct: 40 },
        { sequence: 3, description: "Pilot Completion & Final Report", expectedEvidence: "Data report demonstrating operational savings", paymentPct: 30 }
      ]);
    }
  }, [taskId, taskTitle]);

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

  const inputClasses = "w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm bg-white";
  const labelClasses = "block text-sm font-bold text-slate-700 mb-1.5";

  return (
    <div className="bg-[#F6F5F2] p-6 sm:p-10 rounded-3xl shadow-sm border border-slate-200 space-y-8 animate-in fade-in duration-300">
      <div className="flex gap-2 sm:gap-3 text-sm text-slate-500 border-b border-slate-200 pb-4 mb-6 overflow-x-auto no-scrollbar">
        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
          <button 
            key={s} 
            type="button"
            onClick={() => setStep(s)} 
            className={`px-4 py-2 rounded-xl shrink-0 transition-colors font-bold text-sm cursor-pointer ${
              step === s 
                ? "bg-[#10334A] text-white shadow-sm" 
                : step > s 
                  ? "bg-blue-50 text-blue-700 hover:bg-blue-100" 
                  : "bg-slate-50 text-slate-500 hover:bg-slate-100"
            }`}
          >
            Step {s}
          </button>
        ))}
      </div>

      {error && <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl font-medium text-sm">{error}</div>}

      {step === 1 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#10334A]">1. Problem Definition</h2>
          <div><label className={labelClasses}>Title *</label><input name="title" value={formData.title} onChange={handleInput} required className={inputClasses} /></div>
          <div><label className={labelClasses}>Domain *</label><input name="domain" value={formData.domain} onChange={handleInput} required className={inputClasses} /></div>
          <div><label className={labelClasses}>Problem Background *</label><textarea name="problemBackground" value={formData.problemBackground} onChange={handleInput} required className={`${inputClasses} h-32 resize-y`} /></div>
          <div><label className={labelClasses}>Affected Stakeholders</label><input name="affectedStakeholders" value={formData.affectedStakeholders} onChange={handleInput} className={inputClasses} /></div>
          <div><label className={labelClasses}>Current Process</label><textarea name="currentProcess" value={formData.currentProcess} onChange={handleInput} className={`${inputClasses} h-24 resize-y`} /></div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#10334A]">2. Baseline</h2>
          <div><label className={labelClasses}>Current State</label><input name="currentState" value={formData.currentState} onChange={handleInput} className={inputClasses} /></div>
          <div><label className={labelClasses}>Baseline Metric *</label><input name="baselineMetric" value={formData.baselineMetric} onChange={handleInput} required className={inputClasses} /></div>
          <div><label className={labelClasses}>Measurement Method</label><input name="baselineMeasurementMethod" value={formData.baselineMeasurementMethod} onChange={handleInput} className={inputClasses} /></div>
          <div><label className={labelClasses}>Baseline Evidence/Source</label><input name="baselineEvidence" value={formData.baselineEvidence} onChange={handleInput} className={inputClasses} /></div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#10334A]">3. Desired Outcome</h2>
          <div><label className={labelClasses}>Desired Outcome</label><textarea name="desiredOutcome" value={formData.desiredOutcome} onChange={handleInput} className={`${inputClasses} h-24 resize-y`} /></div>
          <div><label className={labelClasses}>Target Metric *</label><input name="targetMetric" value={formData.targetMetric} onChange={handleInput} required className={inputClasses} /></div>
          <div><label className={labelClasses}>Success Criterion</label><input name="successCriterion" value={formData.successCriterion} onChange={handleInput} className={inputClasses} /></div>
          <div><label className={labelClasses}>Measurement Method</label><input name="targetMeasurementMethod" value={formData.targetMeasurementMethod} onChange={handleInput} className={inputClasses} /></div>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#10334A]">4. Constraints</h2>
          <div><label className={labelClasses}>Budget Ceiling (INR)</label><input type="number" name="budgetCeiling" value={formData.budgetCeiling} onChange={handleInput} className={inputClasses} /></div>
          <div>
            <label className={labelClasses}>Data Sensitivity *</label>
            <select name="dataSensitivity" value={formData.dataSensitivity} onChange={handleInput} className={inputClasses}>
              <option value="PUBLIC">Public</option><option value="RESTRICTED">Restricted</option><option value="CONFIDENTIAL">Confidential</option>
            </select>
          </div>
          <div><label className={labelClasses}>Deployment Environment</label><input name="deploymentEnvironment" value={formData.deploymentEnvironment} onChange={handleInput} className={inputClasses} /></div>
          <div><label className={labelClasses}>Existing Integrations</label><input name="existingIntegrations" value={formData.existingIntegrations} onChange={handleInput} className={inputClasses} /></div>
          <div><label className={labelClasses}>Technical Constraints</label><textarea name="technicalConstraints" value={formData.technicalConstraints} onChange={handleInput} className={`${inputClasses} h-24 resize-y`} /></div>
          <div><label className={labelClasses}>Operational Constraints</label><textarea name="operationalConstraints" value={formData.operationalConstraints} onChange={handleInput} className={`${inputClasses} h-24 resize-y`} /></div>
        </section>
      )}

      {step === 5 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#10334A]">5. Eligibility</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>Startup Type</label>
              <select name="startupType" value={formData.startupType} onChange={handleInput} className={inputClasses}>
                <option value="Any">Any</option><option value="Recognized Startup">Recognized Startup</option>
              </select>
            </div>
            <div>
              <label className={labelClasses}>DPIIT Requirement</label>
              <select name="dpiitRequirement" value={formData.dpiitRequirement} onChange={handleInput} className={inputClasses}>
                <option value="Not Required">Not Required</option><option value="Required">Required</option>
              </select>
            </div>
          </div>
          <div><label className={labelClasses}>Experience Requirement</label><input name="experienceRequirement" value={formData.experienceRequirement} onChange={handleInput} className={inputClasses} /></div>
          <div><label className={labelClasses}>Turnover Requirement</label><input name="turnoverRequirement" value={formData.turnoverRequirement} onChange={handleInput} className={inputClasses} /></div>
        </section>
      )}

      {step === 6 && (
        <section className="space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-extrabold text-[#10334A]">6. Evaluation Criteria</h2>
            <button type="button" onClick={() => setCriteria(prev => [...prev, { name: "", description: "", weight: 0 }])} className="text-sm bg-orange-50 text-orange-600 font-bold px-4 py-2 rounded-xl hover:bg-orange-100 transition-colors cursor-pointer border border-orange-200">
              + Add Criterion
            </button>
          </div>
          <div className="space-y-4">
            {criteria.map((c, i) => (
              <div key={i} className="p-5 border border-slate-200 rounded-2xl bg-slate-50 grid gap-3">
                <input placeholder="Criterion Name" required value={c.name} onChange={e => { const newC = [...criteria]; newC[i] = { ...newC[i], name: e.target.value }; setCriteria(newC); }} className={inputClasses} />
                <textarea placeholder="Description" value={c.description} onChange={e => { const newC = [...criteria]; newC[i] = { ...newC[i], description: e.target.value }; setCriteria(newC); }} className={`${inputClasses} h-20 resize-y`} />
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-2">
                  <div className="flex items-center gap-3">
                    <label className={labelClasses + " !mb-0"}>Weight (%)</label>
                    <input type="number" required value={c.weight} onChange={e => { const newC = [...criteria]; newC[i] = { ...newC[i], weight: Number(e.target.value) }; setCriteria(newC); }} className="px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm bg-white w-28" />
                  </div>
                  <button type="button" onClick={() => setCriteria(criteria.filter((_, idx) => idx !== i))} className="sm:ml-auto text-red-600 font-bold text-sm px-4 py-2 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-200">
                    Remove Criterion
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="text-right text-sm font-bold text-[#10334A] bg-blue-50 p-4 rounded-xl border border-blue-100 inline-block float-right">
            Total Weight: <span className="text-blue-700 text-lg">{criteria.reduce((s, c) => s + Number(c.weight), 0)}%</span> (Must be 100%)
          </div>
          <div className="clear-both"></div>
        </section>
      )}

      {step === 7 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#10334A]">7. Pilot Design</h2>
          <div><label className={labelClasses}>Pilot Scope</label><textarea name="pilotScope" value={formData.pilotScope} onChange={handleInput} className={`${inputClasses} h-24 resize-y`} /></div>
          <div><label className={labelClasses}>Expected Duration</label><input name="pilotDuration" value={formData.pilotDuration} onChange={handleInput} className={inputClasses} /></div>
          
          <div className="mt-10 border-t border-slate-200 pt-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-extrabold text-[#10334A] text-xl">Milestones</h3>
              <button type="button" onClick={() => setMilestones(prev => [...prev, { sequence: prev.length + 1, description: "", expectedEvidence: "", paymentPct: 0 }])} className="text-sm bg-orange-50 text-orange-600 font-bold px-4 py-2 rounded-xl hover:bg-orange-100 transition-colors cursor-pointer border border-orange-200">
                + Add Milestone
              </button>
            </div>
            <div className="space-y-4">
              {milestones.map((m, i) => (
                <div key={i} className="p-5 border border-slate-200 rounded-2xl bg-slate-50 grid gap-3">
                  <div className="font-bold text-[#10334A] text-base mb-1">Milestone {m.sequence}</div>
                  <textarea placeholder="Description" required value={m.description} onChange={e => { const newM = [...milestones]; newM[i] = { ...newM[i], description: e.target.value }; setMilestones(newM); }} className={`${inputClasses} h-20 resize-y`} />
                  <input placeholder="Expected Evidence" value={m.expectedEvidence} onChange={e => { const newM = [...milestones]; newM[i] = { ...newM[i], expectedEvidence: e.target.value }; setMilestones(newM); }} className={inputClasses} />
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-2">
                    <div className="flex items-center gap-3">
                      <label className={labelClasses + " !mb-0"}>Payment (%)</label>
                      <input type="number" required value={m.paymentPct} onChange={e => { const newM = [...milestones]; newM[i] = { ...newM[i], paymentPct: Number(e.target.value) }; setMilestones(newM); }} className="px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm bg-white w-28" />
                    </div>
                    <button type="button" onClick={() => setMilestones(milestones.filter((_, idx) => idx !== i))} className="sm:ml-auto text-red-600 font-bold text-sm px-4 py-2 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-200">
                      Remove Milestone
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-right text-sm font-bold text-[#10334A] bg-blue-50 p-4 rounded-xl border border-blue-100 inline-block float-right">
              Total Pct: <span className="text-blue-700 text-lg">{milestones.reduce((s, m) => s + Number(m.paymentPct), 0)}%</span> (Must be 100%)
            </div>
            <div className="clear-both"></div>
          </div>
        </section>
      )}

      {step === 8 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#10334A]">8. Review & Publish</h2>
          <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl text-sm space-y-4 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><strong className="text-slate-500 block mb-1">Title</strong><span className="font-bold text-[#10334A] text-base">{formData.title || "Not provided"}</span></div>
              <div><strong className="text-slate-500 block mb-1">Domain</strong><span className="font-bold text-[#10334A] text-base">{formData.domain || "Not provided"}</span></div>
              <div><strong className="text-slate-500 block mb-1">Baseline Metric</strong><span className="font-bold text-[#10334A] text-base">{formData.baselineMetric || "Not provided"}</span></div>
              <div><strong className="text-slate-500 block mb-1">Target Metric</strong><span className="font-bold text-[#10334A] text-base">{formData.targetMetric || "Not provided"}</span></div>
              <div><strong className="text-slate-500 block mb-1">Criteria Total</strong><span className="font-bold text-[#10334A] text-base">{criteria.reduce((s, c) => s + Number(c.weight), 0)}%</span></div>
              <div><strong className="text-slate-500 block mb-1">Milestones Total</strong><span className="font-bold text-[#10334A] text-base">{milestones.reduce((s, m) => s + Number(m.paymentPct), 0)}%</span></div>
            </div>
            <div className="pt-4 border-t border-slate-200 mt-4">
              <p className="text-blue-700 bg-blue-50 p-4 rounded-xl border border-blue-100 font-medium">
                As the Challenge Owner, you can submit this for review. A Government Approver must publish it.
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="pt-8 border-t border-slate-200 flex justify-between items-center">
        <button 
          type="button" 
          onClick={prevStep} 
          disabled={step === 1} 
          className="px-6 py-2.5 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-sm cursor-pointer"
        >
          Back
        </button>
        {step < 8 ? (
          <button 
            type="button" 
            onClick={nextStep} 
            className="px-6 py-2.5 bg-[#10334A] hover:bg-[#1a4a6b] text-white font-bold rounded-xl transition-colors shadow-sm text-sm cursor-pointer"
          >
            Next Step
          </button>
        ) : (
          <div className="flex gap-3">
            <button 
              type="button" 
              disabled={isSubmitting} 
              onClick={() => submitAction("DRAFT")} 
              className="px-6 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50 text-sm shadow-sm cursor-pointer"
            >
              Save Draft
            </button>
            <button 
              type="button" 
              disabled={isSubmitting} 
              onClick={() => submitAction("SUBMIT")} 
              className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition-colors shadow-sm text-sm cursor-pointer"
            >
              Submit for Review
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
