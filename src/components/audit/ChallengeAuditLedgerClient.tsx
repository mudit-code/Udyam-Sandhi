"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { 
  Activity, 
  ArrowLeft, 
  Search, 
  CheckCircle2, 
  Clock, 
  RotateCcw, 
  X, 
  FileText, 
  ShieldCheck, 
  Star, 
  History, 
  ExternalLink,
  ChevronRight,
  Filter
} from "lucide-react";
import { TableRefreshButton } from "@/components/TableRefreshButton";

export interface AuditLogEntry {
  id: string;
  isMilestone: boolean;
  title: string;
  timestamp: string; // e.g. "Oct 10, 2026 • 09:30 AM"
  actorName: string;
  actorRole: string; // e.g. "Department Admin"
  description: string;
  metadata?: string;
  badge?: string;
}

export interface ChallengeAuditGroup {
  id: string;
  title: string;
  domain: string;
  status: string;
  ownerName: string;
  createdAt: string;
  latestEventTitle: string;
  latestEventTime: string;
  logs: AuditLogEntry[];
}

interface ChallengeAuditLedgerClientProps {
  challenges: ChallengeAuditGroup[];
}

export function ChallengeAuditLedgerClient({ challenges }: ChallengeAuditLedgerClientProps) {
  const [selectedChallenge, setSelectedChallenge] = useState<ChallengeAuditGroup | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "PUBLISHED" | "SANDBOX" | "EVALUATION">("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Dynamic pageSize based on viewport height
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

  // Reset to first page on search or filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedFilter, pageSize]);

  const counts = useMemo(() => {
    const published = challenges.filter(c => c.status.toLowerCase().includes("publish")).length;
    const sandbox = challenges.filter(c => c.status.toLowerCase().includes("sandbox") || c.status.toLowerCase().includes("pilot")).length;
    const evaluation = challenges.filter(c => c.status.toLowerCase().includes("eval") || c.status.toLowerCase().includes("review") || c.status.toLowerCase().includes("shortlist")).length;

    return {
      all: challenges.length,
      published,
      sandbox,
      evaluation,
    };
  }, [challenges]);

  const filteredChallenges = useMemo(() => {
    return challenges.filter(c => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = 
        c.title.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        c.ownerName.toLowerCase().includes(q) ||
        c.latestEventTitle.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      const s = c.status.toLowerCase();
      if (selectedFilter === "PUBLISHED") {
        return s.includes("publish");
      }
      if (selectedFilter === "SANDBOX") {
        return s.includes("sandbox") || s.includes("pilot");
      }
      if (selectedFilter === "EVALUATION") {
        return s.includes("eval") || s.includes("review") || s.includes("shortlist");
      }

      return true;
    });
  }, [challenges, searchQuery, selectedFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredChallenges.length / pageSize));
  const startIndex = filteredChallenges.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filteredChallenges.length);

  const paginatedChallenges = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredChallenges.slice(start, start + pageSize);
  }, [filteredChallenges, currentPage, pageSize]);

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("sandbox") || s.includes("pilot")) {
      return {
        label: "Active Sandbox",
        color: "bg-blue-50 text-blue-800 border-blue-200",
        dot: "bg-blue-500",
      };
    }
    if (s.includes("publish")) {
      return {
        label: "Published",
        color: "bg-emerald-50 text-emerald-800 border-emerald-200",
        dot: "bg-emerald-500",
      };
    }
    if (s.includes("eval") || s.includes("shortlist") || s.includes("review")) {
      return {
        label: "In Evaluation",
        color: "bg-amber-50 text-amber-800 border-amber-200",
        dot: "bg-amber-500",
      };
    }
    return {
      label: status,
      color: "bg-slate-50 text-slate-700 border-slate-200",
      dot: "bg-slate-400",
    };
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-4 sm:pb-6 max-w-7xl mx-auto w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden space-y-3 sm:space-y-4 animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between pb-2 border-b border-slate-200/80">
        <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
          <span>Activity Log</span>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            {challenges.length}
          </span>
        </h1>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* Minimal Tab Bar */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-600 self-start">
          <button
            type="button"
            onClick={() => setSelectedFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "ALL" 
                ? "bg-white text-slate-900 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            All <span className="opacity-70 ml-1">({counts.all})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("PUBLISHED")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "PUBLISHED" 
                ? "bg-white text-emerald-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Published <span className="opacity-70 ml-1">({counts.published})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("SANDBOX")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "SANDBOX" 
                ? "bg-white text-blue-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Active Sandbox <span className="opacity-70 ml-1">({counts.sandbox})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("EVALUATION")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "EVALUATION" 
                ? "bg-white text-amber-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            In Evaluation <span className="opacity-70 ml-1">({counts.evaluation})</span>
          </button>
        </div>

        {/* Right Controls: Refresh & Search Input */}
        <div className="flex items-center gap-2">
          <TableRefreshButton title="Fetch latest audit activity" />
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search audit ledger..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Clean Table Card: strictly fits within screen without page scrolling, only rows scroll internally */}
      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        
        {/* Table / List Header Row (Pinned) */}
        <div className="shrink-0 hidden md:grid md:grid-cols-[minmax(0,1fr)_130px_160px_180px_120px] gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
          <div>Challenge Statement</div>
          <div>Stage / Status</div>
          <div>Domain</div>
          <div>Latest Audit Event</div>
          <div className="text-right">Log History</div>
        </div>

        {/* Task List Items (Only this area scrolls) */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {paginatedChallenges.map(challenge => {
            const badge = getStatusBadge(challenge.status);
            const totalLogs = challenge.logs.length;
            const milestoneCount = challenge.logs.filter(l => l.isMilestone).length;

            return (
              <div 
                key={challenge.id} 
                className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_130px_160px_180px_120px] gap-2 md:gap-4 md:items-center cursor-pointer"
                onClick={() => setSelectedChallenge(challenge)}
              >
                {/* Title & Dot */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${badge.dot}`} />
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedChallenge(challenge);
                    }}
                    className="text-left font-medium text-slate-900 hover:text-blue-600 transition-colors text-sm truncate"
                    title={challenge.title}
                  >
                    {challenge.title}
                  </button>
                </div>

                {/* Status Pill */}
                <div className="flex items-center">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${badge.color}`}>
                    <span>{badge.label}</span>
                  </span>
                </div>

                {/* Domain / Sector */}
                <div className="flex items-center min-w-0 text-xs">
                  {challenge.domain ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px] border border-slate-200 truncate max-w-[145px]" title={challenge.domain}>
                      {challenge.domain}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-xs">—</span>
                  )}
                </div>

                {/* Latest Audit Event */}
                <div className="flex flex-col min-w-0 text-xs">
                  <span className="text-slate-800 font-medium truncate" title={challenge.latestEventTitle}>
                    {challenge.latestEventTitle}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {challenge.latestEventTime}
                  </span>
                </div>

                {/* Action Button: Opens Audit Trail */}
                <div className="flex items-center justify-end pt-1 md:pt-0">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedChallenge(challenge);
                    }}
                    className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-semibold px-3 py-1 rounded-lg transition-colors border border-slate-200 hover:border-blue-200 shadow-2xs"
                    title="View challenge audit trail from start to finish"
                  >
                    <History size={13} />
                    <span>Logs</span>
                    <span className="text-[10px] bg-white border border-slate-200 text-slate-600 px-1.5 py-0.2 rounded-full font-bold ml-0.5">
                      {totalLogs}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}

          {filteredChallenges.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 space-y-2 text-center">
              <p className="font-semibold text-slate-700 text-sm">No challenge audit records found</p>
              <p className="text-xs text-slate-400">
                {searchQuery 
                  ? "Try searching with different keywords." 
                  : "No audit trails match this filter category."}
              </p>
              {(searchQuery || selectedFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedFilter("ALL");
                  }}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer pt-1"
                >
                  Clear filter
                </button>
              )}
            </div>
          )}
        </div>

        {/* Bottom Pagination & Records Summary Bar (Pinned) */}
        <div className="shrink-0 px-5 py-3 border-t border-slate-200 bg-slate-50/90 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          <div className="text-xs text-slate-500 font-medium">
            {filteredChallenges.length > 0 ? (
              <span>Showing <span className="font-semibold text-slate-700">{startIndex}</span> to <span className="font-semibold text-slate-700">{endIndex}</span> of <span className="font-semibold text-slate-700">{filteredChallenges.length}</span> challenges</span>
            ) : (
              <span>0 of 0 challenges</span>
            )}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            <span className="text-xs text-slate-600 font-semibold bg-white px-2.5 py-1 rounded-md border border-slate-200">
              {filteredChallenges.length === 0 
                ? "0 of 0 challenges" 
                : `${endIndex} of ${filteredChallenges.length} challenges`}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1 || filteredChallenges.length === 0}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages || filteredChallenges.length === 0}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
              >
                Next
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Challenge Log History Modal: Chronological Start to End with Highlighted Milestones */}
      {selectedChallenge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-start bg-slate-50 shrink-0">
              <div className="space-y-1 min-w-0 pr-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 border border-blue-200 uppercase tracking-wider">
                    Audit Ledger
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {selectedChallenge.domain}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#10334A] truncate">
                  {selectedChallenge.title}
                </h3>
                <p className="text-xs text-slate-500">
                  Chronological log history from starting formulation to current state
                </p>
              </div>

              <button 
                onClick={() => setSelectedChallenge(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Summary Ribbon */}
            <div className="shrink-0 px-6 py-2.5 bg-slate-100/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-4">
                <span>Author: <strong className="text-slate-800">{selectedChallenge.ownerName}</strong></span>
                <span className="text-slate-300">•</span>
                <span>Initiated: <strong className="text-slate-800">{selectedChallenge.createdAt}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md border border-amber-200">
                  <Star size={11} className="fill-amber-500 text-amber-500" />
                  <span>{selectedChallenge.logs.filter(l => l.isMilestone).length} Key Milestones Highlighted</span>
                </span>
              </div>
            </div>

            {/* Timeline Stream: Start to End */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
              {selectedChallenge.logs.map((log, index) => {
                if (log.isMilestone) {
                  // VISIBLE HIGHLIGHTED MILESTONE ROW
                  return (
                    <div 
                      key={log.id} 
                      className="bg-amber-50/70 border-2 border-amber-300/80 rounded-xl p-4 shadow-xs transition-all relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between gap-3 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 bg-amber-200/90 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider">
                            <Star size={11} className="fill-amber-600 text-amber-700" />
                            <span>Milestone Event</span>
                          </span>
                          <span className="text-xs text-slate-500 font-semibold">
                            Step #{index + 1}
                          </span>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-slate-800 block">
                            {log.timestamp}
                          </span>
                        </div>
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-[#10334A] mb-1">
                        {log.title}
                      </h4>

                      <p className="text-xs text-slate-700 leading-relaxed mb-2 font-medium">
                        {log.description}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-200/60 text-xs">
                        <div className="text-slate-600">
                          Executed by: <strong className="text-slate-900">{log.actorName}</strong> ({log.actorRole})
                        </div>
                        {log.badge && (
                          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-200 px-2 py-0.5 rounded">
                            {log.badge}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }

                // NORMAL ACTIVITY ROW
                return (
                  <div 
                    key={log.id} 
                    className="bg-white border border-slate-200 rounded-xl p-3.5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-slate-300 shrink-0 mt-1 sm:mt-0" />
                      
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 text-xs">
                          {log.title}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate max-w-lg mt-0.5">
                          {log.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center sm:justify-end gap-3 shrink-0 text-slate-500 pl-5 sm:pl-0">
                      <span className="text-[11px] whitespace-nowrap">
                        {log.actorName} ({log.actorRole})
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-[11px] font-medium whitespace-nowrap text-slate-600">
                        {log.timestamp}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500 shrink-0">
              <span>{selectedChallenge.logs.length} sequential governance logs recorded</span>
              <button 
                onClick={() => setSelectedChallenge(null)}
                className="px-4 py-1.5 bg-[#10334A] hover:bg-[#1a4a6b] text-white font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Close Audit View
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
