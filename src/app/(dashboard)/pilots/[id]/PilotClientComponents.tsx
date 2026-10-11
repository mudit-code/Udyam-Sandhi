"use client";

import { useState } from "react";
import { submitMilestoneEvidence, approveMilestone, processPayment, submitValidation } from "@/app/actions/pilot";
import { useRouter } from "next/navigation";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getMilestoneEvidenceDemoVariant, getValidationDemoVariant } from "@/lib/demo/demoFill";

export function MilestoneList({ milestones, isStartup, isGovReviewer, isPaymentProcessor, userId }: any) {
  return (
    <div className="space-y-6">
      {milestones.map((m: any, idx: number) => (
        <MilestoneCard 
          key={m.id} 
          milestone={m} 
          index={idx + 1}
          isStartup={isStartup}
          isGovReviewer={isGovReviewer}
          isPaymentProcessor={isPaymentProcessor}
          userId={userId}
        />
      ))}
    </div>
  );
}

function MilestoneCard({ milestone, index, isStartup, isGovReviewer, isPaymentProcessor, userId }: any) {
  const [evidence, setEvidence] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmitEvidence = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitMilestoneEvidence(milestone.id, evidence);
    } catch(err:any) {
      alert(err.message);
    }
    setLoading(false);
  };

  const handleReview = async (approved: boolean) => {
    setLoading(true);
    try {
      await approveMilestone(milestone.id, approved);
    } catch(err:any) {
      alert(err.message);
    }
    setLoading(false);
  };

  const handleProcessPayment = async () => {
    setLoading(true);
    try {
      await processPayment(milestone.paymentRequest.id);
    } catch(err:any) {
      alert(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="border border-slate-200 rounded-2xl p-5 bg-white shadow-xs">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-bold text-slate-900 text-base">
            Milestone {index}: {milestone.name || milestone.description?.split(":")[0] || "Phase"}
          </h4>
          {milestone.deliverable && (
            <p className="text-sm text-slate-600 mt-1">
              <span className="font-semibold text-slate-700">Deliverable:</span> {milestone.deliverable}
            </p>
          )}
          {milestone.acceptanceTest && (
            <div className="mt-2 text-xs bg-amber-50 text-amber-900 border border-amber-200 p-2.5 rounded-xl">
              <span className="font-bold">Acceptance Test:</span> {milestone.acceptanceTest}
            </div>
          )}
          <div className="text-xs text-slate-500 font-medium mt-2 flex items-center gap-3">
            <span>Payment: <strong className="text-emerald-700">{milestone.paymentPercent || milestone.paymentPct}%</strong></span>
            {milestone.dueDayOffset && <span>Due: <strong>Day {milestone.dueDayOffset}</strong></span>}
          </div>
        </div>
        <span className={`px-2.5 py-1 text-xs rounded-full font-bold border ${
          milestone.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
          milestone.status === 'SUBMITTED' ? 'bg-amber-50 text-amber-800 border-amber-200' :
          milestone.status === 'CURE_PERIOD' ? 'bg-amber-100 text-amber-900 border-amber-300' :
          milestone.status === 'CURE_SUBMITTED' ? 'bg-blue-50 text-blue-800 border-blue-200' :
          'bg-slate-100 text-slate-700 border-slate-200'
        }`}>
          {milestone.status}
        </span>
      </div>

      {milestone.status === 'PENDING' && isStartup && (
        <form onSubmit={handleSubmitEvidence} className="mt-4 border-t pt-4">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium">Submit Evidence</label>
            <DemoFillButton
              onFill={(variantIndex) => {
                const variant = getMilestoneEvidenceDemoVariant(variantIndex);
                setEvidence(`${variant.evidenceText}\n\nKey Metrics Achieved: ${variant.metricsAchieved}`);
              }}
            />
          </div>
          <textarea 
            required
            className="w-full border rounded p-2 text-sm h-20 mb-3"
            placeholder="Describe the achieved outcome and link to supporting documents/metrics..."
            value={evidence}
            onChange={e => setEvidence(e.target.value)}
          />
          <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50 cursor-pointer">
            Submit Evidence
          </button>
        </form>
      )}

      {milestone.status !== 'PENDING' && (
        <div className="mt-4 bg-muted/50 p-4 rounded text-sm">
          <strong className="block mb-1">Submitted Evidence</strong>
          <p className="whitespace-pre-wrap">{milestone.evidenceText}</p>
          <div className="mt-2 text-xs text-muted-foreground">Submitted by {milestone.submittedBy?.name}</div>
        </div>
      )}

      {milestone.status === 'SUBMITTED' && isGovReviewer && (
        <div className="mt-4 flex space-x-3">
          <button onClick={() => handleReview(true)} disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 disabled:opacity-50 cursor-pointer">
            Approve & Verify Integrity
          </button>
          <button onClick={() => handleReview(false)} disabled={loading} className="border border-red-600 text-red-600 px-4 py-2 rounded text-sm hover:bg-red-50 disabled:opacity-50 cursor-pointer">
            Reject
          </button>
        </div>
      )}

      {milestone.status === 'APPROVED' && milestone.integritySeal && (
        <div className="mt-4 bg-green-50 border border-green-200 p-3 rounded text-xs text-green-800 font-mono break-all">
          <strong>Integrity Seal:</strong> {milestone.integritySeal}
        </div>
      )}

      {milestone.paymentRequest && (
        <div className="mt-4 border-t pt-4">
          <h5 className="font-semibold text-sm mb-2">Payment Status: <span className="text-blue-700">{milestone.paymentRequest.status}</span></h5>
          {milestone.paymentRequest.status === 'REQUESTED' && isPaymentProcessor && (
            milestone.approvedById === userId ? (
              <p className="text-xs text-red-600 font-medium">Segregation of Duties: You approved this milestone, so you cannot process the payment.</p>
            ) : (
              <button onClick={handleProcessPayment} disabled={loading} className="bg-gray-800 text-white px-4 py-2 rounded text-sm hover:bg-gray-900 disabled:opacity-50 cursor-pointer">
                Process Payment
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

export function IndependentValidationForm({ pilotId }: { pilotId: string }) {
  const [verdict, setVerdict] = useState("");
  const [actualMetric, setActualMetric] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await submitValidation(pilotId, verdict, notes, actualMetric);
      router.refresh();
    } catch (err: any) {
      alert(err.message || "Validation submission failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FBF9F5] border border-slate-200 rounded-2xl p-6 shadow-2xs">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-bold text-[#10334A]">Independent Validation</h2>
        <DemoFillButton
          onFill={(variantIndex) => {
            const v = getValidationDemoVariant(variantIndex);
            setVerdict(v.verdict);
            setActualMetric(v.actualMetric);
            setNotes(v.notes);
          }}
        />
      </div>
      <p className="text-xs text-slate-600 mb-6">Review the milestones and evidence to validate the pilot outcome.</p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Verdict</label>
          <select 
            value={verdict} 
            onChange={(e) => setVerdict(e.target.value)} 
            required 
            className="w-full border rounded p-2 text-sm bg-white"
          >
            <option value="">Select verdict...</option>
            <option value="VALIDATED">Validated (Success)</option>
            <option value="NOT_VALIDATED">Not Validated (Failed/Inconclusive)</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Actual Metric Achieved</label>
          <input 
            type="text" 
            value={actualMetric}
            onChange={(e) => setActualMetric(e.target.value)}
            required 
            className="w-full border rounded p-2 text-sm bg-white" 
            placeholder="E.g. 2.45 hours (Baseline: 4.0h, Target: 2.5h)" 
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Validation Findings</label>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            required 
            className="w-full border rounded p-2 text-sm bg-white h-24" 
            placeholder="Detailed findings..." 
          />
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full bg-[#10334A] text-white py-2.5 rounded-xl font-bold text-xs hover:bg-slate-900 disabled:opacity-50 cursor-pointer shadow-xs transition-colors"
        >
          {isSubmitting ? "Submitting Validation..." : "Submit Validation"}
        </button>
      </form>
    </div>
  );
}

