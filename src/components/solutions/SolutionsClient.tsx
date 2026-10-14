"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { 
  Search, 
  CheckCircle2, 
  Clock, 
  Activity, 
  ChevronRight,
  ShieldCheck,
  BadgeCheck,
  Building2,
  Globe
} from "lucide-react";
import { TableRefreshButton } from "@/components/TableRefreshButton";

export interface SolutionRecordItem {
  id: string;
  recordHash?: string;
  status: string;
  validationVerdict?: string;
  validationScore?: number;
  challengeTitle?: string;
  departmentName?: string;
  startupName?: string;
  generatedAt?: string | Date;
  pilot?: {
    id?: string;
    title?: string;
    challenge?: {
      department?: {
        name: string;
      };
    };
    application?: {
      startup?: {
        name: string;
      };
    };
  };
  citationAdoptions?: {
    id: string;
    status: string;
  }[];
}

interface SolutionsClientProps {
  records: SolutionRecordItem[];
  userRole?: string;
  userStartupId?: string | null;
  userStartupName?: string | null;
  userDepartmentId?: string | null;
  userDepartmentName?: string | null;
}

export function SolutionsClient({ 
  records: initialRecords,
  userRole,
  userStartupId,
  userStartupName,
  userDepartmentId,
  userDepartmentName,
}: SolutionsClientProps) {
  const [records, setRecords] = useState<SolutionRecordItem[]>(initialRecords);

  useEffect(() => {
    setRecords(initialRecords);
  }, [initialRecords]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "VALIDATED" | "PROCUREMENT" | "ADOPTED">("ALL");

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
    const validated = records.filter(r => {
      const s = (r.status || "").toUpperCase();
      return s === "VALIDATED" || r.validationVerdict === "VALIDATED";
    }).length;

    const procurement = records.filter(r => {
      const s = (r.status || "").toUpperCase();
      return s.includes("PROCURE") || s === "SCALE";
    }).length;

    const adopted = records.filter(r => {
      const s = (r.status || "").toUpperCase();
      return s.includes("SCALED") || s.includes("ADOPT") || (r.citationAdoptions && r.citationAdoptions.length > 0);
    }).length;

    return {
      all: records.length,
      validated,
      procurement,
      adopted,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const title = r.challengeTitle || r.pilot?.title || "";
      const dept = r.departmentName || r.pilot?.challenge?.department?.name || "";
      const startup = r.startupName || r.pilot?.application?.startup?.name || "";

      const q = searchQuery.toLowerCase();
      const matchesSearch = 
        title.toLowerCase().includes(q) ||
        dept.toLowerCase().includes(q) ||
        startup.toLowerCase().includes(q);

      if (searchQuery && !matchesSearch) return false;

      const s = (r.status || "").toUpperCase();
      if (selectedFilter === "VALIDATED") {
        return s === "VALIDATED" || r.validationVerdict === "VALIDATED";
      }
      if (selectedFilter === "PROCUREMENT") {
        return s.includes("PROCURE") || s === "SCALE";
      }
      if (selectedFilter === "ADOPTED") {
        return s.includes("SCALED") || s.includes("ADOPT") || (r.citationAdoptions && r.citationAdoptions.length > 0);
      }

      return true;
    });
  }, [records, searchQuery, selectedFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const startIndex = filteredRecords.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filteredRecords.length);

  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  const getStatusConfig = (record: SolutionRecordItem) => {
    const s = (record.status || "").toUpperCase();
    if (s === "PROCUREMENT_INITIATED" || s === "PROCURED") {
      return { 
        label: "Procured Solution",
        color: "bg-emerald-50 text-emerald-800 border-emerald-300 font-bold", 
        dot: "bg-emerald-500",
        icon: <ShieldCheck size={12} className="text-emerald-600" /> 
      };
    }
    if (s.includes("SCALED") || s === "SCALE" || s.includes("ADOPT") || (record.citationAdoptions && record.citationAdoptions.length > 0)) {
      return { 
        label: "Adopted / Scaled",
        color: "bg-purple-50 text-purple-800 border-purple-200", 
        dot: "bg-purple-500",
        icon: <BadgeCheck size={12} className="text-purple-600" /> 
      };
    }
    if (s.includes("PROCURE") || s.includes("PENDING")) {
      return { 
        label: "Procurement Ready",
        color: "bg-blue-50 text-blue-800 border-blue-200", 
        dot: "bg-blue-500",
        icon: <ShieldCheck size={12} className="text-blue-600" /> 
      };
    }
    return { 
      label: record.validationScore ? `Validated (${record.validationScore}%)` : "Validated",
      color: "bg-emerald-50 text-emerald-800 border-emerald-200", 
      dot: "bg-emerald-500",
      icon: <CheckCircle2 size={12} className="text-emerald-600" /> 
    };
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-4 sm:pb-6 max-w-7xl mx-auto w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden space-y-3 sm:space-y-4 animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
            <span>Solutions</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {records.length}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-slate-100 text-[#10334A] px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 shadow-2xs">
            <Globe size={14} className="text-[#F28832]" />
            <span>GFR 192(iv) Tested Records</span>
          </span>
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
            onClick={() => setSelectedFilter("VALIDATED")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "VALIDATED" 
                ? "bg-white text-emerald-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Validated <span className="opacity-70 ml-1">({counts.validated})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("PROCUREMENT")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "PROCUREMENT" 
                ? "bg-white text-emerald-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Procured Solutions <span className="opacity-70 ml-1">({counts.procurement})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("ADOPTED")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "ADOPTED" 
                ? "bg-white text-purple-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Adopted <span className="opacity-70 ml-1">({counts.adopted})</span>
          </button>
        </div>

        {/* Right Controls: Refresh & Search Input */}
        <div className="flex items-center gap-2">
          <TableRefreshButton title="Fetch latest solutions" />
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search solutions, startups..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Clean Table Card */}
      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        
        {/* Table / List Header Row (Pinned) */}
        <div className="shrink-0 hidden md:grid md:grid-cols-[minmax(0,1.8fr)_150px_150px_150px_210px] gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
          <div>Tested Solution / Problem Statement</div>
          <div>Verdict / Status</div>
          <div>Startup</div>
          <div>Originating Dept</div>
          <div className="text-right">Action</div>
        </div>

        {/* List Items (Only this area scrolls) */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {paginatedRecords.map(record => {
            const statusConfig = getStatusConfig(record);
            const title = record.challengeTitle || record.pilot?.title || "Tested Solution";
            const startupName = record.startupName || record.pilot?.application?.startup?.name || "Startup Partner";
            const deptName = record.departmentName || record.pilot?.challenge?.department?.name || "General";

            return (
              <div 
                key={record.id} 
                className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-[minmax(0,1.8fr)_150px_150px_150px_210px] gap-2 md:gap-4 md:items-center"
              >
                {/* Title & Dot */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${statusConfig.dot}`} />
                  
                  <Link
                    href={`/solutions/${record.id}`}
                    className="text-left font-medium text-slate-900 hover:text-blue-600 transition-colors text-sm truncate"
                    title={title}
                  >
                    {title}
                  </Link>
                </div>

                {/* Status Pill */}
                <div className="flex items-center">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${statusConfig.color}`}>
                    {statusConfig.icon}
                    <span>{statusConfig.label}</span>
                  </span>
                </div>

                {/* Startup */}
                <div className="flex items-center min-w-0 text-xs">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px] border border-slate-200 truncate max-w-[150px]" title={startupName}>
                    <span className="truncate">{startupName}</span>
                    {userStartupName && startupName.toLowerCase() === userStartupName.toLowerCase() && (
                      <span className="text-[9px] bg-orange-100 text-orange-800 font-extrabold px-1 rounded shrink-0">My Startup</span>
                    )}
                  </span>
                </div>

                {/* Department */}
                <div className="text-xs text-slate-600 truncate flex items-center gap-1 min-w-0" title={deptName}>
                  <span className="truncate">{deptName}</span>
                  {userDepartmentName && deptName.toLowerCase() === userDepartmentName.toLowerCase() && (
                    <span className="text-[9px] bg-blue-100 text-blue-800 font-extrabold px-1 rounded shrink-0">My Dept</span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 pt-1 md:pt-0 whitespace-nowrap min-w-0 ml-auto">
                  <Link 
                    href={`/solutions/${record.id}`} 
                    className="inline-flex items-center gap-1 bg-[#10334A] hover:bg-[#164464] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-2xs whitespace-nowrap shrink-0"
                  >
                    <span>View Record</span>
                    <ChevronRight size={13} />
                  </Link>
                  <Link
                    href={`/records/${record.id}/dossier`}
                    title="Download/View Audit Dossier"
                    className="inline-flex items-center text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors shadow-2xs whitespace-nowrap shrink-0"
                  >
                    <span>Dossier</span>
                  </Link>
                </div>
              </div>
            );
          })}

          {filteredRecords.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 space-y-2 text-center">
              <p className="font-semibold text-slate-700 text-sm">No tested solution records found</p>
              <p className="text-xs text-slate-400">
                {searchQuery 
                  ? "Try searching with different keywords." 
                  : "No verified pilot records match this filter criteria."}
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
            {filteredRecords.length > 0 ? (
              <span>Showing <span className="font-semibold text-slate-700">{startIndex}</span> to <span className="font-semibold text-slate-700">{endIndex}</span> of <span className="font-semibold text-slate-700">{filteredRecords.length}</span> records</span>
            ) : (
              <span>0 of 0 records</span>
            )}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            <span className="text-xs text-slate-600 font-semibold bg-white px-2.5 py-1 rounded-md border border-slate-200">
              {filteredRecords.length === 0 
                ? "0 of 0 records" 
                : `${endIndex} of ${filteredRecords.length} records`}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1 || filteredRecords.length === 0}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages || filteredRecords.length === 0}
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
