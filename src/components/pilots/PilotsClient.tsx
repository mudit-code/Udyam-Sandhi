"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { 
  Search, 
  CheckCircle2, 
  Clock, 
  Activity, 
  ChevronRight,
  Compass,
  Globe
} from "lucide-react";
import { TableRefreshButton } from "@/components/TableRefreshButton";

export interface PilotItem {
  id: string;
  status: string;
  challenge: {
    id?: string;
    title: string;
    domain?: string | null;
    createdAt?: string | Date;
    department?: {
      id?: string;
      name: string;
    } | null;
  };
  application: {
    id?: string;
    startup: {
      id?: string;
      name: string;
    };
  };
  milestones?: {
    id: string;
    status: string;
  }[];
}

interface PilotsClientProps {
  pilots: PilotItem[];
}

export function PilotsClient({ pilots: initialPilots }: PilotsClientProps) {
  const [pilots, setPilots] = useState<PilotItem[]>(initialPilots);

  useEffect(() => {
    setPilots(initialPilots);
  }, [initialPilots]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "AWAITING" | "ACTIVE" | "VALIDATION" | "COMPLETED">("ALL");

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
    const awaiting = pilots.filter(p => {
      const s = (p.status || "").toUpperCase();
      return s === "AWAITING" || s.includes("AWAIT");
    }).length;
    const active = pilots.filter(p => {
      const s = (p.status || "").toUpperCase();
      return (s.includes("ACTIVE") && !s.includes("AWAIT")) || s.includes("SANDBOX") || s.includes("PROGRESS");
    }).length;
    const validation = pilots.filter(p => {
      const s = (p.status || "").toUpperCase();
      return s.includes("VALIDAT") || s.includes("REVIEW") || s.includes("EVAL");
    }).length;
    const completed = pilots.filter(p => {
      const s = (p.status || "").toUpperCase();
      return s.includes("COMPLET") || s.includes("APPROV") || s.includes("FINISHED") || s.includes("SUCCESS");
    }).length;

    return {
      all: pilots.length,
      awaiting,
      active,
      validation,
      completed,
    };
  }, [pilots]);

  const filteredPilots = useMemo(() => {
    return pilots.filter(p => {
      const q = searchQuery.toLowerCase();
      const titleMatch = p.challenge?.title?.toLowerCase().includes(q);
      const domainMatch = p.challenge?.domain?.toLowerCase().includes(q);
      const startupMatch = p.application?.startup?.name?.toLowerCase().includes(q);
      const deptMatch = p.challenge?.department?.name?.toLowerCase().includes(q);

      if (searchQuery && !titleMatch && !domainMatch && !startupMatch && !deptMatch) {
        return false;
      }

      const s = (p.status || "").toUpperCase();
      if (selectedFilter === "AWAITING") {
        return s === "AWAITING" || s.includes("AWAIT");
      }
      if (selectedFilter === "ACTIVE") {
        return (s.includes("ACTIVE") && !s.includes("AWAIT")) || s.includes("SANDBOX") || s.includes("PROGRESS");
      }
      if (selectedFilter === "VALIDATION") {
        return s.includes("VALIDAT") || s.includes("REVIEW") || s.includes("EVAL");
      }
      if (selectedFilter === "COMPLETED") {
        return s.includes("COMPLET") || s.includes("APPROV") || s.includes("FINISHED") || s.includes("SUCCESS");
      }

      return true;
    });
  }, [pilots, searchQuery, selectedFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPilots.length / pageSize));
  const startIndex = filteredPilots.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filteredPilots.length);

  const paginatedPilots = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredPilots.slice(start, start + pageSize);
  }, [filteredPilots, currentPage, pageSize]);

  const getStatusConfig = (status: string) => {
    const s = (status || "").toUpperCase();
    if (s === "AWAITING" || s.includes("AWAIT")) {
      return { 
        label: "Awaiting",
        color: "bg-amber-50 text-amber-800 border-amber-200", 
        dot: "bg-amber-500",
        icon: <Clock size={12} className="text-amber-600" /> 
      };
    }
    if (s.includes("COMPLET") || s.includes("APPROV") || s.includes("SUCCESS") || s.includes("FINISHED")) {
      return { 
        label: s.replace(/_/g, " "),
        color: "bg-emerald-50 text-emerald-800 border-emerald-200", 
        dot: "bg-emerald-500",
        icon: <CheckCircle2 size={12} className="text-emerald-600" /> 
      };
    }
    if (s.includes("VALIDAT") || s.includes("REVIEW") || s.includes("EVAL")) {
      return { 
        label: s.replace(/_/g, " "),
        color: "bg-amber-50 text-amber-800 border-amber-200", 
        dot: "bg-amber-500",
        icon: <Clock size={12} className="text-amber-600" /> 
      };
    }
    return { 
      label: s.includes("ACTIVE") ? "Pilot Active" : s ? s.replace(/_/g, " ") : "Active Sandbox",
      color: "bg-blue-50 text-blue-800 border-blue-200", 
      dot: "bg-blue-500",
      icon: <Activity size={12} className="text-blue-600" /> 
    };
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-4 sm:pb-6 max-w-7xl mx-auto w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden space-y-3 sm:space-y-4 animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
            <span>Pilots</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {pilots.length}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link 
            href="/solutions" 
            className="inline-flex items-center gap-1.5 bg-[#10334A] hover:bg-[#164464] text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors shadow-2xs"
          >
            <Globe size={14} className="text-[#F28832]" />
            <span>Procured Solutions</span>
          </Link>
          <Link 
            href="/roles/pm" 
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#10334A] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border border-slate-200 shadow-2xs"
          >
            <Compass size={15} />
            <span>Pilot Manager (/roles/pm)</span>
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
            onClick={() => setSelectedFilter("AWAITING")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "AWAITING" 
                ? "bg-white text-amber-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Awaiting <span className="opacity-70 ml-1">({counts.awaiting})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("ACTIVE")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "ACTIVE" 
                ? "bg-white text-blue-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Active Sandbox <span className="opacity-70 ml-1">({counts.active})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("VALIDATION")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "VALIDATION" 
                ? "bg-white text-amber-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            In Validation <span className="opacity-70 ml-1">({counts.validation})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("COMPLETED")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "COMPLETED" 
                ? "bg-white text-emerald-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Completed <span className="opacity-70 ml-1">({counts.completed})</span>
          </button>
        </div>

        {/* Right Controls: Refresh & Search Input */}
        <div className="flex items-center gap-2">
          <TableRefreshButton title="Fetch latest pilots" />
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search pilots..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Clean Table Card */}
      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        
        {/* Table / List Header Row (Pinned) - Startup -> PS -> Status -> Action */}
        <div className="shrink-0 hidden md:grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)_150px_120px] gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
          <div>Startup</div>
          <div>Project / Challenge Statement</div>
          <div>Status</div>
          <div className="text-right">Action</div>
        </div>

        {/* Task List Items (Only this area scrolls) */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {paginatedPilots.map(pilot => {
            const statusConfig = getStatusConfig(pilot.status);

            return (
              <div 
                key={pilot.id} 
                className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)_150px_120px] gap-2 md:gap-4 md:items-center"
              >
                {/* 1. Startup */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${statusConfig.dot}`} />
                  <span className="font-bold text-slate-900 text-sm truncate" title={pilot.application.startup.name}>
                    {pilot.application.startup.name}
                  </span>
                </div>

                {/* 2. PS / Challenge Statement */}
                <div className="min-w-0">
                  <Link
                    href={`/pilots/${pilot.id}`}
                    className="text-left font-medium text-slate-900 hover:text-blue-600 transition-colors text-sm truncate block"
                    title={pilot.challenge.title}
                  >
                    {pilot.challenge.title}
                  </Link>
                </div>

                {/* 3. Status Pill */}
                <div className="flex items-center">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${statusConfig.color}`}>
                    {statusConfig.icon}
                    <span>{statusConfig.label}</span>
                  </span>
                </div>

                {/* 4. Action Button */}
                <div className="flex items-center justify-end pt-1 md:pt-0">
                  <Link 
                    href={`/pilots/${pilot.id}`} 
                    className="inline-flex items-center gap-1.5 bg-[#10334A] hover:bg-[#164464] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-2xs"
                  >
                    <span>Workspace</span>
                    <ChevronRight size={13} />
                  </Link>
                </div>
              </div>
            );
          })}

          {filteredPilots.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 space-y-2 text-center">
              <p className="font-semibold text-slate-700 text-sm">No active pilots found</p>
              <p className="text-xs text-slate-400">
                {searchQuery 
                  ? "Try searching with different keywords." 
                  : "There are currently no active pilot workspaces matching this filter."}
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
            {filteredPilots.length > 0 ? (
              <span>Showing <span className="font-semibold text-slate-700">{startIndex}</span> to <span className="font-semibold text-slate-700">{endIndex}</span> of <span className="font-semibold text-slate-700">{filteredPilots.length}</span> pilots</span>
            ) : (
              <span>0 of 0 pilots</span>
            )}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            <span className="text-xs text-slate-600 font-semibold bg-white px-2.5 py-1 rounded-md border border-slate-200">
              {filteredPilots.length === 0 
                ? "0 of 0 pilots" 
                : `${endIndex} of ${filteredPilots.length} pilots`}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1 || filteredPilots.length === 0}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages || filteredPilots.length === 0}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
              >
                Next
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
