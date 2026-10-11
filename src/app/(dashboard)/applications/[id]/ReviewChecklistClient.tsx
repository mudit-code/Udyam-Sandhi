"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { reviewEligibility } from "@/app/actions/application";
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  ShieldCheck, 
  ShieldAlert, 
  Star, 
  Loader2 
} from "lucide-react";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getEligibilityReviewDemoVariant } from "@/lib/demo/demoFill";

interface ReviewChecklistClientProps {
  applicationId: string;
  isOwner: boolean;
  status: string;
  submittedOnTime: boolean;
  isFormatPlausible: boolean;
  sectorOverlap: string[];
  initialData?: any;
}

const REASON_OPTIONS = [
  { code: "RECOGNITION_NOT_EVIDENCED", label: "DPIIT recognition not evidenced", allowsCorrection: true },
  { code: "DOCUMENT_UNCLEAR_OR_WRONG", label: "Uploaded document unclear or wrong", allowsCorrection: true },
  { code: "OUTSIDE_AREAS", label: "Outside challenge's operational areas", allowsCorrection: false },
  { code: "OTHER", label: "Other statutory deficiency", allowsCorrection: false },
];

export function ReviewChecklistClient({
  applicationId,
  isOwner,
  status,
  submittedOnTime,
  isFormatPlausible,
  sectorOverlap,
  initialData,
}: ReviewChecklistClientProps) {
  const router = useRouter();

  // Gates & Checklist States
  const [conflictDeclared, setConflictDeclared] = useState<boolean | null>(
    initialData?.conflictDeclared ?? null
  );
  const [conflictNotes, setConflictNotes] = useState(initialData?.conflictNotes || "");
  const [recognitionChecked, setRecognitionChecked] = useState(
    initialData?.recognitionChecked ?? false
  );
  const [areaFitConfirmed, setAreaFitConfirmed] = useState(
    initialData?.areaFitConfirmed ?? (sectorOverlap.length > 0)
  );

  // Decision States
  const [decision, setDecision] = useState<"ELIGIBLE" | "NOT_ELIGIBLE" | "">("");
  const [selectedReasons, setSelectedReasons] = useState<string[]>(
    initialData?.eligibilityReasonCodes || []
  );
  const [remark, setRemark] = useState(initialData?.eligibilityRemark || "");
  const [approachFitRating, setApproachFitRating] = useState<number>(
    initialData?.approachFitRating || 4
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Can review only if application is submitted or in revision
  const canReview = isOwner && (status === "APPLICATION_SUBMITTED" || status === "NEEDS_CORRECTION");

  const handleReasonToggle = (code: string) => {
    setSelectedReasons((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleDemoFill = (variantIndex: number) => {
    const variant = getEligibilityReviewDemoVariant(variantIndex);
    setConflictDeclared(variant.conflictDeclared);
    setConflictNotes(variant.conflictNotes);
    setRecognitionChecked(variant.recognitionChecked);
    setAreaFitConfirmed(variant.areaFitConfirmed);
    setDecision(variant.decision === "NEEDS_CORRECTION" ? "NOT_ELIGIBLE" : variant.decision as any);
    setSelectedReasons(variant.reasonCodes);
    setRemark(variant.eligibilityRemark);
    if (variant.approachFitRating) {
      setApproachFitRating(variant.approachFitRating);
    }
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canReview) return;
    setError(null);

    // Gate checks
    if (conflictDeclared === null) {
      setError("You must resolve the Conflict of Interest declaration gate before proceeding.");
      return;
    }

    if (conflictDeclared === true) {
      setError("Cannot review: A conflict of interest has been declared for this application.");
      return;
    }

    if (!decision) {
      setError("Please select a formal eligibility decision (Eligible or Not Eligible).");
      return;
    }

    if (decision === "ELIGIBLE") {
      if (!recognitionChecked) {
        setError("You must tick 'I checked the certificate' before marking Eligible.");
        return;
      }
      if (!approachFitRating || approachFitRating < 1 || approachFitRating > 5) {
        setError("Approach Fit Rating (1 to 5) is required for Eligible applications.");
        return;
      }
    } else {
      if (selectedReasons.length === 0) {
        setError("Please select at least one reason code for ineligibility.");
        return;
      }
      if (!remark.trim() || remark.trim().length < 20) {
        setError("Written remark must be at least 20 characters explaining the decision.");
        return;
      }
    }

    setLoading(true);

    try {
      await reviewEligibility({
        applicationId,
        decision,
        recognitionChecked,
        areaFitConfirmed,
        reasonCodes: selectedReasons,
        remark: remark.trim(),
        approachFitRating: decision === "ELIGIBLE" ? approachFitRating : undefined,
      });
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to submit review");
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-extrabold text-[#10334A] flex items-center gap-2">
            <ShieldCheck size={18} className="text-orange-600" />
            <span>Stage 1 Review Checklist</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Statutory verification conducted by the Challenge Owner.
          </p>
        </div>

        {canReview && (
          <DemoFillButton onFill={handleDemoFill} />
        )}
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-800 flex items-center gap-2">
          <AlertTriangle size={15} className="text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* CHECKLIST GATE 1: Conflict of Interest Gate */}
      <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800">
            1. Conflict of Interest Declaration <span className="text-red-500">*</span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
            Security Gate
          </span>
        </div>

        <p className="text-[11px] text-slate-500 leading-normal">
          Do you or your immediate associates possess any direct financial, advisory, or personal interest in this applicant entity?
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            disabled={!canReview}
            onClick={() => setConflictDeclared(false)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              conflictDeclared === false
                ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
            }`}
          >
            No Conflict
          </button>
          <button
            type="button"
            disabled={!canReview}
            onClick={() => setConflictDeclared(true)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              conflictDeclared === true
                ? "bg-red-600 text-white border-red-600 shadow-2xs"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
            }`}
          >
            Declare Conflict
          </button>
        </div>

        {conflictDeclared === true && (
          <div className="p-3 bg-red-50 rounded-xl border border-red-200 text-xs text-red-800 space-y-2">
            <span className="font-bold block">Conflict Declared. Review controls are locked.</span>
            <input
              type="text"
              value={conflictNotes}
              onChange={(e) => setConflictNotes(e.target.value)}
              placeholder="State reason for conflict..."
              className="w-full p-2 bg-white border border-red-300 rounded-lg text-xs"
            />
          </div>
        )}
      </div>

      {/* CHECKLIST ITEM 2: Submitted on Time */}
      <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between text-xs">
        <div>
          <span className="font-bold text-slate-800 block">2. Submitted on Time</span>
          <span className="text-[11px] text-slate-500">System verification against applications close timestamp.</span>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full font-bold flex items-center gap-1 ${
            submittedOnTime
              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
              : "bg-red-100 text-red-800 border border-red-200"
          }`}
        >
          {submittedOnTime ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
          <span>{submittedOnTime ? "On Time" : "Late Submission"}</span>
        </span>
      </div>

      {/* CHECKLIST ITEM 3: Recognition Evidenced */}
      <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-800">3. Recognition Evidenced</span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
              isFormatPlausible
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            Format: {isFormatPlausible ? "Plausible" : "Questionable"}
          </span>
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer bg-white p-3 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors">
          <input
            type="checkbox"
            disabled={!canReview || conflictDeclared !== false}
            checked={recognitionChecked}
            onChange={(e) => setRecognitionChecked(e.target.checked)}
            className="mt-0.5 w-4 h-4 text-orange-600 rounded border-slate-300 focus:ring-orange-500"
          />
          <span className="font-bold text-slate-800 leading-normal">
            I checked the certificate and confirmed entity recognition.{" "}
            <span className="text-slate-400 font-normal">(Required for Eligible)</span>
          </span>
        </label>
      </div>

      {/* CHECKLIST ITEM 4: Works in Challenge's Areas */}
      <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-800">4. Works in Challenge&apos;s Areas</span>
          <span className="text-[10px] font-bold text-slate-500">
            Overlap: {sectorOverlap.length > 0 ? sectorOverlap.join(", ") : "None detected"}
          </span>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            disabled={!canReview || conflictDeclared !== false}
            onClick={() => setAreaFitConfirmed(true)}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              areaFitConfirmed
                ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                : "bg-white text-slate-600 border-slate-200"
            }`}
          >
            Yes, Confirmed Match
          </button>
          <button
            type="button"
            disabled={!canReview || conflictDeclared !== false}
            onClick={() => setAreaFitConfirmed(false)}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              !areaFitConfirmed
                ? "bg-red-50 text-red-800 border-red-300"
                : "bg-white text-slate-600 border-slate-200"
            }`}
          >
            No, Outside Scope
          </button>
        </div>
      </div>

      {/* FORM CONTROLS: Decision (Locked if conflict not resolved) */}
      <div
        className={`space-y-4 pt-2 border-t border-slate-100 ${
          conflictDeclared !== false ? "opacity-50 pointer-events-none" : ""
        }`}
      >
        <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Formal Eligibility Verdict
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!canReview}
            onClick={() => setDecision("ELIGIBLE")}
            className={`p-3.5 rounded-2xl border text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              decision === "ELIGIBLE"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            <CheckCircle2 size={16} />
            <span>Eligible</span>
          </button>

          <button
            type="button"
            disabled={!canReview}
            onClick={() => setDecision("NOT_ELIGIBLE")}
            className={`p-3.5 rounded-2xl border text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              decision === "NOT_ELIGIBLE"
                ? "bg-red-600 text-white border-red-600 shadow-sm"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            <XCircle size={16} />
            <span>Not Eligible</span>
          </button>
        </div>

        {/* SUB-SECTION: Eligible Details */}
        {decision === "ELIGIBLE" && (
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-4 animate-in fade-in">
            <div>
              <label className="text-xs font-bold text-emerald-950 block mb-1">
                Approach Fit Rating (1–5) <span className="text-red-500">*</span>
              </label>
              <p className="text-[11px] text-emerald-900 leading-normal mb-2 italic">
                Guide: &ldquo;How clearly does the approach address the stated measure and guardrails?&rdquo;
              </p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setApproachFitRating(val)}
                    className={`flex-1 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      approachFitRating === val
                        ? "bg-emerald-700 text-white shadow-xs"
                        : "bg-white text-emerald-900 border border-emerald-300 hover:bg-emerald-100"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-emerald-950 block mb-1">
                One-Line Note <span className="text-emerald-700 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="Brief justification of fit rating..."
                className="w-full p-2.5 bg-white border border-emerald-300 rounded-xl text-xs text-slate-800 outline-none"
              />
            </div>
          </div>
        )}

        {/* SUB-SECTION: Not Eligible Details */}
        {decision === "NOT_ELIGIBLE" && (
          <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200 space-y-4 animate-in fade-in">
            <div>
              <label className="text-xs font-bold text-red-950 block mb-2">
                Disqualification Reason Codes <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {REASON_OPTIONS.map((opt) => (
                  <label
                    key={opt.code}
                    className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-red-200 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedReasons.includes(opt.code)}
                      onChange={() => handleReasonToggle(opt.code)}
                      className="w-3.5 h-3.5 text-red-600 rounded border-slate-300"
                    />
                    <span className="font-semibold text-slate-800">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-baseline mb-1">
                <label className="text-xs font-bold text-red-950">
                  Mandatory Reviewer Remark (min 20 chars) <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] font-mono text-slate-500">{remark.length} chars</span>
              </div>
              <textarea
                rows={3}
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="State specific deficiency or correction request..."
                className="w-full p-2.5 bg-white border border-red-300 rounded-xl text-xs text-slate-800 outline-none"
              />
            </div>
          </div>
        )}

        {/* Submit Review Button */}
        {canReview && (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || conflictDeclared !== false}
            className="w-full py-3 bg-[#10334A] hover:bg-[#184561] disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Recording Decision...</span>
              </>
            ) : (
              <span>Confirm Eligibility Decision</span>
            )}
          </button>
        )}
      </div>

    </div>
  );
}
