/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { publishChallengeAction, returnChallengeAction } from "@/app/actions/challenge";
import { useRouter } from "next/navigation";
import { CheckCircle2, RotateCcw, AlertCircle, ShieldCheck, Check } from "lucide-react";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getReturnWithRemarksDemoVariant } from "@/lib/demo/demoFill";

interface ReviewActionsProps {
  challengeId: string;
}

export function ReviewActions({ challengeId }: ReviewActionsProps) {
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Mandatory statutory confirmations
  const [confirmRelaxation, setConfirmRelaxation] = useState(false);
  const [confirmMethod, setConfirmMethod] = useState(false);
  const [confirmBudget, setConfirmBudget] = useState(false);

  const allConfirmationsChecked = confirmRelaxation && confirmMethod && confirmBudget;

  const router = useRouter();

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allConfirmationsChecked) {
      setErrorMessage("All three administrative confirmations must be acknowledged prior to publication.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await publishChallengeAction(challengeId, {
        confirmRelaxationReviewed: confirmRelaxation,
        confirmMethodPermitted: confirmMethod,
        confirmBudgetAvailable: confirmBudget,
      });
      router.push("/studio?notice=published");
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to publish challenge");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarks.trim()) {
      setErrorMessage("Written remarks are mandatory when returning a draft for revision.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await returnChallengeAction(challengeId, remarks.trim());
      setIsReturnModalOpen(false);
      router.push("/studio?notice=returned");
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to return challenge");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6 mt-8 animate-in fade-in">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-xl font-bold text-[#10334A] flex items-center gap-2">
          <ShieldCheck size={22} className="text-emerald-600" />
          <span>Government Approver Decisions</span>
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          As the authorized Department Approver, review statutory compliance and either return with feedback or execute final publication.
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={16} className="text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Mandatory Statutory Confirmations Box */}
      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
        <div className="flex justify-between items-center">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Statutory Pre-Publication Attestations (Mandatory)
          </div>
          <DemoFillButton
            onFill={() => {
              setConfirmRelaxation(true);
              setConfirmMethod(true);
              setConfirmBudget(true);
            }}
          />
        </div>
        
        <div className="space-y-2.5">
          <label className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer text-xs font-medium text-slate-800">
            <input
              type="checkbox"
              checked={confirmRelaxation}
              onChange={(e) => setConfirmRelaxation(e.target.checked)}
              className="mt-0.5 w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
            />
            <span>
              <strong>Confirmation 1:</strong> I have reviewed the relaxation decision and its rule basis.
            </span>
          </label>

          <label className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer text-xs font-medium text-slate-800">
            <input
              type="checkbox"
              checked={confirmMethod}
              onChange={(e) => setConfirmMethod(e.target.checked)}
              className="mt-0.5 w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
            />
            <span>
              <strong>Confirmation 2:</strong> I have confirmed the evaluation method is permitted under our procurement rules.
            </span>
          </label>

          <label className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer text-xs font-medium text-slate-800">
            <input
              type="checkbox"
              checked={confirmBudget}
              onChange={(e) => setConfirmBudget(e.target.checked)}
              className="mt-0.5 w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
            />
            <span>
              <strong>Confirmation 3:</strong> Budget is available within my delegated authority.
            </span>
          </label>
        </div>
      </div>

      {/* Bottom Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2">
        <button
          type="button"
          onClick={() => setIsReturnModalOpen(true)}
          className="w-full sm:w-auto px-6 py-2.5 border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
        >
          <RotateCcw size={16} />
          <span>Return with Remarks</span>
        </button>

        <form onSubmit={handlePublish} className="w-full sm:w-auto">
          <button
            type="submit"
            disabled={isSubmitting || !allConfirmationsChecked}
            className={`w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
              allConfirmationsChecked && !isSubmitting
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30"
                : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
            }`}
          >
            <CheckCircle2 size={18} />
            <span>{isSubmitting ? "Publishing Challenge..." : "Approve and Publish Challenge"}</span>
          </button>
        </form>
      </div>

      {/* Return Modal with Remarks */}
      {isReturnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h3 className="text-base font-bold text-[#10334A] flex items-center gap-2">
                <RotateCcw size={16} className="text-red-600" />
                <span>Return Challenge to Author</span>
              </h3>
              <DemoFillButton
                onFill={(variantIndex) => {
                  const v = getReturnWithRemarksDemoVariant(variantIndex);
                  setRemarks(v.remarks);
                }}
              />
            </div>

            <form onSubmit={handleReturn} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Written Feedback / Revision Remarks <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-2">
                  Explain exactly what needs to be changed by the Challenge Owner before re-submission.
                </p>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white h-32 resize-y focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  placeholder="e.g. Please clarify baseline source and reduce cost weighting to 20%..."
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReturnModalOpen(false)}
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-50 text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !remarks.trim()}
                  className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition-colors shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Returning..." : "Confirm & Return Draft"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
