"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  FileText, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  AlertTriangle, 
  ShieldAlert, 
  Filter, 
  X, 
  Sparkles, 
  ListFilter, 
  Award, 
  ArrowRight, 
  Lock, 
  Check, 
  Loader2 
} from "lucide-react";
import { confirmLonglistAction } from "@/app/actions/application";
import { FastTrackLonglistButton } from "@/components/demo/FastTrackLonglistButton";

interface ApplicationsClientProps {
  applications: any[];
  user: any;
  isStartup: boolean;
  isChallengeOwner: boolean;
  challenges: any[];
  filterChallengeId?: string;
}

export function ApplicationsClient({
  applications,
  user,
  isStartup,
  isChallengeOwner,
  challenges,
  filterChallengeId,
}: ApplicationsClientProps) {
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(
    filterChallengeId || (challenges.length > 0 ? challenges[0].id : "")
  );
  const [isConfirmingLonglist, setIsConfirmingLonglist] = useState(false);
  const [longlistMessage, setLonglistMessage] = useState<string | null>(null);

  const selectedChallenge = challenges.find((c) => c.id === selectedChallengeId);

  // Filter applications by selected challenge for Challenge Owner
  const challengeApps = isChallengeOwner && selectedChallengeId
    ? applications.filter((a) => a.challengeId === selectedChallengeId)
    : applications;

  // Counts for tabs
  const tabCounts = {
    ALL: challengeApps.length,
    PENDING: challengeApps.filter((a) => a.status === "APPLICATION_SUBMITTED").length,
    NEEDS_CORRECTION: challengeApps.filter((a) => a.status === "NEEDS_CORRECTION").length,
    NOT_ELIGIBLE: challengeApps.filter((a) => a.status === "INELIGIBLE" || a.status === "NOT_ELIGIBLE").length,
    ELIGIBLE: challengeApps.filter((a) => a.status === "ELIGIBLE" || a.status === "LONGLISTED" || a.status === "NOT_ADVANCED").length,
  };

  const filteredApps = challengeApps.filter((app) => {
    if (activeTab === "ALL") return true;
    if (activeTab === "PENDING") return app.status === "APPLICATION_SUBMITTED";
    if (activeTab === "NEEDS_CORRECTION") return app.status === "NEEDS_CORRECTION";
    if (activeTab === "NOT_ELIGIBLE") return app.status === "INELIGIBLE" || app.status === "NOT_ELIGIBLE";
    if (activeTab === "ELIGIBLE") return app.status === "ELIGIBLE" || app.status === "LONGLISTED" || app.status === "NOT_ADVANCED";
    return true;
  });

  // Longlist Calculations for selected challenge
  const isWindowClosed = selectedChallenge?.applicationsCloseAt
    ? new Date(selectedChallenge.applicationsCloseAt) < new Date()
    : false;

  const hasPendingSubmissions = challengeApps.some((a) => a.status === "APPLICATION_SUBMITTED");
  const eligibleApps = challengeApps
    .filter((a) => a.status === "ELIGIBLE" || a.status === "LONGLISTED" || a.status === "NOT_ADVANCED")
    .sort((a, b) => {
      const ratingDiff = (b.approachFitRating || 0) - (a.approachFitRating || 0);
      if (ratingDiff !== 0) return ratingDiff;
      const dateA = a.firstSubmittedAt ? new Date(a.firstSubmittedAt).getTime() : 0;
      const dateB = b.firstSubmittedAt ? new Date(b.firstSubmittedAt).getTime() : 0;
      return dateA - dateB;
    });

  const N = selectedChallenge?.proposalsToEvaluate || 4;
  const isLonglistAlreadyConfirmed = challengeApps.some((a) => a.status === "LONGLISTED" || a.status === "NOT_ADVANCED");

  const handleConfirmLonglist = async () => {
    if (!selectedChallengeId) return;
    setIsConfirmingLonglist(true);
    setLonglistMessage(null);
    try {
      const res = await confirmLonglistAction(selectedChallengeId);
      setLonglistMessage(`Longlist confirmed successfully: Top ${res.longlisted} advanced to Stage 2 evaluations.`);
      window.location.reload();
    } catch (err: any) {
      setLonglistMessage(err.message || "Failed to confirm longlist");
      setIsConfirmingLonglist(false);
    }
  };

  const getStatusBadge = (app: any) => {
    if (isStartup) {
      switch (app.status) {
        case "APPLICATION_SUBMITTED":
          return {
            label: "Under review",
            color: "bg-blue-50 text-blue-700 border-blue-200",
            icon: <Clock size={14} className="text-blue-500" />,
            desc: "Your proposal is queued for eligibility verification by the Challenge Owner.",
          };
        case "NEEDS_CORRECTION":
          return {
            label: "Needs correction",
            color: "bg-amber-50 text-amber-800 border-amber-300",
            icon: <AlertTriangle size={14} className="text-amber-600" />,
            desc: app.eligibilityRemark
              ? `Reviewer feedback: "${app.eligibilityRemark}". Please click to edit and resubmit before close.`
              : "Reviewer requested documentation correction. Click to resubmit.",
          };
        case "INELIGIBLE":
        case "NOT_ELIGIBLE":
          return {
            label: "Not eligible",
            color: "bg-red-50 text-red-700 border-red-200",
            icon: <XCircle size={14} className="text-red-500" />,
            desc: app.eligibilityRemark
              ? `Reason: ${app.eligibilityRemark}`
              : "Does not meet published DPIIT or sector criteria.",
          };
        case "ELIGIBLE":
          return {
            label: "Eligible, waiting for the longlist",
            color: "bg-emerald-50 text-emerald-800 border-emerald-200",
            icon: <CheckCircle2 size={14} className="text-emerald-600" />,
            desc: "Eligibility verified. Awaiting final ranking and longlist selection after window closes.",
          };
        case "LONGLISTED":
          return {
            label: "Invited to Stage 2",
            color: "bg-slate-100 text-[#10334A] border-slate-300",
            icon: <Award size={14} className="text-[#10334A]" />,
            desc: "Ranked above the cut-off. Stage 2 submission opens soon.",
          };
        case "NOT_ADVANCED":
          return {
            label: "Eligible but not advanced",
            color: "bg-slate-100 text-slate-700 border-slate-300",
            icon: <Clock size={14} className="text-slate-500" />,
            desc: "Qualified as eligible, but ranked below the longlist cut-off limit.",
          };
        default:
          return {
            label: app.status.replace(/_/g, " "),
            color: "bg-slate-50 text-slate-700 border-slate-200",
            icon: <Clock size={14} className="text-slate-500" />,
            desc: "",
          };
      }
    }

    // Government / Challenge Owner View
    switch (app.status) {
      case "APPLICATION_SUBMITTED":
        return {
          label: "Pending Review",
          color: "bg-slate-100 text-slate-700 border-slate-200",
          icon: <Clock size={14} className="text-slate-500" />,
        };
      case "NEEDS_CORRECTION":
        return {
          label: "Needs Correction",
          color: "bg-amber-50 text-amber-800 border-amber-300",
          icon: <AlertTriangle size={14} className="text-amber-600" />,
        };
      case "INELIGIBLE":
      case "NOT_ELIGIBLE":
        return {
          label: "Not Eligible",
          color: "bg-red-50 text-red-700 border-red-200",
          icon: <XCircle size={14} className="text-red-500" />,
        };
      case "ELIGIBLE":
        return {
          label: "Eligible",
          color: "bg-emerald-50 text-emerald-700 border-emerald-200",
          icon: <CheckCircle2 size={14} className="text-emerald-600" />,
        };
      case "LONGLISTED":
        return {
          label: "Longlisted",
          color: "bg-slate-100 text-[#10334A] border-slate-300",
          icon: <Award size={14} className="text-[#10334A]" />,
        };
      case "NOT_ADVANCED":
        return {
          label: "Not Advanced",
          color: "bg-slate-100 text-slate-700 border-slate-300",
          icon: <Clock size={14} className="text-slate-500" />,
        };
      default:
        return {
          label: app.status.replace(/_/g, " "),
          color: "bg-slate-50 text-slate-700 border-slate-200",
          icon: <Clock size={14} className="text-slate-500" />,
        };
    }
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#10334A] flex items-center space-x-3">
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 border border-orange-100">
              <FileText size={24} />
            </div>
            <span>{isStartup ? "My Proposals & Status" : "Stage 1 Applications Inbox"}</span>
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1.5 ml-15">
            {isStartup
              ? "Track Stage 1 proposal review verdicts, requested corrections, and longlist selections."
              : "Review eligibility, assign 1–5 approach fit ratings, and confirm the Top-N longlist cut-off."}
          </p>
        </div>

        {/* Challenge selector for Challenge Owner if multiple challenges */}
        {isChallengeOwner && challenges.length > 1 && (
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-500 whitespace-nowrap">Challenge:</label>
            <select
              value={selectedChallengeId}
              onChange={(e) => setSelectedChallengeId(e.target.value)}
              className="text-xs font-bold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none"
            >
              {challenges.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Challenge Owner: Longlist Governance Panel */}
      {isChallengeOwner && selectedChallenge && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-[#10334A] px-2 py-0.5 rounded border border-slate-200">
                  Stage 1 Longlist Governance
                </span>
                {isLonglistAlreadyConfirmed && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                    Confirmed & Locked
                  </span>
                )}
              </div>
              <h2 className="text-base font-bold text-[#10334A] mt-1">
                {selectedChallenge.title}
              </h2>
            </div>

            <div className="text-xs text-slate-500">
              Cut-off places (N): <strong className="text-slate-900">{N}</strong> • Window:{" "}
              <strong className={isWindowClosed ? "text-red-700" : "text-emerald-700"}>
                {isWindowClosed ? "Closed" : "Open"}
              </strong>
            </div>
          </div>

          {longlistMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              <span>{longlistMessage}</span>
            </div>
          )}

          {/* Longlist Ranking & Cut-Off Table Preview */}
          {!isWindowClosed ? (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Clock size={18} className="text-amber-700 shrink-0" />
                <div>
                  <strong>Application Window Still Open.</strong> Longlist confirmation unlocks automatically once the application window closes.
                </div>
              </div>
              <FastTrackLonglistButton challengeId={selectedChallengeId} />
            </div>
          ) : isLonglistAlreadyConfirmed ? (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-emerald-700 shrink-0" />
                <div>
                  <strong>Longlist Confirmed.</strong> Top {Math.min(eligibleApps.length, N)} startups are locked in status <code>LONGLISTED</code> and ready for QCBS evaluation.
                </div>
              </div>
              <Link
                href={`/evaluations?challengeId=${selectedChallengeId}`}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors shrink-0 flex items-center gap-1.5 shadow-2xs"
              >
                <span>Go to Evaluation Desk</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-xs text-slate-600 leading-relaxed">
                Review all submitted applications. Applications are sorted by <strong>Approach Fit Rating</strong> (descending), ties broken by <strong>earlier submission date</strong>.
                {hasPendingSubmissions && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="font-bold text-red-600">
                      Warning: There are still {tabCounts.PENDING} application(s) pending review. You must decide all applications before confirming.
                    </span>
                    <FastTrackLonglistButton challengeId={selectedChallengeId} />
                  </div>
                )}
              </div>

              {eligibleApps.length > 0 && (
                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
                  <div className="bg-slate-50 p-3 font-bold text-slate-700 grid grid-cols-12 gap-2">
                    <span className="col-span-1">Rank</span>
                    <span className="col-span-5">Startup</span>
                    <span className="col-span-2 text-center">Fit Rating</span>
                    <span className="col-span-4 text-right">Cut-off Status</span>
                  </div>
                  {eligibleApps.map((app, index) => {
                    const isAboveCutoff = index < N;
                    const isCutoffLine = index === N - 1 && eligibleApps.length > N;
                    return (
                      <div key={app.id}>
                        <div
                          className={`p-3 grid grid-cols-12 gap-2 items-center ${
                            isAboveCutoff ? "bg-orange-50/40 font-semibold" : "bg-white text-slate-500"
                          }`}
                        >
                          <span className="col-span-1 font-mono">{index + 1}</span>
                          <span className="col-span-5 truncate text-slate-900">{app.startup.name}</span>
                          <span className="col-span-2 text-center">
                            <span className="bg-orange-100 text-orange-800 px-2 py-0.5 rounded font-black">
                              {app.approachFitRating ? `${app.approachFitRating}/5` : "Unrated"}
                            </span>
                          </span>
                          <span className="col-span-4 text-right">
                            {isAboveCutoff ? (
                              <span className="text-[#10334A] font-bold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                                Qualifies (Top {N})
                              </span>
                            ) : (
                              <span className="text-slate-400">Below Cut-off</span>
                            )}
                          </span>
                        </div>
                        {isCutoffLine && (
                          <div className="bg-red-500 text-white text-[10px] uppercase font-black tracking-widest text-center py-1">
                            --- Longlist Cut-Off Line (Max {N} Proposals) ---
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={handleConfirmLonglist}
                  disabled={hasPendingSubmissions || isConfirmingLonglist}
                  className="px-6 py-2.5 bg-[#10334A] hover:bg-slate-900 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer flex items-center gap-2"
                >
                  {isConfirmingLonglist ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Confirming Longlist...</span>
                    </>
                  ) : (
                    <>
                      <Award size={14} />
                      <span>Confirm Top-{N} Longlist & Lock Ratings</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter Tabs for Challenge Owner */}
      {isChallengeOwner && (
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          {[
            { id: "ALL", label: "All", count: tabCounts.ALL },
            { id: "PENDING", label: "Pending", count: tabCounts.PENDING },
            { id: "NEEDS_CORRECTION", label: "Needs Correction", count: tabCounts.NEEDS_CORRECTION },
            { id: "NOT_ELIGIBLE", label: "Not Eligible", count: tabCounts.NOT_ELIGIBLE },
            { id: "ELIGIBLE", label: "Eligible", count: tabCounts.ELIGIBLE },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#10334A] text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  activeTab === tab.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Applications List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredApps.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 flex flex-col items-center justify-center text-slate-400">
            <FileText size={48} className="mb-4 opacity-40 text-slate-400" />
            <p className="text-base font-bold text-slate-700">No applications in this view</p>
            <p className="text-xs text-slate-400 mt-1">
              {isStartup
                ? "You haven't submitted any Stage 1 proposals yet."
                : "No applications match the current filter selection."}
            </p>
          </div>
        ) : (
          filteredApps.map((app) => {
            const badge = getStatusBadge(app);
            const isCorrection = app.status === "NEEDS_CORRECTION";
            const targetUrl =
              isStartup && (app.status === "DRAFT" || isCorrection)
                ? `/applications/${app.id}/edit`
                : `/applications/${app.id}`;

            return (
              <div
                key={app.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-orange-300 transition-all p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.color}`}
                      >
                        {badge.icon}
                        <span>{badge.label}</span>
                      </span>

                      {app.isDemo && (
                        <span className="text-[10px] uppercase font-black bg-orange-100 text-orange-900 border border-orange-200 px-2 py-0.5 rounded font-mono">
                          DEMO
                        </span>
                      )}

                      {!isStartup && (
                        <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200">
                          {app.startup?.name}
                        </span>
                      )}

                      {isChallengeOwner && app.approachFitRating && (
                        <span className="text-xs font-bold text-orange-800 bg-orange-50 px-2.5 py-0.5 rounded-lg border border-orange-200">
                          Rating: {app.approachFitRating}/5
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-black text-[#10334A] truncate">
                      {app.challenge?.title}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {app.challenge?.department?.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      href={targetUrl}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs"
                    >
                      <span>
                        {isStartup && isCorrection
                          ? "Edit and Resubmit"
                          : isStartup && app.status === "DRAFT"
                          ? "Continue Draft"
                          : isChallengeOwner && app.status === "APPLICATION_SUBMITTED"
                          ? "Review Proposal"
                          : "View Proposal"}
                      </span>
                      <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>

                {/* Startup-Side Descriptive Status Message */}
                {isStartup && badge.desc && (
                  <div
                    className={`p-3.5 rounded-2xl text-xs ${
                      isCorrection
                        ? "bg-amber-50 border border-amber-300 text-amber-950"
                        : app.status === "LONGLISTED"
                        ? "bg-slate-100 border border-slate-200 text-[#10334A] font-bold"
                        : "bg-slate-50 border border-slate-200/80 text-slate-600"
                    }`}
                  >
                    <p className="leading-relaxed">{badge.desc}</p>
                    {app.status === "LONGLISTED" && (
                      <div className="mt-2 pt-2 border-t border-slate-200 text-[#10334A] text-[11px] font-semibold flex items-center gap-1.5">
                        <Sparkles size={14} className="text-orange-600" />
                        <span>Stage 2 submission opens soon. You will receive notification when the bid form is active.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
