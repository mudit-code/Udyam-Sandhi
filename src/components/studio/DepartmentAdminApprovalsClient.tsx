"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { 
  ShieldCheck, 
  UserCog, 
  Search, 
  CheckCircle2, 
  Clock, 
  RotateCcw, 
  CheckSquare, 
  Eye, 
  FileEdit,
  ArrowLeft,
  SlidersHorizontal
} from "lucide-react";
import { ChallengeManageModal } from "@/components/ChallengeManageModal";

export interface ChallengeItem {
  id: string;
  title: string;
  domain?: string | null;
  status: string;
  returnRemarks?: string | null;
  createdAt: string | Date;
  owner?: { id: string; name: string; email: string } | null;
}

interface DepartmentAdminApprovalsClientProps {
  challenges: ChallengeItem[];
  notice?: string;
}

export function DepartmentAdminApprovalsClient({
  challenges: initialChallenges,
  notice
}: DepartmentAdminApprovalsClientProps) {
  const [challenges] = useState<ChallengeItem[]>(initialChallenges);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "UNDER_REVIEW" | "REVISION" | "PUBLISHED">("ALL");
  const [manageChallengeId, setManageChallengeId] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Adjust page size dynamically based on viewport height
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

  // Reset to first page on search, filter, or pageSize changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedFilter, pageSize]);

  const counts = useMemo(() => {
    const pending = challenges.filter(c => (c.status || "").toUpperCase() === "UNDER_REVIEW").length;
    const revision = challenges.filter(c => {
      const s = (c.status || "").toUpperCase();
      return s === "RECEIVED_FOR_REVISION" || s.includes("REVISION") || (s === "DRAFT" && c.returnRemarks);
    }).length;
    const published = challenges.filter(c => (c.status || "").toUpperCase() === "PUBLISHED").length;

    return {
      all: challenges.length,
      pending,
      revision,
      published,
    };
  }, [challenges]);

  const filteredChallenges = useMemo(() => {
    return challenges.filter(challenge => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = 
        challenge.title?.toLowerCase().includes(q) ||
        challenge.domain?.toLowerCase().includes(q) ||
        challenge.owner?.name?.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      const s = (challenge.status || "").toUpperCase();
      if (selectedFilter === "UNDER_REVIEW") {
        return s === "UNDER_REVIEW";
      }
      if (selectedFilter === "REVISION") {
        return s === "RECEIVED_FOR_REVISION" || s.includes("REVISION") || (s === "DRAFT" && challenge.returnRemarks);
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
    if (s === 'RECEIVED_FOR_REVISION' || s.includes('REVISION') || (s === 'DRAFT' && returnRemarks)) {
      return { 
        label: 'Revisions',
        color: 'bg-amber-50 text-amber-800 border-amber-200', 
        dot: 'bg-amber-500',
        icon: <RotateCcw size={12} className="text-amber-600" /> 
      };
    }
    if (s === 'PUBLISHED') {
      return { 
        label: 'Published',
        color: 'bg-emerald-50 text-emerald-800 border-emerald-200', 
        dot: 'bg-emerald-500',
        icon: <CheckCircle2 size={12} className="text-emerald-600" /> 
      };
    }
    if (s === 'UNDER_REVIEW') {
      return { 
        label: 'Under Review',
        color: 'bg-blue-50 text-blue-800 border-blue-200', 
        dot: 'bg-blue-500',
        icon: <Clock size={12} className="text-blue-600" /> 
      };
    }
    return { 
      label: 'Draft',
      color: 'bg-slate-50 text-slate-700 border-slate-200', 
      dot: 'bg-slate-400',
      icon: <FileEdit size={12} className="text-slate-500" /> 
    };
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-4 sm:pb-6 max-w-7xl mx-auto w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden space-y-3 sm:space-y-4 animate-in fade-in duration-200">
      
      {/* Dynamic Action Confirmation Notices */}
      {notice === 'returned' && (
        <div className="shrink-0 bg-amber-50 border border-amber-200 rounded-xl p-3 sm:p-4 flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5 text-xs text-amber-900">
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <RotateCcw size={15} />
            </div>
            <div>
              <span className="font-bold">Challenge Returned for Revision:</span> Guidance has been dispatched to the Challenge Owner.
            </div>
          </div>
        </div>
      )}

      {notice === 'published' && (
        <div className="shrink-0 bg-emerald-50 border border-emerald-200 rounded-xl p-3 sm:p-4 flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5 text-xs text-emerald-900">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <CheckCircle2 size={15} />
            </div>
            <div>
              <span className="font-bold">Challenge Published to Registry:</span> Statutory compliance attested. Live for startup applications.
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
            <span>Challenge Approvals</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {challenges.length}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link 
            href="/roles/co" 
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#10334A] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border border-slate-200 shadow-2xs"
          >
            <UserCog size={15} />
            <span>Assigned Tasks (/roles/co)</span>
          </Link>
        </div>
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
            onClick={() => setSelectedFilter("UNDER_REVIEW")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "UNDER_REVIEW" 
                ? "bg-white text-blue-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Pending Review <span className="opacity-70 ml-1">({counts.pending})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("REVISION")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "REVISION" 
                ? "bg-white text-amber-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            With Author <span className="opacity-70 ml-1">({counts.revision})</span>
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
        </div>

        {/* Minimal Search Input */}
        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search challenges..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Clean Table Card: strictly fits within screen without page scrolling, only rows scroll internally */}
      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        
        {/* Table / List Header Row (Pinned) */}
        <div className="shrink-0 hidden md:grid md:grid-cols-[minmax(0,1fr)_130px_170px_100px_90px] gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
          <div>Challenge Statement</div>
          <div>Status</div>
          <div>Domain</div>
          <div>Created</div>
          <div className="text-right">Action</div>
        </div>

        {/* Task List Items (Only this area scrolls) */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {paginatedChallenges.map(challenge => {
            const statusConfig = getStatusConfig(challenge.status, challenge.returnRemarks);
            const isUnderReview = (challenge.status || "").toUpperCase() === "UNDER_REVIEW";
            const isRevision = (challenge.status || "").toUpperCase() === "RECEIVED_FOR_REVISION" || 
              (challenge.status || "").toUpperCase().includes("REVISION") || 
              ((challenge.status || "").toUpperCase() === "DRAFT" && challenge.returnRemarks);
            const isPublished = (challenge.status || "").toUpperCase() === "PUBLISHED";

            return (
              <div 
                key={challenge.id} 
                className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_130px_170px_100px_90px] gap-2 md:gap-4 md:items-center"
              >
                {/* Title & Dot */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${statusConfig.dot}`} />
                  
                  <Link
                    href={`/studio/${challenge.id}`}
                    className="text-left font-medium text-slate-900 hover:text-blue-600 transition-colors text-sm truncate"
                    title={challenge.title}
                  >
                    {challenge.title}
                  </Link>
                </div>

                {/* Status Pill */}
                <div className="flex items-center">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${statusConfig.color}`}>
                    {statusConfig.icon}
                    <span>{statusConfig.label}</span>
                  </span>
                </div>

                {/* Domain / Sector */}
                <div className="flex items-center min-w-0 text-xs">
                  {challenge.domain ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px] border border-slate-200 truncate max-w-[155px]" title={challenge.domain}>
                      {challenge.domain}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-xs">—</span>
                  )}
                </div>

                {/* Date */}
                <div className="text-xs text-slate-500 whitespace-nowrap">
                  {new Date(challenge.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end pt-1 md:pt-0">
                  {isUnderReview ? (
                    <Link 
                      href={`/studio/${challenge.id}/review`} 
                      className="inline-flex items-center gap-1 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold px-3 py-1 rounded-lg transition-colors shadow-2xs"
                    >
                      <CheckSquare size={12} />
                      <span>Review</span>
                    </Link>
                  ) : isRevision ? (
                    <Link 
                      href={`/studio/${challenge.id}`} 
                      className="inline-flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold px-3 py-1 rounded-lg transition-colors"
                    >
                      <Eye size={12} />
                      <span>Guidance</span>
                    </Link>
                  ) : isPublished ? (
                    <div className="flex items-center gap-1.5">
                      <button 
                        type="button"
                        onClick={() => setManageChallengeId(challenge.id)}
                        className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-[#10334A] border border-slate-200 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        <SlidersHorizontal size={12} />
                        <span>Manage</span>
                      </button>
                      <Link 
                        href={`/studio/${challenge.id}`} 
                        className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors border border-slate-200"
                        title="View Brief"
                      >
                        <Eye size={12} />
                        <span>Brief</span>
                      </Link>
                    </div>
                  ) : (
                    <Link 
                      href={`/studio/${challenge.id}`} 
                      className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-1 rounded-lg transition-colors border border-slate-200"
                    >
                      <Eye size={12} />
                      <span>Draft</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}

          {filteredChallenges.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 space-y-2 text-center">
              <p className="font-semibold text-slate-700 text-sm">No challenge statements found</p>
              <p className="text-xs text-slate-400">
                {searchQuery 
                  ? "Try searching with different keywords." 
                  : "No problem statements match this status filter."}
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
              <span>Showing <span className="font-semibold text-slate-700">{startIndex}</span> to <span className="font-semibold text-slate-700">{endIndex}</span> of <span className="font-semibold text-slate-700">{filteredChallenges.length}</span> records</span>
            ) : (
              <span>0 of 0 records</span>
            )}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            <span className="text-xs text-slate-600 font-semibold bg-white px-2.5 py-1 rounded-md border border-slate-200">
              {filteredChallenges.length === 0 
                ? "0 of 0 records" 
                : `${endIndex} of ${filteredChallenges.length} records`}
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

      {/* Challenge Governance Modal */}
      {manageChallengeId && (
        <ChallengeManageModal
          isOpen={true}
          challengeId={manageChallengeId}
          userRoles={["DEPARTMENT_ADMIN", "ADMIN", "CHALLENGE_OWNER"]}
          onClose={() => setManageChallengeId(null)}
          onSuccess={() => {
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}
