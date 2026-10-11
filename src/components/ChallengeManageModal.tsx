"use client";

import { useState, useEffect } from "react";
import { 
  X, 
  ExternalLink, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  RotateCcw, 
  Play, 
  Sparkles, 
  Calendar, 
  History, 
  Loader2,
  ArrowRight
} from "lucide-react";
import Link from "next/link";
import { 
  getChallengeManageDataAction, 
  generateDemoApplicationsAction, 
  closeApplicationWindowAction, 
  reopenApplicationWindowAction,
  resetDemoDataAction,
  fastTrackLonglistAction
} from "@/app/actions/demo";

interface ChallengeManageModalProps {
  challengeId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ChallengeManageModal({
  challengeId,
  isOpen,
  onClose,
}: ChallengeManageModalProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [demoCount, setDemoCount] = useState(16);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const isDemoMode =
    process.env.NEXT_PUBLIC_DEMO_MODE !== "false" &&
    process.env.NEXT_PUBLIC_DEMO_MODE !== undefined
      ? process.env.NEXT_PUBLIC_DEMO_MODE === "true"
      : true;

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await getChallengeManageDataAction(challengeId);
      setData(res);
      setLoading(false);
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to load manage data" });
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && challengeId) {
      loadData();
    }
  }, [isOpen, challengeId]);

  if (!isOpen) return null;

  const formatIST = (dateStr: string | null) => {
    if (!dateStr) return "Not specified";
    const d = new Date(dateStr);
    return d.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }) + " IST";
  };

  const handleGenerate = async () => {
    setActionLoading(true);
    setMessage(null);
    try {
      const res = await generateDemoApplicationsAction(challengeId, demoCount);
      setMessage({ type: "success", text: `Successfully generated ${res.count} demo applications.` });
      await loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseWindow = async () => {
    setActionLoading(true);
    setMessage(null);
    try {
      await closeApplicationWindowAction(challengeId);
      setMessage({ type: "success", text: "Application submission window closed successfully." });
      await loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReopenWindow = async () => {
    setActionLoading(true);
    setMessage(null);
    try {
      await reopenApplicationWindowAction(challengeId);
      setMessage({ type: "success", text: "Application submission window reopened (+21 days)." });
      await loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReset = async () => {
    setActionLoading(true);
    setMessage(null);
    try {
      const res = await resetDemoDataAction(challengeId);
      setMessage({ type: "success", text: `Deleted ${res.count} demo application(s) and associated demo startups.` });
      await loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  const handleFastTrack = async () => {
    setActionLoading(true);
    setMessage(null);
    try {
      const res = await fastTrackLonglistAction(challengeId);
      setMessage({
        type: "success",
        text: `Successfully reviewed submissions, closed window, and longlisted Top ${res.longlisted} proposals for evaluation.`,
      });
      await loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-[#F6F5F2] flex justify-between items-center shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-[#10334A] px-2.5 py-0.5 rounded-lg border border-slate-200 font-mono">
                Published Challenge Governance
              </span>
            </div>
            <h3 className="text-xl font-bold text-[#10334A] mt-1 truncate max-w-xl">
              {data?.challenge?.title || "Manage Challenge"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3 text-slate-500">
              <Loader2 className="animate-spin text-orange-600" size={32} />
              <p className="text-sm font-medium">Loading challenge governance data...</p>
            </div>
          ) : (
            <>
              {message && (
                <div
                  className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    message.type === "success"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-red-50 text-red-800 border border-red-200"
                  }`}
                >
                  {message.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  <span>{message.text}</span>
                </div>
              )}

              {/* 1. View Challenge Read-Only Link */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#10334A]">Challenge Statement</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Read-only problem statement specifications and criteria rubrics.
                  </p>
                </div>
                <Link
                  href={`/discovery/${challengeId}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-slate-700 hover:text-orange-600 border border-slate-200 hover:border-orange-300 rounded-xl text-xs font-bold transition-all shadow-xs"
                >
                  <span>View Challenge</span>
                  <ExternalLink size={14} />
                </Link>
              </div>

              {/* 2. Progress Strip (Aggregate Counts ONLY) */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                  <span>Application Progress Strip</span>
                  <span className="text-[10px] text-slate-400 font-normal lowercase">
                    (aggregate counts only • SoD compliant)
                  </span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl text-center">
                    <span className="text-[11px] font-semibold text-slate-500 block">Received</span>
                    <span className="text-2xl font-black text-slate-900 mt-1 block">
                      {data?.aggregates?.received ?? 0}
                    </span>
                  </div>
                  <div className="bg-white border border-slate-200 p-3.5 rounded-2xl text-center shadow-2xs">
                    <span className="text-[11px] font-semibold text-slate-600 block">Pending Review</span>
                    <span className="text-2xl font-black text-[#10334A] mt-1 block">
                      {data?.aggregates?.pendingReview ?? 0}
                    </span>
                  </div>
                  <div className="bg-orange-50/70 border border-orange-200 p-3.5 rounded-2xl text-center">
                    <span className="text-[11px] font-semibold text-orange-700 block">Needs Correction</span>
                    <span className="text-2xl font-black text-orange-950 mt-1 block">
                      {data?.aggregates?.needsCorrection ?? 0}
                    </span>
                  </div>
                  <div className="bg-emerald-50/70 border border-emerald-200 p-3.5 rounded-2xl text-center">
                    <span className="text-[11px] font-semibold text-emerald-700 block">Eligible</span>
                    <span className="text-2xl font-black text-emerald-900 mt-1 block">
                      {data?.aggregates?.eligible ?? 0}
                    </span>
                  </div>
                  <div className="bg-red-50/70 border border-red-200 p-3.5 rounded-2xl text-center">
                    <span className="text-[11px] font-semibold text-red-700 block">Not Eligible</span>
                    <span className="text-2xl font-black text-red-900 mt-1 block">
                      {data?.aggregates?.notEligible ?? 0}
                    </span>
                  </div>
                  <div className="bg-slate-100 border border-slate-200 p-3.5 rounded-2xl text-center">
                    <span className="text-[11px] font-bold text-[#10334A] block">Longlisted</span>
                    <span className="text-2xl font-black text-[#10334A] mt-1 block">
                      {data?.aggregates?.longlisted ?? 0}
                    </span>
                  </div>
                </div>

                {/* Workflow Guidance Banner */}
                {data?.aggregates?.received > 0 && (data?.aggregates?.longlisted ?? 0) === 0 && (
                  <div className="mt-3 p-4 bg-amber-50/80 border border-amber-200/90 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-start gap-2.5">
                      <Clock size={16} className="text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-amber-900 block">
                          Stage 1 Submissions Awaiting Eligibility & Longlist
                        </span>
                        <span className="text-amber-800 text-[11px] leading-tight block mt-0.5">
                          In public GovTech procurement, submissions first arrive at the <strong>Applications Desk</strong>. Once reviewed and the <strong>Top-N Longlist</strong> is confirmed, they advance to the <strong>Evaluation Desk</strong> for scoring.
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                      <Link
                        href="/applications"
                        onClick={onClose}
                        className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                      >
                        <span>Applications Desk</span>
                        <ArrowRight size={12} />
                      </Link>
                      {isDemoMode && (
                        <button
                          onClick={handleFastTrack}
                          disabled={actionLoading}
                          className="px-3.5 py-1.5 bg-[#10334A] hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1 shadow-2xs cursor-pointer disabled:opacity-50"
                        >
                          {actionLoading ? <Loader2 size={12} className="animate-spin text-orange-400" /> : <Sparkles size={12} className="text-orange-400" />}
                          <span>Fast-Track</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {(data?.aggregates?.longlisted ?? 0) > 0 && (
                  <div className="mt-3 p-4 bg-emerald-50/80 border border-emerald-200/90 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-emerald-900 block">
                          Longlist Confirmed ({data.aggregates.longlisted} Proposals)
                        </span>
                        <span className="text-emerald-800 text-[11px] leading-tight block mt-0.5">
                          Top proposals are now locked and ready for criteria-based scoring on the Evaluation Desk.
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/evaluations?challengeId=${challengeId}`}
                      onClick={onClose}
                      className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1 shadow-2xs shrink-0 cursor-pointer"
                    >
                      <span>Open Evaluation Desk</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                )}
              </div>

              {/* 3. Key Dates */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Calendar size={14} className="text-orange-600" />
                  <span>Key Lifecycle Dates (IST)</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block mb-1 font-medium">Applications Open</span>
                    <span className="font-bold text-slate-800">
                      {formatIST(data?.challenge?.applicationsOpenAt)}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block mb-1 font-medium">Applications Close</span>
                    <span className="font-bold text-slate-800">
                      {formatIST(data?.challenge?.applicationsCloseAt)}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block mb-1 font-medium">Shortlist Announce By</span>
                    <span className="font-bold text-slate-800">
                      {formatIST(data?.challenge?.shortlistAnnounceBy)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. Audit Trail (Last 20 Events) */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <History size={14} className="text-orange-600" />
                  <span>Audit Trail (Last 20 Events)</span>
                </h4>
                {(!data?.auditLogs || data.auditLogs.length === 0) ? (
                  <p className="text-xs text-slate-400 py-3 text-center">No audit events recorded yet for this challenge.</p>
                ) : (
                  <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-xl">
                    {data.auditLogs.map((log: any) => (
                      <div key={log.id} className="p-2.5 text-xs flex items-center justify-between hover:bg-slate-50">
                        <div className="min-w-0 pr-3">
                          <span className="font-bold text-slate-800 mr-2">{log.action}</span>
                          <span className="text-slate-500 text-[11px]">[{log.objectType}]</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">
                          {formatIST(log.timestamp)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. Demo Tools (Rendered ONLY when DEMO_MODE is on) */}
              {isDemoMode && (
                <div className="bg-[#FBF9F5] p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles size={16} className="text-orange-600" />
                      <h4 className="text-sm font-bold text-[#10334A]">Demo Simulation Tools</h4>
                      <span className="text-[10px] uppercase font-bold bg-orange-100 text-orange-800 border border-orange-200 px-1.5 py-0.5 rounded font-mono">
                        DEMO MODE
                      </span>
                    </div>
                    {data?.aggregates?.demoCount > 0 && (
                      <span className="text-xs font-semibold text-[#10334A] bg-white px-2.5 py-0.5 rounded-lg border border-slate-200 shadow-2xs">
                        {data.aggregates.demoCount} Active Demo Applications
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Instantly simulate realistic startup submissions with deterministic quality tiers, fast-track eligibility reviews to longlist, or clean up test records.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                    {/* Button 1: Generate */}
                    <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">1. Generate Submissions</span>
                        <div className="flex items-center gap-2 mt-2">
                          <label className="text-[11px] text-slate-500 font-medium">Count:</label>
                          <input
                            type="number"
                            min={10}
                            max={20}
                            value={demoCount}
                            onChange={(e) => setDemoCount(parseInt(e.target.value) || 16)}
                            className="w-16 px-2 py-1 text-xs border border-slate-300 rounded-lg text-center font-bold"
                          />
                          <span className="text-[10px] text-slate-400">(10-20)</span>
                        </div>
                      </div>
                      <button
                        onClick={handleGenerate}
                        disabled={actionLoading || data?.aggregates?.demoCount > 0}
                        className="w-full mt-2 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                      >
                        {actionLoading ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
                        <span>{data?.aggregates?.demoCount > 0 ? "Reset First" : "Generate Now"}</span>
                      </button>
                    </div>

                    {/* Button 2: Fast-Track to Evaluations */}
                    <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">2. Fast-Track to Evaluation</span>
                        <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                          Auto-reviews eligibility, closes window, and confirms Top 4 longlist for scoring.
                        </p>
                      </div>
                      <button
                        onClick={handleFastTrack}
                        disabled={actionLoading || (data?.aggregates?.pendingReview === 0 && (data?.aggregates?.longlisted ?? 0) > 0)}
                        className="w-full mt-2 py-2 bg-[#10334A] hover:bg-slate-900 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                      >
                        {actionLoading ? <Loader2 size={13} className="animate-spin text-orange-400" /> : <Sparkles size={13} className="text-orange-400" />}
                        <span>{(data?.aggregates?.longlisted ?? 0) > 0 ? "Already Longlisted" : "Fast-Track Now"}</span>
                      </button>
                    </div>

                    {/* Button 3: Close or Reopen Window */}
                    {(() => {
                      const isWindowClosed = data?.challenge?.applicationsCloseAt
                        ? new Date(data.challenge.applicationsCloseAt).getTime() <= Date.now()
                        : false;
                      return (
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 flex flex-col justify-between">
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">
                              {isWindowClosed ? "3. Reopen Window (+21d)" : "3. Close Window Only"}
                            </span>
                            <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                              {isWindowClosed
                                ? "Re-extends the application deadline by 21 days so startups can submit proposals."
                                : "Instantly expires application deadline so Challenge Owner can run longlist cut-off."}
                            </p>
                          </div>
                          {isWindowClosed ? (
                            <button
                              onClick={handleReopenWindow}
                              disabled={actionLoading}
                              className="w-full mt-2 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                            >
                              {actionLoading ? <Loader2 size={13} className="animate-spin" /> : <Clock size={13} />}
                              <span>Reopen Window</span>
                            </button>
                          ) : (
                            <button
                              onClick={handleCloseWindow}
                              disabled={actionLoading}
                              className="w-full mt-2 py-2 bg-slate-700 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                            >
                              {actionLoading ? <Loader2 size={13} className="animate-spin" /> : <Clock size={13} />}
                              <span>Close Window</span>
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    {/* Button 4: Reset Demo Data (Danger Decision -> Red) */}
                    <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">4. Reset Demo Data</span>
                        <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                          Deletes only isDemo applications and their demo startups for this challenge.
                        </p>
                      </div>
                      <button
                        onClick={handleReset}
                        disabled={actionLoading || data?.aggregates?.demoCount === 0}
                        className="w-full mt-2 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                      >
                        {actionLoading ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
                        <span>Reset Demo Data</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
