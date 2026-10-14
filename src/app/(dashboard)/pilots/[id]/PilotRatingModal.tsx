"use client";

import { useState, useTransition } from "react";
import { Star, X, Loader2, CheckCircle2, ShieldCheck } from "lucide-react";
import { submitFieldFeedback } from "@/app/actions/submitFieldFeedback";
import { useRouter } from "next/navigation";

const CATEGORIES = ["Overall", "Usability", "Reliability", "Speed", "Accuracy"] as const;
const RATING_LABELS: Record<number, string> = {
  1: "1 - Poor",
  2: "2 - Fair",
  3: "3 - Good",
  4: "4 - Very Good",
  5: "5 - Excellent",
};

interface PilotRatingModalProps {
  pilotId: string;
  pilotTitle?: string;
  startupName?: string;
  variant?: "default" | "compact";
  allMilestonesApproved?: boolean;
}

export function PilotRatingModal({
  pilotId,
  pilotTitle,
  startupName,
  variant = "default",
  allMilestonesApproved = false,
}: PilotRatingModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [category, setCategory] = useState<string>("Overall");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const isSubmitDisabled = !allMilestonesApproved;
  const hoverTooltip = isSubmitDisabled
    ? "Verify all milestones first"
    : "Submits the whole workspace and marks pilot completed";

  const handleOpen = () => {
    if (isSubmitDisabled) return;
    setRating(5);
    setHoverRating(null);
    setCategory("Overall");
    setNotes("");
    setError(null);
    setSuccess(false);
    setIsOpen(true);
  };

  const handleClose = () => {
    if (isPending) return;
    setIsOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      try {
        await submitFieldFeedback(pilotId, rating, category, notes, undefined, true);
        setSuccess(true);
        router.refresh();
        setTimeout(() => {
          setIsOpen(false);
          setSuccess(false);
        }, 1200);
      } catch (err: any) {
        setError(err?.message || "Failed to submit pilot rating.");
      }
    });
  };

  const currentDisplayRating = hoverRating !== null ? hoverRating : rating;

  return (
    <>
      {/* Trigger Button with Hover Description */}
      {variant === "compact" ? (
        <div title={hoverTooltip} className="inline-block">
          <button
            type="button"
            onClick={handleOpen}
            disabled={isSubmitDisabled}
            id="btn-submit-active-pilot-rating-compact"
            className={`inline-flex items-center justify-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-2xs transition-all ${
              isSubmitDisabled
                ? "bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed opacity-80"
                : "bg-amber-500 hover:bg-amber-600 text-white cursor-pointer"
            }`}
          >
            <CheckCircle2 size={13} className={isSubmitDisabled ? "text-slate-400" : "text-white"} />
            <span>Submit</span>
          </button>
        </div>
      ) : (
        <div title={hoverTooltip} className="inline-block">
          <button
            type="button"
            onClick={handleOpen}
            disabled={isSubmitDisabled}
            id="btn-submit-active-pilot-rating"
            className={`inline-flex items-center gap-2 font-bold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-xs transition-all ${
              isSubmitDisabled
                ? "bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed opacity-80"
                : "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md hover:shadow-lg cursor-pointer"
            }`}
          >
            <CheckCircle2 size={15} className={isSubmitDisabled ? "text-slate-400" : "text-white"} />
            <span>Submit</span>
          </button>
        </div>
      )}

      {/* Modal Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-5 border-b border-slate-200/80 bg-slate-50/70 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
                    <ShieldCheck size={11} /> Pilot Manager Control
                  </span>
                  <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    All Milestones Verified
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#10334A]">
                  Submit Completed Pilot Workspace
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                  {startupName ? `${startupName} • ` : ""}{pilotTitle || "Field Trial Evaluation"}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={isPending}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            {success ? (
              <div className="p-8 text-center flex flex-col items-center justify-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="font-bold text-slate-800 text-base">Pilot Workspace Submitted & Completed!</h3>
                <p className="text-xs text-slate-500 max-w-xs">
                  The active pilot has been marked as completed and your field evaluation rating is recorded.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                    {error}
                  </div>
                )}

                {/* Rating selection */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Rating Score
                    </label>
                    <span className="text-xs font-extrabold text-amber-600">
                      {RATING_LABELS[currentDisplayRating] || `${currentDisplayRating} Stars`}
                    </span>
                  </div>

                  <div className="flex items-center justify-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                    {[1, 2, 3, 4, 5].map((starVal) => {
                      const isFilled = starVal <= currentDisplayRating;
                      return (
                        <button
                          key={starVal}
                          type="button"
                          onMouseEnter={() => setHoverRating(starVal)}
                          onMouseLeave={() => setHoverRating(null)}
                          onClick={() => setRating(starVal)}
                          className="p-1 transition-transform hover:scale-115 focus:outline-none cursor-pointer"
                        >
                          <Star
                            size={30}
                            className={`transition-colors ${
                              isFilled
                                ? "text-amber-500 fill-amber-400"
                                : "text-slate-300 hover:text-amber-300"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Category Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Evaluation Category
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                    {CATEGORIES.map((c) => {
                      const isSelected = category === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCategory(c)}
                          className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all text-center cursor-pointer border ${
                            isSelected
                              ? "bg-amber-500 text-white border-amber-600 shadow-2xs"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Observations & Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Record field performance, system stability, uptime, or user feedback..."
                    className="w-full border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none bg-white"
                  />
                </div>

                {/* Modal Footer */}
                <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={isPending}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors text-xs cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    id="btn-confirm-submit-rating"
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold transition-colors text-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-60 shadow-xs"
                  >
                    {isPending && <Loader2 size={13} className="animate-spin" />}
                    <span>{isPending ? "Submitting..." : "Submit & Complete Pilot"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
