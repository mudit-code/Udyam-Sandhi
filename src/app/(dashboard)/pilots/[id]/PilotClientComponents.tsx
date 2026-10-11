"use client";

import { useState } from "react";
import { submitMilestoneEvidence, approveMilestone, processPayment } from "@/app/actions/pilot";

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
    <div className="border rounded-lg p-4 bg-background">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-bold">Milestone {index}: {milestone.description}</h4>
          <div className="text-sm text-muted-foreground mt-1">Payment: {milestone.paymentPct}%</div>
        </div>
        <span className={`px-2 py-1 text-xs rounded-full font-medium ${
          milestone.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
          milestone.status === 'SUBMITTED' ? 'bg-yellow-100 text-yellow-800' :
          milestone.status === 'CURE_PERIOD' ? 'bg-amber-100 text-amber-800' :
          milestone.status === 'CURE_SUBMITTED' ? 'bg-blue-100 text-blue-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {milestone.status}
        </span>
      </div>

      {milestone.status === 'PENDING' && isStartup && (
        <form onSubmit={handleSubmitEvidence} className="mt-4 border-t pt-4">
          <label className="block text-sm font-medium mb-2">Submit Evidence</label>
          <textarea 
            required
            className="w-full border rounded p-2 text-sm h-20 mb-3"
            placeholder="Describe the achieved outcome and link to supporting documents/metrics..."
            value={evidence}
            onChange={e => setEvidence(e.target.value)}
          />
          <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50">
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
          <button onClick={() => handleReview(true)} disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 disabled:opacity-50">
            Approve & Verify Integrity
          </button>
          <button onClick={() => handleReview(false)} disabled={loading} className="border border-red-600 text-red-600 px-4 py-2 rounded text-sm hover:bg-red-50 disabled:opacity-50">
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
              <button onClick={handleProcessPayment} disabled={loading} className="bg-gray-800 text-white px-4 py-2 rounded text-sm hover:bg-gray-900 disabled:opacity-50">
                Process Payment
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
