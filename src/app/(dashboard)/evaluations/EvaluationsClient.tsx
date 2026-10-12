"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  FileCheck, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Search, 
  Sparkles, 
  Award, 
  ArrowRight, 
  Eye, 
  Presentation,
  ExternalLink,
  FileCode,
  Calendar,
  GitCompare,
  RotateCcw,
  SlidersHorizontal,
  Download
} from "lucide-react";
import { CompareSelectionUI } from "./CompareSelectionUI";

interface EvaluationsClientProps {
  assignments: any[];
  user: any;
  challenges: any[];
  filterChallengeId?: string;
  pendingIntakeApps: any[];
}

export function EvaluationsClient({
  assignments,
  user,
  challenges,
  filterChallengeId,
  pendingIntakeApps,
}: EvaluationsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(
    filterChallengeId ||
    challenges.find((c) => assignments.some((a) => a.application?.challengeId === c.id))?.id ||
    (challenges.length > 0 ? challenges[0].id : "ALL")
  );
  const [showCompare, setShowCompare] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Dynamic pageSize based on viewport height to fit strictly in view without outer scrolling
  useEffect(() => {
    const updatePageSize = () => {
      const h = window.innerHeight;
      if (h > 1050) {
        setPageSize(12);
      } else if (h > 900) {
        setPageSize(10);
      } else if (h > 720) {
        setPageSize(8);
      } else {
        setPageSize(6);
      }
    };
    updatePageSize();
    window.addEventListener("resize", updatePageSize);
    return () => window.removeEventListener("resize", updatePageSize);
  }, []);

  // Reset to first page on search, filter, or challenge change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTab, selectedChallengeId, pageSize]);

  // Filter assignments by selected challenge
  const challengeAssignments = useMemo(() => {
    if (!selectedChallengeId || selectedChallengeId === "ALL") {
      return assignments;
    }
    return assignments.filter((a) => a.application?.challengeId === selectedChallengeId);
  }, [assignments, selectedChallengeId]);

  // Tab counts
  const tabCounts = useMemo(() => {
    return {
      ALL: challengeAssignments.length,
      PENDING: challengeAssignments.filter((a) => !a.submitted && !a.conflictDeclared).length,
      COMPLETED: challengeAssignments.filter((a) => a.submitted).length,
      CONFLICT: challengeAssignments.filter((a) => a.conflictDeclared).length,
    };
  }, [challengeAssignments]);

  // Filter by query and tab
  const filteredAssignments = useMemo(() => {
    return challengeAssignments.filter((a) => {
      const q = searchQuery.toLowerCase();
      const sName = a.application?.startup?.name?.toLowerCase() || "";
      const cTitle = a.application?.challenge?.title?.toLowerCase() || "";
      const deptName = a.application?.challenge?.department?.name?.toLowerCase() || "";

      if (searchQuery && !sName.includes(q) && !cTitle.includes(q) && !deptName.includes(q)) {
        return false;
      }

      if (activeTab === "ALL") return true;
      if (activeTab === "PENDING") return !a.submitted && !a.conflictDeclared;
      if (activeTab === "COMPLETED") return a.submitted;
      if (activeTab === "CONFLICT") return a.conflictDeclared;
      return true;
    });
  }, [challengeAssignments, searchQuery, activeTab]);

  const totalPages = Math.max(1, Math.ceil(filteredAssignments.length / pageSize));
  const startIndex = filteredAssignments.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filteredAssignments.length);

  const paginatedAssignments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAssignments.slice(start, start + pageSize);
  }, [filteredAssignments, currentPage, pageSize]);

  // Parse Stage 2 attachments
  const getStage2Info = (app: any) => {
    let deck: string | null = null;
    let demo: string | null = null;
    let specs: string | null = null;
    let trial: string | null = null;

    if (Array.isArray(app?.attachmentPaths)) {
      for (const p of app.attachmentPaths) {
        if (typeof p === "string") {
          if (p.startsWith("STAGE2_DECK:")) deck = p.replace("STAGE2_DECK:", "");
          else if (p.startsWith("STAGE2_DEMO:")) demo = p.replace("STAGE2_DEMO:", "");
          else if (p.startsWith("STAGE2_SPECS:")) specs = p.replace("STAGE2_SPECS:", "");
          else if (p.startsWith("STAGE2_TRIAL:")) trial = p.replace("STAGE2_TRIAL:", "");
        }
      }
    }

    if (app?.pilotReadiness) {
      try {
        const parsed = JSON.parse(app.pilotReadiness);
        if (parsed.deckUrl && !deck) deck = parsed.deckUrl;
        if (parsed.demoUrl && !demo) demo = parsed.demoUrl;
        if (parsed.specsUrl && !specs) specs = parsed.specsUrl;
        if (parsed.trialPlan && !trial) trial = parsed.trialPlan;
      } catch (_) {}
    }

    const hasStage2 = Boolean(deck || demo || specs || trial || app?.status === "STAGE2_SUBMITTED");
    return { deck, demo, specs, trial, hasStage2 };
  };

  const getScoreInfo = (assignment: any) => {
    if (!assignment.scores || assignment.scores.length === 0) return null;
    const total = assignment.scores.reduce((sum: number, s: any) => sum + (s.score || 0), 0);
    return Math.round(total / assignment.scores.length);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-4 sm:pb-6 max-w-7xl mx-auto w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden space-y-3 sm:space-y-4 animate-in fade-in duration-200">
      
      {/* Pinned Top Header */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
            <span className="flex items-center gap-2">
              <FileCheck size={22} className="text-[#F28832]" />
              <span>Evaluation Desk (Stage 2)</span>
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {challengeAssignments.length}
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Score longlisted startup proposals across published technical architecture, prototype demo, and QCBS criteria rubrics.
          </p>
        </div>

        {/* Challenge selector dropdown & compare toggle */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {challenges.length > 0 && (
            <div className="flex items-center gap-1.5">
              <label className="text-xs font-bold text-slate-500 whitespace-nowrap">Challenge:</label>
              <select
                value={selectedChallengeId}
                onChange={(e) => setSelectedChallengeId(e.target.value)}
                className="text-xs font-bold px-3 py-1.5 bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none text-slate-800 shadow-2xs max-w-[240px] truncate"
              >
                {challenges.length > 1 && (
                  <option value="ALL">All Challenges ({assignments.length})</option>
                )}
                {challenges.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowCompare(!showCompare)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-2xs cursor-pointer ${
              showCompare
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <GitCompare size={13} />
            <span>Compare</span>
          </button>
        </div>
      </div>

      {/* Compare Drawer / Widget if active */}
      {showCompare && (
        <div className="shrink-0 animate-in fade-in slide-in-from-top-2 duration-150">
          <CompareSelectionUI assignments={challengeAssignments} />
        </div>
      )}

      {/* Pending Intake Banner if some applications in intake still need longlisting */}
      {challengeAssignments.length === 0 && pendingIntakeApps.length > 0 && (
        <div className="shrink-0 bg-amber-50 border border-amber-200 rounded-xl p-3.5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <Clock size={16} className="text-amber-700 shrink-0" />
            <div className="text-amber-950">
              <strong>{pendingIntakeApps.length} Submissions Awaiting Longlist</strong>: Submissions first arrive in the Applications Inbox. Once confirmed by cut-off or auto-checked, they will appear here.
            </div>
          </div>
          <Link
            href={`/applications?challengeId=${selectedChallengeId}`}
            className="shrink-0 px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg text-xs transition-colors shadow-2xs flex items-center gap-1"
          >
            <span>Open Applications Inbox</span>
            <ArrowRight size={12} />
          </Link>
        </div>
      )}

      {/* Filter Tabs & Search Bar */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* Minimal Tab Bar */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-600 self-start overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setActiveTab("ALL")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "ALL" 
                ? "bg-white text-slate-900 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            All <span className="opacity-70 ml-1">({tabCounts.ALL})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("PENDING")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "PENDING" 
                ? "bg-white text-amber-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Pending Scoring <span className="opacity-70 ml-1">({tabCounts.PENDING})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("COMPLETED")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "COMPLETED" 
                ? "bg-white text-emerald-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Completed <span className="opacity-70 ml-1">({tabCounts.COMPLETED})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("CONFLICT")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "CONFLICT" 
                ? "bg-white text-red-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Conflict Declared <span className="opacity-70 ml-1">({tabCounts.CONFLICT})</span>
          </button>
        </div>

        {/* Minimal Search Input */}
        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search proposals, startups..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>
      </div>

      {/* Clean Table Card: strictly fits within screen without page scrolling, only rows scroll internally */}
      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        
        {/* Table Header Row (Pinned) */}
        <div className="shrink-0 hidden md:grid md:grid-cols-[minmax(0,1.7fr)_minmax(0,1.5fr)_100px_140px_100px_130px] gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
          <div>Startup &amp; Proposal</div>
          <div>Stage 2 Technical Dossier</div>
          <div>Stage 1 Fit</div>
          <div>Evaluation Status</div>
          <div>Score</div>
          <div className="text-right">Action</div>
        </div>

        {/* Evaluations Scroll Area */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {filteredAssignments.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center text-slate-400 my-auto">
              <FileCheck size={36} className="mb-3 text-slate-300 stroke-[1.5]" />
              <p className="text-sm font-semibold text-slate-600">No evaluation assignments in this view</p>
              <p className="text-xs text-slate-400 mt-1">
                Proposals appear here once longlisted from the Applications Inbox.
              </p>
            </div>
          ) : (
            paginatedAssignments.map((a) => {
              const app = a.application;
              const s2 = getStage2Info(app);
              const avgScore = getScoreInfo(a);

              return (
                <div 
                  key={a.id} 
                  className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-[minmax(0,1.7fr)_minmax(0,1.5fr)_100px_140px_100px_130px] gap-2 md:gap-4 md:items-center"
                >
                  {/* Startup & Proposal Title */}
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span 
                      className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${
                        a.conflictDeclared 
                          ? "bg-red-500" 
                          : a.submitted 
                          ? "bg-emerald-500" 
                          : "bg-amber-500"
                      }`} 
                    />
                    
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/evaluations/${a.id}`}
                          className="font-bold text-slate-900 hover:text-orange-600 transition-colors text-sm truncate"
                          title={app?.startup?.name || "Startup Proposal"}
                        >
                          {app?.startup?.name || "Startup Proposal"}
                        </Link>
                        {app?.isDemo && (
                          <span className="text-[9px] uppercase font-bold bg-orange-100 text-orange-800 border border-orange-200 px-1.5 py-0.2 rounded font-mono shrink-0">
                            DEMO
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-500 truncate mt-0.5" title={app?.challenge?.title}>
                        {app?.challenge?.title || "Challenge Statement"}
                      </div>

                      <div className="text-[11px] text-slate-400 truncate mt-0.5 font-mono">
                        Assignment: {a.id.slice(0, 8)}... &bull; DPIIT: {app?.startup?.dpiitNumber || "Verified"}
                      </div>
                    </div>
                  </div>

                  {/* Stage 2 Technical Dossier Attachments */}
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {s2.hasStage2 ? (
                      <>
                        {s2.deck && (
                          <span 
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200"
                            title={`Pitch Deck: ${s2.deck}`}
                          >
                            <Presentation size={11} className="text-purple-600" />
                            <span>Pitch Deck</span>
                          </span>
                        )}
                        {s2.demo && (
                          <a
                            href={s2.demo.startsWith("http") ? s2.demo : "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 transition-colors"
                            title={`Demo Link: ${s2.demo}`}
                          >
                            <ExternalLink size={11} className="text-blue-600" />
                            <span>Demo Video</span>
                          </a>
                        )}
                        {s2.specs && (
                          <span 
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200"
                            title={`Specs: ${s2.specs}`}
                          >
                            <FileCode size={11} className="text-slate-600" />
                            <span>Specs</span>
                          </span>
                        )}
                        {s2.trial && (
                          <span 
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200"
                            title={`Trial Plan: ${s2.trial}`}
                          >
                            <Calendar size={11} className="text-emerald-600" />
                            <span>90d Plan</span>
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-slate-400 text-xs italic">
                        Stage 1 Proposal Content
                      </span>
                    )}
                  </div>

                  {/* Stage 1 Fit Rating */}
                  <div className="flex items-center text-xs">
                    {app?.approachFitRating ? (
                      <span className="inline-flex items-center gap-1 font-bold bg-orange-50 text-orange-800 border border-orange-200 px-2 py-0.5 rounded-md">
                        ★ {app.approachFitRating}/5
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </div>

                  {/* Evaluation Status */}
                  <div className="flex items-center">
                    <span 
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                        a.conflictDeclared
                          ? "bg-red-50 text-red-700 border-red-200"
                          : a.submitted
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {a.conflictDeclared ? (
                        <AlertTriangle size={12} className="text-red-500" />
                      ) : a.submitted ? (
                        <CheckCircle2 size={12} className="text-emerald-500" />
                      ) : (
                        <Clock size={12} className="text-amber-500" />
                      )}
                      <span>
                        {a.conflictDeclared
                          ? "Conflict Declared"
                          : a.submitted
                          ? "Completed"
                          : "Pending Scoring"}
                      </span>
                    </span>
                  </div>

                  {/* Score */}
                  <div className="flex items-center text-xs">
                    {avgScore !== null ? (
                      <span className="font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md text-xs">
                        {avgScore} / 100
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs font-mono">—</span>
                    )}
                  </div>

                  {/* Action Button */}
                  <div className="flex items-center justify-end pt-1 md:pt-0">
                    <Link
                      href={`/evaluations/${a.id}`}
                      className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-2xs ${
                        a.submitted
                          ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                          : "bg-[#10334A] hover:bg-slate-900 text-white"
                      }`}
                    >
                      {a.submitted ? (
                        <>
                          <Eye size={12} />
                          <span>Scorecard</span>
                        </>
                      ) : (
                        <>
                          <span>Evaluate</span>
                          <ChevronRight size={12} />
                        </>
                      )}
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pinned Pagination Footer */}
        <div className="shrink-0 px-5 py-3 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-700">{startIndex}</span> to{" "}
            <span className="font-semibold text-slate-700">{endIndex}</span> of{" "}
            <span className="font-semibold text-slate-700">{filteredAssignments.length}</span> proposals
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium cursor-pointer"
            >
              Previous
            </button>
            
            <div className="px-2 text-slate-600 font-semibold">
              Page {currentPage} of {totalPages}
            </div>

            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
