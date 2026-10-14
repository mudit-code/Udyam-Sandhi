"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { 
  FileBadge, 
  X, 
  Upload, 
  Paperclip, 
  FileText, 
  Download, 
  Loader2,
  Plus,
  Search,
  ArrowLeft,
  ExternalLink,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getProcurementTaskAssignmentDemoVariant } from "@/lib/demo/demoFill";
import { TableRefreshButton } from "@/components/TableRefreshButton";
import { getProcurementOfficerTasksAction } from "@/app/actions/pilot";

const DEFAULT_PO_TASKS = [
  {
    id: "po-1",
    topic: "GFR 192(iv) Single-Source Direct Procurement Audit",
    description: "Statutory validation of proprietary startup IP waiver and sole-provider certification criteria.",
    status: "GFR Validation",
    attachmentName: "gfr192_exemption_dossier.pdf",
    attachmentSize: 2650000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 12, 2026",
    recordHref: "/records"
  },
  {
    id: "po-2",
    topic: "Milestone 2 Escrow Release: Drone Surveillance",
    description: "Verification of flight log telemetry sign-offs prior to 40% escrow milestone tranche disbursement.",
    status: "Escrow Releases",
    attachmentName: "escrow_tranche2_release.pdf",
    attachmentSize: 1980000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 11, 2026",
    recordHref: "/records"
  },
  {
    id: "po-3",
    topic: "CAG Statutory Compliance Audit Dossier",
    description: "Comprehensive financial audit trails and sandbox verification logs for Comptroller & Auditor General scrutiny.",
    status: "Audits",
    attachmentName: "cag_compliance_report.pdf",
    attachmentSize: 4120000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 10, 2026",
    recordHref: "/records"
  },
  {
    id: "po-4",
    topic: "GeM Custom Bid Parameter Approval: LiDAR Units",
    description: "Custom procurement specification upload to Government e-Marketplace avoiding restrictive vendor lock-in.",
    status: "GFR Validation",
    attachmentName: "gem_bid_specifications.pdf",
    attachmentSize: 3200000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 09, 2026",
    recordHref: "/records"
  },
  {
    id: "po-5",
    topic: "Phase 3 Escrow Release: IoT Smart Metering",
    description: "Third-party lab hardware acceptance certification validation for final 30% retention escrow.",
    status: "Escrow Releases",
    attachmentName: "smart_meter_acceptance_cert.pdf",
    attachmentSize: 2150000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 08, 2026",
    recordHref: "/records"
  },
  {
    id: "po-6",
    topic: "Statutory Audit: Anti-Collusion Protocol Check",
    description: "Multi-bid hash verification and cryptographic IP check for public tender submissions.",
    status: "Audits",
    attachmentName: "audit_anti_collusion_q3.pdf",
    attachmentSize: 1850000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 07, 2026",
    recordHref: "/records"
  },
  {
    id: "po-7",
    topic: "GFR Rule 149 Exemption: Defense High-TRL Pilot",
    description: "Emergency defense procurement clause verification for advanced counter-drone radar payload.",
    status: "GFR Validation",
    attachmentName: "rule149_exemption_cert.pdf",
    attachmentSize: 2840000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 06, 2026",
    recordHref: "/records"
  },
  {
    id: "po-8",
    topic: "Final Escrow Settlement: AI Traffic Corridor",
    description: "Completion certificate validation and 100% security deposit liquidation under Smart Cities Mission.",
    status: "Escrow Releases",
    attachmentName: "final_settlement_deed.pdf",
    attachmentSize: 3450000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 05, 2026",
    recordHref: "/records"
  },
  {
    id: "po-9",
    topic: "CVC Guidelines Compliance Checklist: Western Dept",
    description: "Central Vigilance Commission guidelines adherence review for non-tender pilot allocations.",
    status: "Audits",
    attachmentName: "cvc_procurement_guidelines.pdf",
    attachmentSize: 1990000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 04, 2026",
    recordHref: "/records"
  },
  {
    id: "po-10",
    topic: "GFR 192(iv) Emergency Cold-Chain Procurement",
    description: "Expedited vaccine cold-chain IoT hardware acquisition clearance under public emergency provisions.",
    status: "GFR Validation",
    attachmentName: "emergency_cold_chain_proc.pdf",
    attachmentSize: 2510000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 03, 2026",
    recordHref: "/records"
  },
  {
    id: "po-11",
    topic: "Milestone 1 Escrow Release: Autonomous Robotics",
    description: "Hardware delivery proof and initial 25% milestone escrow debit authorization.",
    status: "Escrow Releases",
    attachmentName: "robotics_tranche1_signoff.pdf",
    attachmentSize: 1780000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 02, 2026",
    recordHref: "/records"
  },
  {
    id: "po-12",
    topic: "Pre-Award Statutory Clearance: Cyber Security Sandbox",
    description: "Legal and financial solvency verification prior to commercial conversion agreement execution.",
    status: "GFR Validation",
    attachmentName: "cyber_statutory_clearance.pdf",
    attachmentSize: 3100000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 01, 2026",
    recordHref: "/records"
  },
  {
    id: "po-13",
    topic: "Quarterly Escrow Disbursement Audit Review",
    description: "Cross-ledger reconciliations between treasury escrow accounts and startup milestone achievements.",
    status: "Audits",
    attachmentName: "escrow_disbursement_q3.pdf",
    attachmentSize: 2340000,
    attachmentType: "application/pdf",
    dateAssigned: "Sep 30, 2026",
    recordHref: "/records"
  },
  {
    id: "po-14",
    topic: "Sole-Source Justification Note: Quantum Crypto",
    description: "Technical evaluation committee concurrence on national security quantum cryptography prototype.",
    status: "GFR Validation",
    attachmentName: "quantum_sole_source_memo.pdf",
    attachmentSize: 4400000,
    attachmentType: "application/pdf",
    dateAssigned: "Sep 29, 2026",
    recordHref: "/records"
  },
  {
    id: "po-15",
    topic: "Third-Party Forensic Financial Audit Review",
    description: "Independent Chartered Accountant verification of grant-in-aid expenditure utilization certificates.",
    status: "Audits",
    attachmentName: "forensic_audit_summary.pdf",
    attachmentSize: 3750000,
    attachmentType: "application/pdf",
    dateAssigned: "Sep 28, 2026",
    recordHref: "/records"
  }
];

export default function ProcurementOfficerDashboard() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from DB tasks and localStorage on client mount
  useEffect(() => {
    async function loadTasks() {
      try {
        const dbTasks = await getProcurementOfficerTasksAction();
        let existing = DEFAULT_PO_TASKS;
        try {
          const saved = localStorage.getItem("po_tasks_store_v2");
          if (saved) existing = JSON.parse(saved);
        } catch (e) {
          // ignore
        }

        if (dbTasks && dbTasks.length > 0) {
          const dbIds = new Set(dbTasks.map((t: any) => t.id));
          const dbTopics = new Set(dbTasks.map((t: any) => t.topic.toLowerCase().trim()));
          const filteredExisting = existing.filter(
            (t: any) => !dbIds.has(t.id) && !dbTopics.has(t.topic.toLowerCase().trim())
          );
          setTasks([...dbTasks, ...filteredExisting]);
        } else {
          setTasks(existing);
        }
      } catch (e) {
        try {
          const saved = localStorage.getItem("po_tasks_store_v2");
          setTasks(saved ? JSON.parse(saved) : DEFAULT_PO_TASKS);
        } catch (err) {
          setTasks(DEFAULT_PO_TASKS);
        }
      }
      setIsLoaded(true);
    }
    loadTasks();
  }, []);

  const handleRefreshPoTasks = async () => {
    try {
      const dbTasks = await getProcurementOfficerTasksAction();
      let existing = DEFAULT_PO_TASKS;
      try {
        const saved = localStorage.getItem("po_tasks_store_v2");
        if (saved) existing = JSON.parse(saved);
      } catch (e) {
        // ignore
      }

      if (dbTasks && dbTasks.length > 0) {
        const dbIds = new Set(dbTasks.map((t: any) => t.id));
        const dbTopics = new Set(dbTasks.map((t: any) => t.topic.toLowerCase().trim()));
        const filteredExisting = existing.filter(
          (t: any) => !dbIds.has(t.id) && !dbTopics.has(t.topic.toLowerCase().trim())
        );
        setTasks([...dbTasks, ...filteredExisting]);
      } else {
        setTasks(existing);
      }
    } catch (e) {
      // Ignore
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [managedTask, setManagedTask] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "GFR" | "ESCROW" | "AUDIT">("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [newTask, setNewTask] = useState({ topic: "", description: "" });
  const [attachedFile, setAttachedFile] = useState<{
    file?: File;
    name: string;
    size: number;
    type?: string;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [revokeWarningTask, setRevokeWarningTask] = useState<any>(null);

  // Sync custom tasks to localStorage after mount
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("po_tasks_store_v2", JSON.stringify(tasks));
    } catch (e) {
      // Ignore
    }
  }, [tasks, isLoaded]);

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

  // Reset to first page on filter, search, or pageSize change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedFilter, pageSize]);

  const formatFileSize = (bytes?: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const handleFileSelect = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File exceeds the 10MB limit.");
      return;
    }
    setUploadError(null);
    setAttachedFile({
      file,
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
    });
  };

  const handleRevoke = () => {
    if (!revokeWarningTask) return;
    setTasks(prev => prev.filter(t => t.id !== revokeWarningTask.id));
    setManagedTask(null);
    setRevokeWarningTask(null);
  };

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.topic.trim()) return;

    setIsAssigning(true);

    setTimeout(() => {
      const createdTask = {
        id: "po-" + Date.now(),
        topic: newTask.topic,
        description: newTask.description,
        status: "GFR Validation",
        attachmentName: attachedFile?.name || null,
        attachmentSize: attachedFile?.size || null,
        attachmentType: attachedFile?.type || null,
        dateAssigned: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        recordHref: "/records",
      };

      setTasks(prev => [createdTask, ...prev]);
      setIsAssigning(false);
      setIsModalOpen(false);
      setNewTask({ topic: "", description: "" });
      setAttachedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }, 250);
  };

  const counts = useMemo(() => {
    const gfr = tasks.filter(t => t.status?.toLowerCase().includes("gfr")).length;
    const escrow = tasks.filter(t => t.status?.toLowerCase().includes("escrow")).length;
    const audit = tasks.filter(t => t.status?.toLowerCase().includes("audit")).length;
    return {
      all: tasks.length,
      gfr,
      escrow,
      audit,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = 
        task.topic?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.attachmentName?.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (!matchesSearch) return false;

      if (selectedFilter === "GFR") {
        return task.status?.toLowerCase().includes("gfr");
      }
      if (selectedFilter === "ESCROW") {
        return task.status?.toLowerCase().includes("escrow");
      }
      if (selectedFilter === "AUDIT") {
        return task.status?.toLowerCase().includes("audit");
      }
      return true;
    });
  }, [tasks, searchQuery, selectedFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / pageSize));
  const startIndex = filteredTasks.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filteredTasks.length);

  const paginatedTasks = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTasks.slice(start, start + pageSize);
  }, [filteredTasks, currentPage, pageSize]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-4 sm:pb-6 max-w-7xl mx-auto w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden space-y-3 sm:space-y-4 animate-in fade-in duration-200">
      
      {/* Minimal Header */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
            <span>Procurement Officer Governance</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {tasks.length}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors shadow-2xs cursor-pointer"
          >
            <Plus size={16} />
            <span>Assign a New Task</span>
          </button>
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
            onClick={() => setSelectedFilter("GFR")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "GFR" 
                ? "bg-white text-emerald-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            GFR 192(iv) <span className="opacity-70 ml-1">({counts.gfr})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("ESCROW")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "ESCROW" 
                ? "bg-white text-blue-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Escrow Releases <span className="opacity-70 ml-1">({counts.escrow})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("AUDIT")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "AUDIT" 
                ? "bg-white text-amber-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Audits <span className="opacity-70 ml-1">({counts.audit})</span>
          </button>
        </div>

        {/* Right Controls: Refresh & Search Input */}
        <div className="flex items-center gap-2">
          <TableRefreshButton title="Fetch latest procurement tasks" onRefresh={handleRefreshPoTasks} />
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search procurement tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Clean Table Card: strictly fits within screen without page scrolling, only rows scroll internally */}
      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        
        {/* Table / List Header Row (Pinned) */}
        <div className="shrink-0 hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          <div className="col-span-5">Procurement Task</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2">Attachment</div>
          <div className="col-span-1">Assigned</div>
          <div className="col-span-2 text-right">Action</div>
        </div>

        {/* Task List Items (Only this area scrolls) */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {paginatedTasks.map(task => {
            const isGfr = task.status?.toLowerCase().includes("gfr");
            const isEscrow = task.status?.toLowerCase().includes("escrow");
            const isAudit = task.status?.toLowerCase().includes("audit");

            return (
              <div 
                key={task.id} 
                className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-4 md:items-center"
              >
                {/* Topic & Title */}
                <div className="md:col-span-5 flex items-center gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${
                    isGfr ? 'bg-emerald-500' :
                    isEscrow ? 'bg-blue-500' :
                    isAudit ? 'bg-amber-500' : 'bg-slate-300'
                  }`} />
                  
                  <button
                    onClick={() => setManagedTask(task)}
                    className="text-left font-medium text-slate-900 hover:text-emerald-600 transition-colors text-sm truncate cursor-pointer"
                    title={task.topic}
                  >
                    {task.topic}
                  </button>
                </div>

                {/* Status Pill */}
                <div className="md:col-span-2 flex items-center">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isGfr
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : isEscrow
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : isAudit
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}>
                    {task.status}
                  </span>
                </div>

                {/* Attached File */}
                <div className="md:col-span-2 flex items-center min-w-0 text-xs">
                  {task.attachmentName ? (
                    <span
                      className="inline-flex items-center gap-1 text-slate-600 font-medium truncate group cursor-pointer"
                      title={task.attachmentName}
                      onClick={() => setManagedTask(task)}
                    >
                      <Paperclip size={13} className="text-slate-400 group-hover:text-emerald-600 shrink-0" />
                      <span className="truncate max-w-[130px]">{task.attachmentName}</span>
                      <Download size={11} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </span>
                  ) : (
                    <span className="text-slate-400 text-xs">—</span>
                  )}
                </div>

                {/* Assigned Date */}
                <div className="md:col-span-1 text-xs text-slate-500 whitespace-nowrap">
                  {task.dateAssigned || "—"}
                </div>

                {/* Action Button */}
                <div className="md:col-span-2 flex items-center justify-end gap-2 pt-1 md:pt-0">
                  <Link 
                    href="/records"
                    className="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-lg transition-colors cursor-pointer border border-emerald-200"
                  >
                    <span>Records</span>
                    <ExternalLink size={12} />
                  </Link>

                  <button 
                    onClick={() => setManagedTask(task)}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors cursor-pointer"
                    title="View details"
                  >
                    <FileText size={15} />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredTasks.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 space-y-2 text-center">
              <p className="font-semibold text-slate-700 text-sm">No active procurement tasks to manage</p>
              <p className="text-xs text-slate-400">
                {searchQuery 
                  ? "Try searching with different keywords." 
                  : "No procurement tasks found under this category filter."}
              </p>
              {(searchQuery || selectedFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedFilter("ALL");
                  }}
                  className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer pt-1"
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
            {filteredTasks.length > 0 ? (
              <span>Showing <span className="font-semibold text-slate-700">{startIndex}</span> to <span className="font-semibold text-slate-700">{endIndex}</span> of <span className="font-semibold text-slate-700">{filteredTasks.length}</span> records</span>
            ) : (
              <span>0 of 0 records</span>
            )}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            <span className="text-xs text-slate-600 font-semibold bg-white px-2.5 py-1 rounded-md border border-slate-200">
              {filteredTasks.length === 0 
                ? "0 of 0 records" 
                : `${endIndex} of ${filteredTasks.length} records`}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1 || filteredTasks.length === 0}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages || filteredTasks.length === 0}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
              >
                Next
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Clean Assign Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <FileBadge size={16} />
                </div>
                <h3 className="text-base font-bold text-[#10334A]">Assign Procurement Task</h3>
              </div>
              <div className="flex items-center gap-2">
                <DemoFillButton
                  onFill={(variantIndex) => {
                    const variant = getProcurementTaskAssignmentDemoVariant(variantIndex);
                    setNewTask({ topic: variant.topic, description: variant.description });
                    setAttachedFile({
                      name: variant.attachmentName,
                      size: 2650000,
                      type: "application/pdf",
                    });
                  }}
                />
                <button 
                  onClick={() => {
                    setIsModalOpen(false);
                    setAttachedFile(null);
                    setUploadError(null);
                  }}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            
            {/* Modal Form */}
            <form onSubmit={handleAssign} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Procurement Mandate / Topic <span className="text-emerald-600">*</span>
                </label>
                <input 
                  type="text" 
                  value={newTask.topic}
                  onChange={(e) => setNewTask({...newTask, topic: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-xs sm:text-sm font-medium"
                  placeholder="e.g. GFR 192(iv) Single-Source Direct Procurement Audit"
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Audit Criteria &amp; Statutory Requirements <span className="text-emerald-600">*</span>
                </label>
                <textarea 
                  value={newTask.description}
                  onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-xs sm:text-sm min-h-[90px] resize-y"
                  placeholder="Outline statutory validation criteria, escrow release milestones, and compliance directives..."
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Audit File / Supporting Dossier (Optional)
                </label>
                
                {attachedFile ? (
                  <div className="flex items-center justify-between p-3 bg-emerald-50/60 border border-emerald-200 rounded-lg">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText size={16} className="text-emerald-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">{attachedFile.name}</p>
                        <p className="text-[11px] text-slate-400">
                          {formatFileSize(attachedFile.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleFileSelect(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                      isDragging 
                        ? 'border-emerald-500 bg-emerald-50/50' 
                        : 'border-slate-200 hover:border-emerald-300 bg-slate-50/50 hover:bg-white'
                    }`}
                  >
                    <input 
                      ref={fileInputRef}
                      type="file" 
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileSelect(e.target.files[0]);
                        }
                      }}
                      accept=".pdf,.docx,.doc,.txt,.xlsx,.csv"
                    />
                    <Upload size={18} className="mx-auto text-slate-400 mb-1" />
                    <p className="text-xs text-slate-600 font-medium">
                      Click or drag audit specification dossier
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      PDF, DOCX up to 10MB
                    </p>
                  </div>
                )}

                {uploadError && (
                  <p className="text-xs text-red-600 font-medium mt-1 flex items-center gap-1">
                    <AlertCircle size={12} />
                    <span>{uploadError}</span>
                  </p>
                )}
              </div>

              {/* Form Actions */}
              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setAttachedFile(null);
                    setUploadError(null);
                  }}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isAssigning}
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors text-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isAssigning && <Loader2 size={14} className="animate-spin" />}
                  <span>{isAssigning ? "Assigning..." : "Assign Procurement Task"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clean Task Details Modal */}
      {managedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-base font-bold text-[#10334A]">Procurement Task Details</h3>
              <button 
                onClick={() => setManagedTask(null)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="p-5 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${
                    managedTask.status?.toLowerCase().includes('gfr')
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : managedTask.status?.toLowerCase().includes('escrow')
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}>
                    {managedTask.status}
                  </span>

                  {managedTask.dateAssigned && (
                    <span className="text-xs text-slate-400">
                      Assigned {managedTask.dateAssigned}
                    </span>
                  )}
                </div>

                <h4 className="text-base font-bold text-[#10334A]">{managedTask.topic}</h4>
              </div>
              
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-xs text-slate-700 leading-relaxed">
                {managedTask.description || "No description provided."}
              </div>

              {managedTask.attachmentName && (
                <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText size={16} className="text-emerald-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{managedTask.attachmentName}</p>
                      <p className="text-[11px] text-slate-400">{formatFileSize(managedTask.attachmentSize)}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 text-emerald-600 font-semibold rounded-lg text-xs">
                    <Download size={13} /> Attached
                  </span>
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
                <button 
                  onClick={() => setRevokeWarningTask(managedTask)}
                  className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Revoke Task
                </button>

                <button 
                  onClick={() => setManagedTask(null)}
                  className="px-4 py-1.5 rounded-lg bg-[#10334A] text-white font-semibold hover:bg-[#1a4a6b] transition-colors text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Warning Modal */}
      {revokeWarningTask && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-5">
              <h3 className="text-base font-bold text-slate-900 mb-2">Revoke Task?</h3>
              <p className="text-xs text-slate-600 mb-5 leading-relaxed">
                Are you sure you want to revoke <strong>"{revokeWarningTask.topic}"</strong>? This action cannot be undone.
              </p>
              <div className="flex gap-2 justify-end">
                <button 
                  onClick={() => setRevokeWarningTask(null)}
                  className="px-3 py-1.5 rounded-lg text-slate-600 font-medium hover:bg-slate-50 transition-colors text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleRevoke}
                  className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  Revoke
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
