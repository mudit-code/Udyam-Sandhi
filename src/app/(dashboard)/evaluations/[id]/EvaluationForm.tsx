"use client";

import { useState } from "react";
import { submitEvaluation, declareConflict } from "@/app/actions/evaluation";
import { useRouter } from "next/navigation";
import { 
  Eye, 
  EyeOff, 
  ShieldAlert, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Loader2 
} from "lucide-react";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getEvaluationDemoVariant } from "@/lib/demo/demoFill";

export default function EvaluationForm({
  assignmentId,
  criteria,
  application,
  challenge,
  initialConflictDeclared = false,
  initialConflictNotes = "",
}: any) {
  const router = useRouter();

  const [conflictDeclared, setConflictDeclared] = useState<boolean | null>(
    initialConflictDeclared ? true : null
  );
  const [conflictNotes, setConflictNotes] = useState(initialConflictNotes);
  const [isApplicationPanelOpen, setIsApplicationPanelOpen] = useState(true);

  const [scores, setScores] = useState<Record<string, { score: number; notes: string }>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Criteria scoring guides lookup
  const getScoringGuide = (criterionName: string) => {
    const name = criterionName.toLowerCase();
    if (name.includes("tech")) {
      return (
        challenge?.scoringGuideTechnical ||
        "Evaluate depth of technical architecture, algorithmic approach, and operational durability."
      );
    }
    if (name.includes("team")) {
      return "Skills for this problem and how realistic the delivery plan is. Lack of prior government work must not lower the score.";
    }
    if (name.includes("sec")) {
      return (
        challenge?.scoringGuideSecurity ||
        "Adherence to data protection, sandbox boundary isolation, and access control."
      );
    }
    if (name.includes("cost")) {
      return "Calculated by the system once Stage 2 bids are collected.";
    }
    return null;
  };

  const handleDemoFill = (variantIndex: number) => {
    const variantScores = getEvaluationDemoVariant(variantIndex, criteria);
    setScores(variantScores);
    setConflictDeclared(false);
    setError(null);
  };

  const handleConflictSelection = async (hasConflict: boolean) => {
    setConflictDeclared(hasConflict);
    if (hasConflict && conflictNotes) {
      try {
        await declareConflict(assignmentId, conflictNotes);
      } catch (e: any) {
        setError(e.message);
      }
    }
  };

  const isCostCriterion = (name: string) => name.toLowerCase().includes("cost");

  // Non-cost criteria that must be scored
  const nonCostCriteria = criteria.filter((c: any) => !isCostCriterion(c.name));

  const allNonCostScored = nonCostCriteria.every(
    (c: any) => scores[c.id] && typeof scores[c.id].score === "number"
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (conflictDeclared === null) {
      setError("Please declare whether you have a Conflict of Interest before scoring.");
      return;
    }

    if (conflictDeclared === true) {
      setError("Cannot submit evaluation: A Conflict of Interest has been declared.");
      return;
    }

    // Verify all non-cost criteria are scored
    for (const c of nonCostCriteria) {
      const s = scores[c.id];
      if (!s || typeof s.score !== "number") {
        setError(`Please assign a whole number score (0-100) for "${c.name}".`);
        return;
      }
      if (s.score < 0 || s.score > 100 || !Number.isInteger(s.score)) {
        setError(`Score for "${c.name}" must be an integer between 0 and 100.`);
        return;
      }
      if (!s.notes || s.notes.trim().length < 20) {
        setError(`Evaluator note for "${c.name}" must be at least 20 characters (current: ${s?.notes?.trim().length || 0}).`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await submitEvaluation(assignmentId, scores);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to submit evaluation");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. STICKY "VIEW APPLICATION" DOSSIER PANEL */}
      <div className="sticky top-2 z-30 bg-white border border-slate-200/90 rounded-2xl shadow-md overflow-hidden">
        <div className="px-5 py-3.5 bg-[#F6F5F2] border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-[#10334A] uppercase tracking-wider">
              Startup Stage 1 Proposal Dossier
            </span>
            <span className="text-xs text-slate-500 font-bold">
              • {application.startup?.name}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsApplicationPanelOpen(!isApplicationPanelOpen)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700 bg-white px-3 py-1.5 rounded-xl border border-slate-200 cursor-pointer shadow-2xs"
          >
            {isApplicationPanelOpen ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{isApplicationPanelOpen ? "Collapse Dossier" : "Expand Dossier"}</span>
          </button>
        </div>

        {isApplicationPanelOpen && (
          <div className="p-5 max-h-72 overflow-y-auto space-y-4 text-xs divide-y divide-slate-100">
            {/* Stage 2 Technical Dossier if present */}
            {(() => {
              let s2: any = null;
              if (application.pilotReadiness) {
                try {
                  s2 = JSON.parse(application.pilotReadiness);
                } catch (_) {}
              }
              const deckPath = (application.attachmentPaths || []).find((p: string) => p.startsWith("STAGE2_DECK:"))?.replace("STAGE2_DECK:", "") || s2?.deckUrl;
              const demoUrl = (application.attachmentPaths || []).find((p: string) => p.startsWith("STAGE2_DEMO:"))?.replace("STAGE2_DEMO:", "") || s2?.demoUrl;
              const specsPath = (application.attachmentPaths || []).find((p: string) => p.startsWith("STAGE2_SPECS:"))?.replace("STAGE2_SPECS:", "") || s2?.specsUrl;
              const trialPath = (application.attachmentPaths || []).find((p: string) => p.startsWith("STAGE2_TRIAL:"))?.replace("STAGE2_TRIAL:", "") || s2?.trialPlan;

              if (s2 || deckPath || demoUrl) {
                return (
                  <div className="pb-3 space-y-2.5 bg-purple-50/60 -mx-5 -mt-5 p-5 border-b border-purple-200/80">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-200 text-purple-900 px-2 py-0.5 rounded font-mono">
                        Stage 2 Technical Dossier
                      </span>
                      {application.status === "STAGE2_SUBMITTED" && (
                        <span className="text-[10px] font-bold text-purple-800">
                          &bull; Submitted for Evaluation
                        </span>
                      )}
                    </div>

                    {s2?.executiveSummary && (
                      <div>
                        <h5 className="font-bold text-purple-950 text-[10px] uppercase">Executive Summary</h5>
                        <p className="text-slate-800 leading-relaxed mt-0.5">{s2.executiveSummary}</p>
                      </div>
                    )}

                    {s2?.techArchitecture && (
                      <div>
                        <h5 className="font-bold text-purple-950 text-[10px] uppercase">Technical Architecture</h5>
                        <p className="text-slate-800 leading-relaxed mt-0.5">{s2.techArchitecture}</p>
                      </div>
                    )}

                    {/* Stage 2 Attachment Links */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {deckPath && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-purple-300 text-purple-900 font-bold text-[11px] shadow-2xs">
                          <Eye size={12} className="text-purple-600" />
                          <span>Deck: {deckPath}</span>
                        </span>
                      )}
                      {demoUrl && (
                        <a
                          href={demoUrl.startsWith("http") ? demoUrl : "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold text-[11px] hover:bg-blue-700 transition-colors shadow-2xs"
                        >
                          <Eye size={12} />
                          <span>Live Demo URL &nearr;</span>
                        </a>
                      )}
                      {specsPath && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-800 font-semibold text-[11px] shadow-2xs">
                          <span>Specs: {specsPath}</span>
                        </span>
                      )}
                      {trialPath && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold text-[11px] shadow-2xs">
                          <span>90-Day Trial Plan: {trialPath}</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            <div>
              <h4 className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1">
                Proposed Technical Approach (Stage 1)
              </h4>
              <p className="text-[#10334A] leading-relaxed whitespace-pre-wrap">
                {application.proposedApproach || "No proposed approach text."}
              </p>
            </div>

            <div className="pt-3">
              <h4 className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1">
                Team and Delivery Capability
              </h4>
              <p className="text-[#10334A] leading-relaxed whitespace-pre-wrap">
                {application.relevantExperience || "No capability statement provided."}
              </p>
            </div>

            <div className="pt-3">
              <h4 className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1">
                Deployment Readiness
              </h4>
              <p className="text-[#10334A] leading-relaxed">
                Ready within {application.startWithinDays || 14} days. Dependencies:{" "}
                {application.needsFromDepartment?.join(", ") || "None"}.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2. CONFLICT OF INTEREST DECLARATION GATE */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800">
            Statutory Conflict of Interest Declaration <span className="text-red-500">*</span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-mono">
            GATE
          </span>
        </div>

        <p className="text-[11px] text-slate-500 leading-normal">
          You must declare absence of personal, commercial, or consulting conflicts before criteria scoring controls are unlocked.
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => handleConflictSelection(false)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              conflictDeclared === false
                ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
            }`}
          >
            No Conflict of Interest
          </button>
          <button
            type="button"
            onClick={() => handleConflictSelection(true)}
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
            <span className="font-bold block">Conflict Declared. Scoring controls are permanently locked.</span>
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

      {/* 3. EVALUATION SCORING FORM */}
      <form
        onSubmit={handleSubmit}
        className={`space-y-6 ${
          conflictDeclared !== false ? "opacity-50 pointer-events-none" : ""
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-lg font-black text-[#10334A]">
            QCBS Evaluation Scorecard
          </h3>
          <DemoFillButton onFill={handleDemoFill} />
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Criteria List */}
        {criteria.map((c: any) => {
          const isCost = isCostCriterion(c.name);
          const guide = getScoringGuide(c.name);

          if (isCost) {
            // Cost Row: No manual input
            return (
              <div
                key={c.id}
                className="p-5 border border-slate-200 rounded-2xl bg-slate-50 space-y-2"
              >
                <div className="flex justify-between items-center">
                  <strong className="text-base text-[#10334A]">{c.name}</strong>
                  <span className="text-xs bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-lg font-bold font-mono">
                    Weight: {c.weight}%
                  </span>
                </div>
                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs font-semibold text-blue-900 flex items-center gap-2">
                  <Info size={16} className="text-blue-600 shrink-0" />
                  <span>Calculated by the system once Stage 2 bids are collected.</span>
                </div>
              </div>
            );
          }

          // Technical, Team, Security Rows
          return (
            <div
              key={c.id}
              className="p-6 border border-slate-200 rounded-2xl bg-white shadow-2xs space-y-4 hover:border-orange-200 transition-colors"
            >
              <div className="flex justify-between items-center">
                <strong className="text-base text-[#10334A]">{c.name}</strong>
                <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg font-bold font-mono">
                  Weight: {c.weight}%
                </span>
              </div>

              {/* Published Scoring Guide */}
              {guide && (
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-600 leading-relaxed font-medium">
                  <span className="font-bold text-slate-800 block text-[11px] mb-0.5">
                    Published Scoring Guide:
                  </span>
                  {guide}
                </div>
              )}

              {/* Score Input & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start pt-2">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-[#10334A] mb-1">
                    Score (0–100) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={scores[c.id]?.score ?? ""}
                    onChange={(e) =>
                      setScores({
                        ...scores,
                        [c.id]: {
                          ...scores[c.id],
                          score: parseInt(e.target.value) || 0,
                          notes: scores[c.id]?.notes || "",
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold text-[#10334A] focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none"
                    placeholder="e.g. 85"
                  />
                </div>

                <div className="sm:col-span-9">
                  <div className="flex justify-between items-baseline mb-1">
                    <label className="text-xs font-bold text-[#10334A]">
                      Evaluator Notes (min 20 chars) <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[10px] font-mono text-slate-400">
                      {scores[c.id]?.notes?.length || 0} chars
                    </span>
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={scores[c.id]?.notes || ""}
                    onChange={(e) =>
                      setScores({
                        ...scores,
                        [c.id]: {
                          ...scores[c.id],
                          score: scores[c.id]?.score ?? 0,
                          notes: e.target.value,
                        },
                      })
                    }
                    placeholder="Justify score against published rubrics..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-700 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none"
                  />
                </div>
              </div>
            </div>
          );
        })}

        {/* 4. FINAL SCORE BAR */}
        <div className="flex flex-col sm:flex-row justify-between items-center p-6 bg-slate-50 rounded-2xl border border-slate-200 shadow-xs gap-6">
          <div>
            <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Weighted Final Score
            </span>
            <div className="text-xs font-medium text-slate-600">
              {allNonCostScored ? (
                <span className="text-sm font-bold text-orange-700">
                  Technical components scored. Final score appears once the cost score is calculated.
                </span>
              ) : (
                <span className="text-slate-400 italic">
                  Assign scores to all technical criteria to complete evaluation.
                </span>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || conflictDeclared !== false}
            className="w-full sm:w-auto bg-[#10334A] hover:bg-[#184561] text-white px-8 py-3.5 rounded-xl font-bold text-xs shadow-sm transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Submitting Evaluation...</span>
              </>
            ) : (
              <span>Submit Evaluation</span>
            )}
          </button>
        </div>
      </form>

    </div>
  );
}
