"use client";

import { useState, useMemo, useEffect, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Search, 
  CheckCircle2, 
  Clock, 
  FileText, 
  ArrowRight, 
  Paperclip, 
  Download, 
  Loader2, 
  RotateCcw,
  X
} from "lucide-react";
import { TableRefreshButton } from "@/components/TableRefreshButton";
import { getTasksAction } from "@/app/actions/task";

export interface TaskItem {
  id: string;
  topic: string;
  description: string;
  priority?: string;
  status: string;
  rawStatus?: string;
  hasStageOneCompleted?: boolean;
  challengeId?: string | null;
  attachmentName?: string | null;
  attachmentSize?: number | null;
  attachmentType?: string | null;
  attachmentUrl?: string | null;
  dateAssigned: string;
}

interface TasksClientProps {
  initialTasks: TaskItem[];
}

export function TasksClient({ initialTasks }: TasksClientProps) {
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  const handleRefreshTasks = async () => {
    try {
      const fresh = await getTasksAction();
      if (fresh && Array.isArray(fresh)) {
        setTasks(fresh);
      }
    } catch (e) {
      console.error(e);
    }
  };
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "ACTIVE" | "UNDER_REVIEW" | "REVISION" | "PUBLISHED">("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [navigatingTaskId, setNavigatingTaskId] = useState<string | null>(null);
  const [briefingTask, setBriefingTask] = useState<TaskItem | null>(null);
  const router = useRouter();
  const [, startTransition] = useTransition();

  // Dynamic pageSize based on viewport height to guarantee fitting in view without outer page scroll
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
    const active = tasks.filter(t => {
      const s = (t.rawStatus || t.status || "").toUpperCase();
      return s.includes("ASSIGNED") || s === "DRAFT" || s === "ACTIVE";
    }).length;
    const underReview = tasks.filter(t => {
      const s = (t.rawStatus || t.status || "").toUpperCase();
      return s.includes("REVIEW") || s.includes("APPROVAL");
    }).length;
    const revision = tasks.filter(t => {
      const s = (t.rawStatus || t.status || "").toUpperCase();
      return s.includes("REVISION");
    }).length;
    const published = tasks.filter(t => {
      const s = (t.rawStatus || t.status || "").toUpperCase();
      return s.includes("PUBLISH");
    }).length;

    return {
      all: tasks.length,
      active,
      underReview,
      revision,
      published,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const q = searchQuery.toLowerCase();
      const topicMatch = t.topic?.toLowerCase().includes(q);
      const descMatch = t.description?.toLowerCase().includes(q);
      const attachMatch = t.attachmentName?.toLowerCase().includes(q);

      if (searchQuery && !topicMatch && !descMatch && !attachMatch) {
        return false;
      }

      const s = (t.rawStatus || t.status || "").toUpperCase();
      if (selectedFilter === "ACTIVE") {
        return s.includes("ASSIGNED") || s === "DRAFT" || s === "ACTIVE";
      }
      if (selectedFilter === "UNDER_REVIEW") {
        return s.includes("REVIEW") || s.includes("APPROVAL");
      }
      if (selectedFilter === "REVISION") {
        return s.includes("REVISION");
      }
      if (selectedFilter === "PUBLISHED") {
        return s.includes("PUBLISH");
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

  const getStatusConfig = (status: string, rawStatus?: string) => {
    const s = (rawStatus || status || "").toUpperCase();
    if (s.includes("REVISION")) {
      return { 
        label: "Needs Revision",
        color: "bg-amber-50 text-amber-800 border-amber-200", 
        dot: "bg-amber-500",
        icon: <RotateCcw size={12} className="text-amber-600" /> 
      };
    }
    if (s.includes("PUBLISH")) {
      return { 
        label: "Published",
        color: "bg-emerald-50 text-emerald-800 border-emerald-200", 
        dot: "bg-emerald-500",
        icon: <CheckCircle2 size={12} className="text-emerald-600" /> 
      };
    }
    if (s.includes("REVIEW") || s.includes("APPROVAL")) {
      return { 
        label: "Under Review",
        color: "bg-blue-50 text-blue-800 border-blue-200", 
        dot: "bg-blue-500",
        icon: <Clock size={12} className="text-blue-600" /> 
      };
    }
    if (s.includes("DRAFT")) {
      return { 
        label: "Draft",
        color: "bg-slate-50 text-slate-700 border-slate-200", 
        dot: "bg-slate-400",
        icon: <FileText size={12} className="text-slate-500" /> 
      };
    }
    // Just Assigned: star icon removed as requested
    return { 
      label: "Just Assigned",
      color: "bg-orange-50 text-orange-800 border-orange-200", 
      dot: "bg-orange-500",
      icon: null 
    };
  };

  const getTaskActionUrl = (task: TaskItem) => {
    const raw = (task.rawStatus || task.status || "").toUpperCase();
    if (raw.includes("PUBLISH")) {
      if (task.hasStageOneCompleted) {
        return task.challengeId ? `/evaluations?challengeId=${task.challengeId}` : `/evaluations`;
      }
      return task.challengeId ? `/applications?challengeId=${task.challengeId}` : `/applications`;
    }
    if (raw.includes("UNDER_REVIEW") || raw.includes("APPROVAL")) {
      return `/tasks/${task.id}`;
    }
    if (raw.includes("REVISION")) {
      return `/studio/new?task=${task.id}${task.challengeId ? `&challengeId=${task.challengeId}` : ''}&title=${encodeURIComponent(task.topic)}`;
    }
    // Just Assigned / Draft
    return `/studio/new?task=${task.id}&title=${encodeURIComponent(task.topic)}`;
  };

  const getActionLabel = (task: TaskItem) => {
    const raw = (task.rawStatus || task.status || "").toUpperCase();
    if (raw.includes("PUBLISH")) {
      return task.hasStageOneCompleted ? "Evaluations" : "Applications";
    }
    if (raw.includes("UNDER_REVIEW") || raw.includes("APPROVAL")) return "Status";
    if (raw.includes("REVISION")) return "Revise";
    // Work on task button text changed to "Work" as requested
    return "Work";
  };

  const handleActionClick = (e: React.MouseEvent, task: TaskItem) => {
    e.preventDefault();
    const raw = (task.rawStatus || task.status || "").toUpperCase();
    if (raw.includes("PUBLISH") || raw.includes("UNDER_REVIEW") || raw.includes("APPROVAL")) {
      const url = getTaskActionUrl(task);
      setNavigatingTaskId(task.id);
      startTransition(() => {
        router.push(url);
      });
    } else {
      // Just Assigned / Draft / Revision opens the detailed briefing modal
      setBriefingTask(task);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-4 sm:pb-6 max-w-7xl mx-auto w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden space-y-3 sm:space-y-4 animate-in fade-in duration-200">
      
      {/* Header (Breadcrumb removed from top right as requested) */}
      <div className="shrink-0 flex items-center justify-between pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
            <span>My Assigned Tasks</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {tasks.length}
            </span>
          </h1>
        </div>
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
            onClick={() => setSelectedFilter("ACTIVE")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              selectedFilter === "ACTIVE" 
                ? "bg-white text-orange-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Just Assigned <span className="opacity-70 ml-1">({counts.active})</span>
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
          <TableRefreshButton title="Fetch latest tasks" onRefresh={handleRefreshTasks} />
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search tasks, topics..."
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
        <div className="shrink-0 hidden md:grid md:grid-cols-[minmax(0,1.8fr)_130px_140px_110px_110px] gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
          <div>Task Topic / Brief</div>
          <div>Status</div>
          <div>Attachment</div>
          <div>Assigned</div>
          <div className="text-right">Action</div>
        </div>

        {/* Task List Items (Only this area scrolls) */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {paginatedTasks.map(task => {
            const statusConfig = getStatusConfig(task.status, task.rawStatus);
            const actionLabel = getActionLabel(task);
            const isNavigating = navigatingTaskId === task.id;
            const isBeforeFormulation = !task.challengeId && (task.rawStatus || task.status || "").toUpperCase().includes("ASSIGNED");

            return (
              <div 
                key={task.id} 
                className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-[minmax(0,1.8fr)_130px_140px_110px_110px] gap-2 md:gap-4 md:items-center"
              >
                {/* Topic Title, Dot & Snippet */}
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${statusConfig.dot}`} />
                  
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={(e) => handleActionClick(e, task)}
                      className="text-left font-bold text-slate-900 hover:text-orange-600 transition-colors text-sm truncate block cursor-pointer"
                      title={task.topic}
                    >
                      {task.topic}
                    </button>
                    {isBeforeFormulation && task.description && (
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5" title={task.description}>
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status Pill (No star on Just Assigned) */}
                <div className="flex items-center">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${statusConfig.color}`}>
                    {statusConfig.icon}
                    <span>{statusConfig.label}</span>
                  </span>
                </div>

                {/* Attachment Column */}
                <div className="flex items-center min-w-0 text-xs">
                  {task.attachmentName ? (
                    <a
                      href={`/api/tasks/download?file=${encodeURIComponent(task.attachmentName || task.attachmentUrl?.split("/").pop() || "document.pdf")}`}
                      download={task.attachmentName || "document.pdf"}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 hover:text-orange-600 bg-slate-50 hover:bg-orange-50 px-2.5 py-1 rounded-md border border-slate-200 transition-colors truncate max-w-[130px]"
                      title={`Download ${task.attachmentName}`}
                    >
                      <Paperclip size={12} className="text-orange-500 shrink-0" />
                      <span className="truncate">{task.attachmentName}</span>
                      <Download size={10} className="shrink-0 opacity-60" />
                    </a>
                  ) : (
                    <span className="text-slate-400 text-xs">—</span>
                  )}
                </div>

                {/* Date Assigned */}
                <div className="text-xs text-slate-500 whitespace-nowrap">
                  {task.dateAssigned}
                </div>

                {/* Action Button */}
                <div className="flex items-center justify-end pt-1 md:pt-0">
                  <button 
                    type="button"
                    onClick={(e) => handleActionClick(e, task)}
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-all shadow-2xs border cursor-pointer ${
                      isNavigating
                        ? "bg-orange-50 border-orange-300 text-orange-700 pointer-events-none"
                        : "bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-600 border-slate-200 hover:border-orange-300"
                    }`}
                  >
                    {isNavigating ? (
                      <>
                        <Loader2 size={13} className="animate-spin text-orange-600" />
                        <span>Opening...</span>
                      </>
                    ) : (
                      <>
                        <span>{actionLabel}</span>
                        <ArrowRight size={13} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          {filteredTasks.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mb-3">
                <FileText size={20} />
              </div>
              <p className="text-sm font-semibold text-slate-700">No tasks found</p>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                {searchQuery 
                  ? "No tasks match your search criteria. Try a different keyword." 
                  : "No tasks are currently available in this filter."}
              </p>
            </div>
          )}
        </div>

        {/* Minimalist Pagination Footer */}
        <div className="shrink-0 px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-700">{startIndex}</span> to{" "}
            <span className="font-semibold text-slate-700">{endIndex}</span> of{" "}
            <span className="font-semibold text-slate-700">{filteredTasks.length}</span> tasks
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-md border border-slate-200 bg-white font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Previous
            </button>
            <span className="px-2 text-slate-400">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-md border border-slate-200 bg-white font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>

      </div>

      {/* Pop-up Modal with Admin Detailed Description & Formulate PS action */}
      {briefingTask && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setBriefingTask(null)}
        >
          <div 
            className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold">
                  <FileText size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#10334A]">Task Briefing & Guidelines</h3>
                  <p className="text-[11px] text-slate-500">Issued by Department Admin</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setBriefingTask(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Task Topic
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#10334A]">
                  {briefingTask.topic}
                </h2>
                <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-medium">
                    <Clock size={12} /> Assigned on {briefingTask.dateAssigned}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Detailed Description from Admin
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-700 leading-relaxed whitespace-pre-wrap select-text text-xs sm:text-sm font-normal max-h-60 overflow-y-auto">
                  {briefingTask.description || "No specific instructions provided."}
                </div>
              </div>

              {briefingTask.attachmentName && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Attached Specifications
                  </div>
                  <a
                    href={`/api/tasks/download?file=${encodeURIComponent(briefingTask.attachmentName || briefingTask.attachmentUrl?.split("/").pop() || "document.pdf")}`}
                    download={briefingTask.attachmentName || "document.pdf"}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-200 rounded-xl text-xs font-semibold text-slate-700 hover:text-orange-600 transition-colors"
                  >
                    <Paperclip size={14} className="text-orange-500" />
                    <span className="font-bold">{briefingTask.attachmentName}</span>
                    <Download size={12} className="ml-1 opacity-70" />
                  </a>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
              <button
                type="button"
                onClick={() => setBriefingTask(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const url = getTaskActionUrl(briefingTask);
                  setNavigatingTaskId(briefingTask.id);
                  setBriefingTask(null);
                  startTransition(() => {
                    router.push(url);
                  });
                }}
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer"
              >
                {navigatingTaskId === briefingTask.id ? (
                  <>
                    <Loader2 size={14} className="animate-spin text-white" />
                    <span>Opening...</span>
                  </>
                ) : (
                  <>
                    <span>Formulate PS</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
