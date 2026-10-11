"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitProcurementReview } from "@/app/actions/pilot";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getProcurementOutcomeDemoVariant } from "@/lib/demo/demoFill";
import { Loader2, CheckCircle2 } from "lucide-react";

export function ProcurementReviewFormClient({ recordId }: { recordId: string }) {
  const router = useRouter();
  const [decision, setDecision] = useState("");
  const [route, setRoute] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await submitProcurementReview(recordId, decision, notes, route);
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to record procurement decision");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pt-4 border-t">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">Procurement Transition Review</h2>
          <p className="text-sm text-gray-600">Review the verified record and determine the next steps for procurement or scale-up.</p>
        </div>
        <DemoFillButton
          onFill={(variantIndex) => {
            const v = getProcurementOutcomeDemoVariant(variantIndex);
            setDecision(v.decision);
            setRoute(v.route);
            setNotes(v.notes);
          }}
        />
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-gray-50 border p-4 sm:p-6 rounded-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Decision / Final Outcome <span className="text-red-500">*</span></label>
            <select 
              value={decision} 
              onChange={(e) => setDecision(e.target.value)} 
              required 
              className="w-full border rounded-xl p-2.5 text-sm bg-white"
            >
              <option value="">Select decision...</option>
              <option value="PROCUREMENT_INITIATED">Procurement Initiated</option>
              <option value="SCALE">Scale</option>
              <option value="EXTEND">Extend Pilot</option>
              <option value="CLOSED">Closed (No Procurement)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Procurement Route Identified</label>
            <input 
              type="text" 
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              className="w-full border rounded-xl p-2.5 text-sm bg-white" 
              placeholder="E.g. GeM Custom Bid under Rule 149 with GFR 173(i) exemption" 
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Procurement Notes / Next Steps <span className="text-red-500">*</span></label>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            required 
            className="w-full border rounded-xl p-2.5 text-sm bg-white h-24 resize-y" 
            placeholder="Required documentation, legal checks, tender drafting specifics..." 
          />
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full bg-gray-900 text-white py-2.5 rounded-xl font-bold hover:bg-black transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Recording Decision...</span>
            </>
          ) : (
            <>
              <CheckCircle2 size={16} />
              <span>Record Procurement Decision</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
