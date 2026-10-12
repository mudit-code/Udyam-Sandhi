"use client";

import { ListTodo, CheckCircle2, Clock, ArrowRight, FileText, Loader2, Paperclip, Download } from "lucide-react";
import { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getTasksAction } from "@/app/actions/task";
import { Skeleton } from "@/components/ui/skeleton";

export default function ChallengeOwnerTasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [navigatingTaskId, setNavigatingTaskId] = useState<string | null>(null);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let isMounted = true;

    const loadTasks = async (initial = false) => {
      try {
        const fetchedTasks = await getTasksAction();
        if (isMounted) {
          setTasks(fetchedTasks);
          if (initial) setIsLoading(false);
        }
      } catch (e) {
        console.error("Failed to load tasks", e);
        if (isMounted && initial) setIsLoading(false);
      }
    };
    
    loadTasks(true);
    
    // Revalidate on visibility change after at least 20 seconds, instead of an indefinite 8s polling timer
    let lastFetched = Date.now();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && !navigatingTaskId && Date.now() - lastFetched > 20000) {
        lastFetched = Date.now();
        loadTasks(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [navigatingTaskId]);

  const getStatusBadgeConfig = (status: string) => {
    const s = (status || "").toUpperCase();
    if (s.includes("REVISION")) {
      return {
        bg: "bg-amber-50 text-amber-700 border border-amber-200",
        icon: <Clock size={14} className="text-amber-600" />
      };
    }
    if (s.includes("PUBLISHED")) {
      return {
        bg: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        icon: <CheckCircle2 size={14} className="text-emerald-600" />
      };
    }
    if (s.includes("UNDER REVIEW") || s.includes("UNDER_REVIEW")) {
      return {
        bg: "bg-blue-50 text-blue-700 border border-blue-200",
        icon: <Clock size={14} className="text-blue-600" />
      };
    }
    if (s.includes("DRAFT")) {
      return {
        bg: "bg-slate-100 text-slate-700 border border-slate-200",
        icon: <FileText size={14} className="text-slate-500" />
      };
    }
    return {
      bg: "bg-blue-50 text-blue-700 border border-blue-100",
      icon: <CheckCircle2 size={14} className="text-blue-600" />
    };
  };

  const getTaskActionUrl = (task: any) => {
    const raw = (task.rawStatus || task.status || "").toUpperCase();
    if (raw.includes("PUBLISH")) {
      return task.challengeId ? `/evaluations?challengeId=${task.challengeId}` : `/evaluations`;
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

  const handleTaskClick = (e: React.MouseEvent, task: any) => {
    e.preventDefault();
    const url = getTaskActionUrl(task);
    setNavigatingTaskId(task.id);
    startTransition(() => {
      router.push(url);
    });
  };

  if (isLoading) {
    return (
      <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10334A] tracking-tight mb-2 flex items-center gap-3">
            <ListTodo className="text-orange-600" size={32} />
            My Assigned Tasks
          </h1>
          <p className="text-slate-500 text-sm sm:text-base font-medium">
            Manage and track tasks assigned to you by the Department Admin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
            <Skeleton className="w-12 h-12 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-20 rounded" />
              <Skeleton className="h-5 w-16 rounded" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Skeleton className="h-6 w-32 rounded-md" />
          <div className="grid gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row justify-between gap-4 md:items-center">
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 rounded-xl" />
                    <div className="space-y-2">
                      <Skeleton className="h-5 w-72 rounded-md" />
                      <Skeleton className="h-3 w-36 rounded" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-7 w-24 rounded-full" />
                    <Skeleton className="h-9 w-32 rounded-xl hidden md:block" />
                  </div>
                </div>
                <div className="md:pl-14 space-y-2">
                  <Skeleton className="h-4 w-full max-w-2xl rounded" />
                  <Skeleton className="h-4 w-3/4 max-w-xl rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10334A] tracking-tight mb-2 flex items-center gap-3">
          <ListTodo className="text-orange-600" size={32} />
          My Assigned Tasks
        </h1>
        <p className="text-slate-500 text-sm sm:text-base font-medium">
          Manage and track tasks assigned to you by the Department Admin.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Summary Widgets */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold text-xl">
            {tasks.length}
          </div>
          <div>
            <h3 className="text-slate-500 text-sm font-bold">Total Tasks</h3>
            <p className="text-[#10334A] font-extrabold text-xl">Active</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#10334A]">Task Board</h2>
          <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full shadow-2xs">
            {tasks.length} {tasks.length === 1 ? "Active Task" : "Active Tasks"}
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-slate-400">
            <FileText size={40} className="mx-auto mb-3 opacity-40" />
            <p className="font-semibold text-slate-600">No active tasks assigned</p>
            <p className="text-sm">Tasks assigned to you will appear here.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {tasks.map(task => {
              const badge = getStatusBadgeConfig(task.status);
              const targetUrl = getTaskActionUrl(task);
              const isNavigating = navigatingTaskId === task.id;

              return (
                <div 
                  key={task.id} 
                  className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-orange-300 transition-all group"
                >
                  <div className="flex flex-col md:flex-row justify-between gap-4 md:items-center mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600 border border-orange-100 shrink-0">
                        <FileText size={20} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#10334A] group-hover:text-orange-700 transition-colors">
                          {task.topic}
                        </h3>
                        <div className="flex items-center gap-3 text-xs font-semibold mt-1">
                          <span className="flex items-center gap-1 text-slate-500">
                            <Clock size={14} /> Assigned: {task.dateAssigned}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${badge.bg}`}>
                        {badge.icon}
                        {task.status}
                      </span>
                      <Link 
                        href={targetUrl}
                        onClick={(e) => handleTaskClick(e, task)}
                        className={`hidden md:flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-bold transition-all shadow-sm cursor-pointer ${
                          isNavigating
                            ? "bg-orange-50 border-orange-300 text-orange-700 pointer-events-none"
                            : "bg-white border-slate-200 hover:border-orange-400 hover:text-orange-600 text-slate-700 group-hover:shadow"
                        }`}
                      >
                        {isNavigating ? (
                          <>
                            <Loader2 size={16} className="animate-spin text-orange-600" />
                            <span>Opening...</span>
                          </>
                        ) : (
                          <>
                            <span>Work on Task</span>
                            <ArrowRight size={16} />
                          </>
                        )}
                      </Link>
                    </div>
                  </div>
                
                  <div className="pl-0 md:pl-14">
                    <p className="text-slate-600 text-sm leading-relaxed max-w-3xl">
                      {task.description}
                    </p>
                    {task.attachmentName && (
                      <div className="mt-3.5 inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700">
                        <Paperclip size={14} className="text-orange-600" />
                        <span className="font-bold text-slate-800">{task.attachmentName}</span>
                        {(task.attachmentUrl || task.attachmentName) && (
                          <a
                            href={`/api/tasks/download?file=${encodeURIComponent(task.attachmentName || task.attachmentUrl?.split("/").pop() || "document.pdf")}`}
                            download={task.attachmentName || "document.pdf"}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-2 inline-flex items-center gap-1 text-orange-600 hover:text-orange-700 font-bold hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Download size={12} />
                            Download
                          </a>
                        )}
                      </div>
                    )}
                    <Link 
                      href={targetUrl}
                      onClick={(e) => handleTaskClick(e, task)}
                      className={`md:hidden mt-4 flex items-center gap-2 px-4 py-2 w-full justify-center border rounded-xl text-sm font-bold cursor-pointer ${
                        isNavigating
                          ? "bg-orange-50 border-orange-300 text-orange-700 pointer-events-none"
                          : "bg-white border-slate-200 text-slate-600"
                      }`}
                    >
                      {isNavigating ? (
                        <>
                          <Loader2 size={16} className="animate-spin text-orange-600" />
                          <span>Opening...</span>
                        </>
                      ) : (
                        <>
                          <span>Work on Task</span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
