"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { 
  Search, 
  ArrowRight, 
  IndianRupee, 
  Building2, 
  CheckCircle2, 
  FileEdit, 
  CircleDot,
  Compass
} from "lucide-react";
import { TableRefreshButton } from "@/components/TableRefreshButton";

export interface DiscoveryChallengeItem {
  id: string;
  title: string;
  departmentName: string;
  budgetCeiling: number | null;
  tags: string[];
  status: "NOT_APPLIED" | "DRAFT" | "APPLIED" | "CLOSED";
  statusLabel: string;
  statusClass: string;
  actionLabel: string;
  dotColor: string;
}

interface DiscoveryClientProps {
  initialChallenges: DiscoveryChallengeItem[];
  isStartup?: boolean;
}

export function DiscoveryClient({ initialChallenges, isStartup = false }: DiscoveryClientProps) {
  const [challenges, setChallenges] = useState<DiscoveryChallengeItem[]>(initialChallenges);

  useEffect(() => {
    setChallenges(initialChallenges);
  }, [initialChallenges]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "NOT_APPLIED" | "APPLIED" | "DRAFT" | "CLOSED">("ALL");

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
    const notApplied = challenges.filter(c => c.status === "NOT_APPLIED").length;
    const applied = challenges.filter(c => c.status === "APPLIED").length;
    const draft = challenges.filter(c => c.status === "DRAFT").length;
    const closed = challenges.filter(c => c.status === "CLOSED").length;

    return {
      all: challenges.length,
      notApplied,
      applied,
      draft,
      closed,
    };
  }, [challenges]);

  const filteredChallenges = useMemo(() => {
    return challenges.filter(c => {
      const q = searchQuery.toLowerCase().trim();
      const titleMatch = c.title?.toLowerCase().includes(q);
      const deptMatch = c.departmentName?.toLowerCase().includes(q);
      const tagsMatch = c.tags?.some(t => t.toLowerCase().includes(q));

      if (searchQuery && !titleMatch && !deptMatch && !tagsMatch) {
        return false;
      }

      if (selectedFilter === "NOT_APPLIED") return c.status === "NOT_APPLIED";
      if (selectedFilter === "APPLIED") return c.status === "APPLIED";
      if (selectedFilter === "DRAFT") return c.status === "DRAFT";
      if (selectedFilter === "CLOSED") return c.status === "CLOSED";

      return true;
    });
  }, [challenges, searchQuery, selectedFilter]);

  const totalPages = Math.ceil(filteredChallenges.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredChallenges.length);
  const paginatedChallenges = filteredChallenges.slice(startIndex, endIndex);

  const getStatusIcon = (status: DiscoveryChallengeItem["status"]) => {
    switch (status) {
      case "APPLIED":
        return <CheckCircle2 size={12} className="text-emerald-600" />;
      case "DRAFT":
        return <FileEdit size={12} className="text-amber-600" />;
      case "CLOSED":
        return <CircleDot size={12} className="text-slate-400" />;
      case "NOT_APPLIED":
      default:
        return <CircleDot size={12} className="text-slate-400" />;
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] p-4 sm:p-6 flex flex-col overflow-hidden max-w-[1600px] mx-auto animate-in fade-in duration-300">
      
      {/* Top Header Row with Title */}
      <div className="shrink-0 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight">
            Challenges
          </h1>
          <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold rounded-full bg-slate-100 text-slate-600 border border-slate-200">
            {challenges.length}
          </span>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="shrink-0 mb-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Minimal Pill Filters */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs text-slate-600 overflow-x-auto">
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
            onClick={() => setSelectedFilter("NOT_APPLIED")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              selectedFilter === "NOT_APPLIED" 
                ? "bg-white text-slate-900 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            {isStartup ? "Not Applied" : "Open"} <span className="opacity-70 ml-1">({counts.notApplied})</span>
          </button>
          {counts.applied > 0 && (
            <button
              type="button"
              onClick={() => setSelectedFilter("APPLIED")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                selectedFilter === "APPLIED" 
                  ? "bg-white text-emerald-800 shadow-xs font-semibold" 
                  : "hover:text-slate-900"
              }`}
            >
              Applied <span className="opacity-70 ml-1">({counts.applied})</span>
            </button>
          )}
          {counts.draft > 0 && (
            <button
              type="button"
              onClick={() => setSelectedFilter("DRAFT")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                selectedFilter === "DRAFT" 
                  ? "bg-white text-amber-800 shadow-xs font-semibold" 
                  : "hover:text-slate-900"
              }`}
            >
              Draft <span className="opacity-70 ml-1">({counts.draft})</span>
            </button>
          )}
          {counts.closed > 0 && (
            <button
              type="button"
              onClick={() => setSelectedFilter("CLOSED")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                selectedFilter === "CLOSED" 
                  ? "bg-white text-slate-600 shadow-xs font-semibold" 
                  : "hover:text-slate-900"
              }`}
            >
              Closed <span className="opacity-70 ml-1">({counts.closed})</span>
            </button>
          )}
        </div>

        {/* Right Controls: Refresh & Search Input */}
        <div className="flex items-center gap-2">
          <TableRefreshButton title="Fetch latest challenges" />
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search challenges, topics, tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Clean Table Card */}
      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        
        {/* Table Header Row (Pinned) */}
        <div className="shrink-0 hidden md:grid md:grid-cols-[minmax(0,2fr)_220px_140px_140px_110px] gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
          <div>Problem Statement / Challenge</div>
          <div>Department</div>
          <div>Budget Ceiling</div>
          <div>Status</div>
          <div className="text-right">Action</div>
        </div>

        {/* List Items (Scrollable) */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {paginatedChallenges.map((challenge) => {
            return (
              <div 
                key={challenge.id} 
                className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-[minmax(0,2fr)_220px_140px_140px_110px] gap-2 md:gap-4 md:items-center"
              >
                {/* 1. Challenge Title with Status Dot */}
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${challenge.dotColor}`} />
                  
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/discovery/${challenge.id}`}
                      className="text-left font-bold text-slate-900 hover:text-orange-600 transition-colors text-sm truncate block"
                      title={challenge.title}
                    >
                      {challenge.title}
                    </Link>
                  </div>
                </div>

                {/* 2. Department */}
                <div className="flex items-center gap-1.5 text-xs text-slate-700 min-w-0">
                  <Building2 size={13} className="text-slate-400 shrink-0" />
                  <span className="truncate" title={challenge.departmentName}>
                    {challenge.departmentName}
                  </span>
                </div>

                {/* 3. Budget */}
                <div className="text-xs font-semibold text-slate-800 flex items-center gap-0.5 whitespace-nowrap">
                  <IndianRupee size={12} className="text-slate-500" />
                  <span>
                    {challenge.budgetCeiling ? challenge.budgetCeiling.toLocaleString('en-IN') : 'TBD'}
                  </span>
                </div>

                {/* 4. Status Pill */}
                <div className="flex items-center">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${challenge.statusClass}`}>
                    {getStatusIcon(challenge.status)}
                    <span>{challenge.statusLabel}</span>
                  </span>
                </div>

                {/* 5. Action Button */}
                <div className="flex items-center justify-end pt-1 md:pt-0">
                  <Link
                    href={`/discovery/${challenge.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-all shadow-2xs border bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-600 border-slate-200 hover:border-orange-300 cursor-pointer whitespace-nowrap"
                  >
                    <span>{challenge.actionLabel}</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            );
          })}

          {filteredChallenges.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mb-3">
                <Compass size={20} />
              </div>
              <p className="text-sm font-semibold text-slate-700">No challenges found</p>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                {searchQuery 
                  ? "No published challenges match your search keyword. Try a different query." 
                  : "No published challenges are currently available in this filter."}
              </p>
            </div>
          )}
        </div>

        {/* Minimalist Pagination Footer */}
        <div className="shrink-0 px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-700">{filteredChallenges.length === 0 ? 0 : startIndex + 1}</span> to{" "}
            <span className="font-semibold text-slate-700">{endIndex}</span> of{" "}
            <span className="font-semibold text-slate-700">{filteredChallenges.length}</span> challenges
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-xs font-medium text-slate-700 cursor-pointer"
            >
              Previous
            </button>
            <span className="px-2 text-xs font-semibold text-slate-600">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-xs font-medium text-slate-700 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
