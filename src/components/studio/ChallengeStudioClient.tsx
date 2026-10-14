"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { 
  Flag,
  Plus,
  Search, 
  CheckCircle2, 
  Clock, 
  RotateCcw, 
  FileEdit,
  Eye, 
  ArrowRight,
  AlertCircle
} from "lucide-react";
import { TableRefreshButton } from "@/components/TableRefreshButton";

export interface ChallengeItem {
  id: string;
  title: string;
  domain?: string | null;
  status: string;
  returnRemarks?: string | null;
  createdAt: string | Date;
  owner?: { id: string; name: string; email: string } | null;
}

interface ChallengeStudioClientProps {
  challenges: ChallengeItem[];
  isOwner?: boolean;
}

export function ChallengeStudioClient({
  challenges: initialChallenges,
  isOwner = true,
}: ChallengeStudioClientProps) {
  const [challenges, setChallenges] = useState<ChallengeItem[]>(initialChallenges);

  useEffect(() => {
    setChallenges(initialChallenges);
  }, [initialChallenges]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "DRAFT" | "UNDER_REVIEW" | "REVISION" | "PUBLISHED">("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Dynamic pageSize based on viewport height to fit strictly within view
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
    const drafts = challenges.filter(c => {
      const s = (c.status || "").toUpperCase();
      return s === "DRAFT" && !c.returnRemarks;
    }).length;

    const underReview = challenges.filter(c => {
      const s = (c.status || "").toUpperCase();
      return s === "UNDER_REVIEW";
    }).length;

    const revision = challenges.filter(c => {
      const s = (c.status || "").toUpperCase();
      return s === "RECEIVED_FOR_REVISION" || s.includes("REVISION") || (s === "DRAFT" && c.returnRemarks);
    }).length;

    const published = challenges.filter(c => {
      const s = (c.status || "").toUpperCase();
      return s === "PUBLISHED";
    }).length;

    return {
      all: challenges.length,
      drafts,
      underReview,
      revision,
      published,
    };
  }, [challenges]);

  const filteredChallenges = useMemo(() => {
    return challenges.filter(c => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = 
        c.title?.toLowerCase().includes(q) ||
        c.domain?.toLowerCase().includes(q) ||
        c.owner?.name?.toLowerCase().includes(q);

      if (searchQuery && !matchesSearch) return false;

      const s = (c.status || "").toUpperCase();
      if (selectedFilter === "DRAFT") {
        return s === "DRAFT" && !c.returnRemarks;
      }
      if (selectedFilter === "UNDER_REVIEW") {
        return s === "UNDER_REVIEW";
      }
      if (selectedFilter === "REVISION") {
        return s === "RECEIVED_FOR_REVISION" || s.includes("REVISION") || (s === "DRAFT" && c.returnRemarks);
      }
      if (selectedFilter === "PUBLISHED") {
        return s === "PUBLISHED";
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

  const getStatusConfig = (status: string, returnRemarks?: string | null) => {
    const s = (status || "").toUpperCase();
    if (s === "RECEIVED_FOR_REVISION" || s.includes("REVISION") || (s === "DRAFT" && returnRemarks)) {
      return { 
        label: "Revision Needed",
        color: "bg-amber-50 text-amber-800 border-amber-200", 
        dot: "bg-amber-500",
        icon: <RotateCcw size={12} className="text-amber-600" /> 
      };
    }
    if (s === "PUBLISHED") {
      return { 
        label: "Published",
        color: "bg-emerald-50 text-emerald-800 border-emerald-200", 
        dot: "bg-emerald-500",
        icon: <CheckCircle2 size={12} className="text-emerald-600" /> 
      };
    }
    if (s === "UNDER_REVIEW") {
      return { 
        label: "Under Review",
        color: "bg-blue-50 text-blue-800 border-blue-200", 
        dot: "bg-blue-500",
        icon: <Clock size={12} className="text-blue-600" /> 
      };
    }
    return { 
      label: "Draft",
      color: "bg-slate-100 text-slate-700 border-slate-200", 
      dot: "bg-slate-400",
      icon: <FileEdit size={12} className="text-slate-500" /> 
    };
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-4 sm:pb-6 max-w-7xl mx-auto w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden space-y-3 sm:space-y-4 animate-in fade-in duration-200">
      
      {/* Pinned Top Header */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
            <span className="flex items-center gap-2">
              <Flag size={22} className="text-[#F28832]" />
              <span>Challenge Studio</span>
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {challenges.length}
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Draft, review, and formulate government problem statements for DPIIT innovation sandboxes.
          </p>
        </div>

        {isOwner && (
          <div className="flex items-center gap-2">
            <Link 
              href="/studio/new" 
              className="inline-flex items-center gap-1.5 bg-[#F28832] hover:bg-[#e07722] text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Plus size={16} />
              <span>Draft New Challenge</span>
            </Link>
          </div>
        )}
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* Minimal Tab Bar */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-600 self-start overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setSelectedFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              selectedFilter === "ALL" 
                ? "bg-white text-slate-900 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            All <span className="opacity-70 ml-1">({counts.all})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("DRAFT")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              selectedFilter === "DRAFT" 
                ? "bg-white text-slate-900 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Drafts <span className="opacity-70 ml-1">({counts.drafts})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("UNDER_REVIEW")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              selectedFilter === "UNDER_REVIEW" 
                ? "bg-white text-blue-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Under Review <span className="opacity-70 ml-1">({counts.underReview})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("REVISION")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              selectedFilter === "REVISION" 
                ? "bg-white text-amber-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Revisions <span className="opacity-70 ml-1">({counts.revision})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("PUBLISHED")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              selectedFilter === "PUBLISHED" 
                ? "bg-white text-emerald-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Published <span className="opacity-70 ml-1">({counts.published})</span>
          </button>
        </div>

        {/* Right Controls: Refresh & Search Input */}
        <div className="flex items-center gap-2">
          <TableRefreshButton title="Fetch latest challenges" />
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search challenges, domain..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Clean Table Card: strictly fits within screen without page scrolling, only rows scroll internally */}
      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        
        {/* Table / List Header Row (Pinned) */}
        <div className="shrink-0 hidden md:grid md:grid-cols-[minmax(0,1.8fr)_140px_150px_110px_110px] gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
          <div>Challenge Statement</div>
          <div>Domain / Sector</div>
          <div>Status</div>
          <div>Created</div>
          <div className="text-right">Action</div>
        </div>

        {/* Challenge Items Scroll Area */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {filteredChallenges.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center text-slate-400 my-auto">
              <Flag size={36} className="mb-3 text-slate-300 stroke-[1.5]" />
              <p className="text-sm font-semibold text-slate-600">No challenges found</p>
              <p className="text-xs text-slate-400 mt-1">Try adjusting your search query or selected filter tab.</p>
            </div>
          ) : (
            paginatedChallenges.map((challenge) => {
              const statusConfig = getStatusConfig(challenge.status, challenge.returnRemarks);
              const isRevision = (challenge.status || "").toUpperCase() === "RECEIVED_FOR_REVISION" || 
                (challenge.status || "").toUpperCase().includes("REVISION") || 
                ((challenge.status || "").toUpperCase() === "DRAFT" && challenge.returnRemarks);
              const isDraft = (challenge.status || "").toUpperCase() === "DRAFT" && !challenge.returnRemarks;
              const isUnderReview = (challenge.status || "").toUpperCase() === "UNDER_REVIEW";
              const isPublished = (challenge.status || "").toUpperCase() === "PUBLISHED";

              return (
                <div 
                  key={challenge.id} 
                  className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-[minmax(0,1.8fr)_140px_150px_110px_110px] gap-2 md:gap-4 md:items-center"
                >
                  {/* Topic Title, Dot & Snippet */}
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${statusConfig.dot}`} />
                    
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/studio/${challenge.id}`}
                        className="text-left font-bold text-slate-900 hover:text-orange-600 transition-colors text-sm truncate block"
                        title={challenge.title}
                      >
                        {challenge.title}
                      </Link>
                      {challenge.returnRemarks ? (
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50/90 border border-amber-200/80 px-2.5 py-0.5 rounded-md inline-flex max-w-full truncate" title={challenge.returnRemarks}>
                          <AlertCircle size={12} className="text-amber-600 shrink-0" />
                          <span className="font-semibold shrink-0">Approver guidance:</span>
                          <span className="truncate">&ldquo;{challenge.returnRemarks}&rdquo;</span>
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          ID: <span className="font-mono">{challenge.id.slice(0, 10)}...</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Domain / Sector */}
                  <div className="flex items-center min-w-0 text-xs">
                    {challenge.domain ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px] border border-slate-200 truncate max-w-[130px]" title={challenge.domain}>
                        {challenge.domain}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </div>

                  {/* Status Pill */}
                  <div className="flex items-center">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${statusConfig.color}`}>
                      {statusConfig.icon}
                      <span>{statusConfig.label}</span>
                    </span>
                  </div>

                  {/* Created Date */}
                  <div className="text-xs text-slate-500 whitespace-nowrap">
                    {new Date(challenge.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>

                  {/* Action Button */}
                  <div className="flex items-center justify-end pt-1 md:pt-0">
                    {isRevision ? (
                      <Link 
                        href={`/studio/${challenge.id}`} 
                        className="inline-flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-2xs"
                      >
                        <RotateCcw size={12} />
                        <span>Revise PS</span>
                      </Link>
                    ) : isDraft ? (
                      <Link 
                        href={`/studio/${challenge.id}`} 
                        className="inline-flex items-center gap-1 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-2xs"
                      >
                        <FileEdit size={12} />
                        <span>Edit Draft</span>
                      </Link>
                    ) : isUnderReview ? (
                      <Link 
                        href={`/studio/${challenge.id}`} 
                        className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <Eye size={12} />
                        <span>View PS</span>
                      </Link>
                    ) : (
                      <Link 
                        href={`/applications?challengeId=${challenge.id}`} 
                        className="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-2xs"
                      >
                        <span>Assess</span>
                        <ArrowRight size={12} />
                      </Link>
                    )}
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
            <span className="font-semibold text-slate-700">{filteredChallenges.length}</span> challenges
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
