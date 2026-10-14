"use client";

import { useState, useEffect, useMemo, useTransition } from "react";
import { 
  Rocket, 
  X, 
  FileText, 
  Loader2,
  Plus,
  Search,
  ExternalLink,
  CheckCircle2,
  Clock,
  Activity,
  Building2,
  ChevronRight,
  AlertCircle,
  Play,
  Star,
  Settings,
  Sparkles,
  Lock
} from "lucide-react";
import Link from "next/link";
import { TableRefreshButton } from "@/components/TableRefreshButton";
import { 
  getPilotManagerDashboardDataAction, 
  assignPilotTaskToPMAction, 
  startPilotForStartupAction,
  generateStartupPilotMilestonesAction
} from "@/app/actions/pilot";

const STATIC_MILESTONE_TASKS = [
  {
    id: "pm-static-2",
    topic: "Automated Water Quality Sensing Grid",
    description: "Real-time telemetry verification across 14 municipal filtration outflows.",
    status: "Milestone Review",
    dateAssigned: "Oct 11, 2026",
    pilotHref: "/pilots",
  },
  {
    id: "pm-static-6",
    topic: "EV Fast Charging Dynamic Tariff Trial",
    description: "Grid integration pilot across 8 commercial charging nodes with automated billing verification.",
    status: "Milestone Review",
    dateAssigned: "Oct 07, 2026",
    pilotHref: "/pilots",
  },
];

const STATIC_SEALED_TASKS = [
  {
    id: "pm-static-4",
    topic: "Smart Grid Dynamic Peak Load Shifting",
    description: "Substation automated tiering under simulated 120% load surge conditions.",
    status: "Sealed",
    dateAssigned: "Oct 09, 2026",
    pilotHref: "/pilots",
  },
  {
    id: "pm-static-8",
    topic: "Port Authority Logistics Telematics Sandbox",
    description: "RFID and vision tracking of maritime container turnaround SLA compliance.",
    status: "Sealed",
    dateAssigned: "Oct 05, 2026",
    pilotHref: "/pilots",
  },
];

export default function PilotManagerDashboard({ 
  title, 
  subtitle,
  isDeptAdmin: propIsDeptAdmin,
}: { 
  title?: string; 
  subtitle?: string; 
  isDeptAdmin?: boolean;
} = {}) {
  const [tasks, setTasks] = useState<any[]>([]);
  const [activePilots, setActivePilots] = useState<any[]>([]);
  const [availableChallenges, setAvailableChallenges] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isDeptAdmin, setIsDeptAdmin] = useState<boolean>(() => {
    if (propIsDeptAdmin !== undefined) return propIsDeptAdmin;
    if (typeof window !== "undefined") {
      const cookie = document.cookie || "";
      if (cookie.includes("simulation_user=admin-user") || cookie.includes("simulation_user=admin%40gov.in")) {
        return true;
      }
    }
    return false;
  });

  const [selectedFilter, setSelectedFilter] = useState<"MY_TASKS" | "ACTIVE" | "MILESTONE" | "SEALED">("MY_TASKS");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [startingPilotId, setStartingPilotId] = useState<string | null>(null);
  const [managedTask, setManagedTask] = useState<any>(null);
  const [selectedTaskForStartups, setSelectedTaskForStartups] = useState<any | null>(null);
  const [manageStartup, setManageStartup] = useState<any | null>(null);
  const [isGeneratingMilestones, setIsGeneratingMilestones] = useState(false);
  const [manageMessage, setManageMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Load dashboard data from server action
  const loadDashboardData = async () => {
    try {
      const data = await getPilotManagerDashboardDataAction();
      setTasks(data.tasks || []);
      setActivePilots(data.activePilots || []);
      setAvailableChallenges(data.availableChallenges || []);
      if (propIsDeptAdmin === undefined && typeof data.isDeptAdmin === "boolean") {
        setIsDeptAdmin(data.isDeptAdmin);
      }
      if (data.availableChallenges?.length > 0 && !selectedChallengeId) {
        setSelectedChallengeId(data.availableChallenges[0].id);
      }
      return data;
    } catch (err) {
      console.error("Failed to load PM dashboard data:", err);
      return null;
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleRefresh = async () => {
    setIsLoadingData(true);
    await loadDashboardData();
  };

  // Assign task to PM
  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallengeId) return;

    setIsAssigning(true);
    try {
      await assignPilotTaskToPMAction(selectedChallengeId);
      await loadDashboardData();
      setIsModalOpen(false);
      setSelectedFilter("MY_TASKS");
    } catch (err) {
      console.error("Failed to assign pilot task:", err);
    } finally {
      setIsAssigning(false);
    }
  };

  // Start pilot for startup
  const handleStartPilot = async (task: any, startup: any) => {
    const targetKey = startup.pilotId || startup.id;
    setStartingPilotId(targetKey);
    try {
      await startPilotForStartupAction({
        pilotId: startup.pilotId,
        applicationId: startup.id,
        challengeId: task.challengeId,
      });
      const data = await loadDashboardData();
      if (data && selectedTaskForStartups) {
        const found = data.tasks?.find((t: any) => t.id === selectedTaskForStartups.id);
        if (found) setSelectedTaskForStartups(found);
      }
    } catch (err) {
      console.error("Failed to start pilot:", err);
    } finally {
      setStartingPilotId(null);
    }
  };

  // Generate demo milestone data for a particular startup pilot
  const handleGenerateStartupDemoMilestones = async (startup: any) => {
    setIsGeneratingMilestones(true);
    setManageMessage(null);
    try {
      const res = await generateStartupPilotMilestonesAction({
        pilotId: startup.pilotId,
        applicationId: startup.id,
        challengeId: startup.challengeId,
        startupId: startup.startupId,
      });
      setManageMessage({
        type: "success",
        text: "Demo milestone data generated! Reflected in this startup's pilot workspace.",
      });
      // Refresh dashboard data
      const freshData = await loadDashboardData();
      if (freshData && selectedTaskForStartups) {
        const found = freshData.tasks?.find((t: any) => t.id === selectedTaskForStartups.id);
        if (found) setSelectedTaskForStartups(found);
      }
      setTimeout(() => setManageMessage(null), 4000);
    } catch (err: any) {
      setManageMessage({
        type: "error",
        text: err.message || "Failed to generate demo milestone data.",
      });
    } finally {
      setIsGeneratingMilestones(false);
    }
  };

  // Selected challenge preview in modal
  const selectedChallengePreview = useMemo(() => {
    return availableChallenges.find((c) => c.id === selectedChallengeId) || null;
  }, [availableChallenges, selectedChallengeId]);

  // Counts
  const counts = useMemo(() => {
    return {
      myTasks: tasks.length,
      activePilots: activePilots.length,
      milestone: STATIC_MILESTONE_TASKS.length,
      sealed: STATIC_SEALED_TASKS.length,
    };
  }, [tasks, activePilots]);

  // Header Title & Subtitle based on role
  const displayTitle = isDeptAdmin 
    ? "Tasks List of Pilot Manager" 
    : (title || "My Tasks");

  const displaySubtitle = isDeptAdmin
    ? "Pilot trial tasks assigned to Pilot Manager. Review shortlisted startups and initiate sandbox workspaces."
    : (subtitle || "Review shortlisted startups and initiate sandbox workspaces.");

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-4 sm:pb-6 max-w-7xl mx-auto w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden space-y-3 sm:space-y-4 animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
            <span>{displayTitle}</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {tasks.length + activePilots.length}
            </span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">{displaySubtitle}</p>
        </div>

        {isDeptAdmin && (
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                if (availableChallenges.length > 0 && !selectedChallengeId) {
                  setSelectedChallengeId(availableChallenges[0].id);
                }
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors shadow-2xs cursor-pointer"
            >
              <Plus size={16} />
              <span>Assign a New Task</span>
            </button>
          </div>
        )}
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* Tab Bar */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-600 self-start">
          <button
            type="button"
            onClick={() => setSelectedFilter("MY_TASKS")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "MY_TASKS" 
                ? "bg-white text-blue-900 shadow-xs font-bold" 
                : "hover:text-slate-900"
            }`}
          >
            Tasks from Admin <span className="opacity-70 ml-1">({counts.myTasks})</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedFilter("ACTIVE")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "ACTIVE" 
                ? "bg-white text-blue-800 shadow-xs font-bold" 
                : "hover:text-slate-900"
            }`}
          >
            Active Pilot <span className="opacity-70 ml-1">({counts.activePilots})</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedFilter("MILESTONE")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "MILESTONE" 
                ? "bg-white text-amber-800 shadow-xs font-bold" 
                : "hover:text-slate-900"
            }`}
          >
            Milestone Review <span className="opacity-70 ml-1">({counts.milestone})</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedFilter("SEALED")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "SEALED" 
                ? "bg-white text-emerald-800 shadow-xs font-bold" 
                : "hover:text-slate-900"
            }`}
          >
            Sealed <span className="opacity-70 ml-1">({counts.sealed})</span>
          </button>
        </div>

        {/* Right Controls: Refresh & Search Input */}
        <div className="flex items-center gap-2">
          <TableRefreshButton title="Fetch latest pilot tasks" onRefresh={handleRefresh} />
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        
        {/* ============================================================== */}
        {/* VIEW 1: MY TASKS (Admin Assigned Tasks for PM) */}
        {/* ============================================================== */}
        {selectedFilter === "MY_TASKS" && (
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
            {isLoadingData ? (
              <div className="flex items-center justify-center py-20 text-slate-400">
                <Loader2 size={24} className="animate-spin text-blue-600 mr-2" />
                <span className="text-sm font-medium">Loading assigned tasks...</span>
              </div>
            ) : tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                  <Rocket size={24} />
                </div>
                <h3 className="font-bold text-slate-800 text-base mb-1">No Pilot Tasks in My Tasks</h3>
                <p className="text-xs text-slate-500 max-w-md mb-4 leading-relaxed">
                  Pilot Manager has no tasks assigned yet. In Admin dashboard, click <strong>&quot;Assign a New Task&quot;</strong> to forward a shortlisted Problem Statement to the Pilot Manager.
                </p>
                {isDeptAdmin && (
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Assign a New Task Now</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <th className="py-3 px-4 whitespace-nowrap">Challenge</th>
                        <th className="py-3 px-4 whitespace-nowrap">Assigned Date</th>
                        <th className="py-3 px-4 whitespace-nowrap">Status</th>
                        <th className="py-3 px-4 whitespace-nowrap">Eligible Startups</th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {tasks
                        .filter(t => !searchQuery || t.topic?.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map((task) => {
                          const rawStatus = (task.status || "").toLowerCase();
                          let displayStatus: "assigned" | "ongoing" | "completed" = "assigned";
                          if (rawStatus.includes("active") || rawStatus.includes("ongoing") || rawStatus.includes("progress")) {
                            displayStatus = "ongoing";
                          } else if (rawStatus.includes("complete") || rawStatus.includes("seal") || rawStatus.includes("close")) {
                            displayStatus = "completed";
                          } else {
                            displayStatus = "assigned";
                          }

                          return (
                            <tr key={task.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="font-bold text-[#10334A] text-sm flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                  <span>{task.topic}</span>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                                {task.dateAssigned}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {displayStatus === "ongoing" ? (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                    Ongoing
                                  </span>
                                ) : displayStatus === "completed" ? (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    Completed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                    Assigned
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-2 rounded-full text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200/80">
                                  {task.startups?.length || 0}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <button
                                  onClick={() => setSelectedTaskForStartups(task)}
                                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors shadow-2xs cursor-pointer"
                                >
                                  <span>View</span>
                                  <ChevronRight size={13} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 2: ACTIVE PILOT (Running Pilot Workspaces) */}
        {/* ============================================================== */}
        {selectedFilter === "ACTIVE" && (
          <div className="flex-1 min-h-0 flex flex-col">
            <div className="shrink-0 hidden md:grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)_150px_120px] gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
              <div>Startup</div>
              <div>Project / Challenge Statement</div>
              <div>Stage / Status</div>
              <div className="text-right">Action</div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
              {activePilots.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                    <Activity size={24} />
                  </div>
                  <h3 className="font-bold text-slate-800 text-base mb-1">No Active Pilots Running</h3>
                  <p className="text-xs text-slate-500 max-w-sm mb-4 leading-relaxed">
                    Start a pilot from the <strong>&quot;My Tasks&quot;</strong> tab by selecting a shortlisted startup and clicking &quot;Start Pilot&quot;.
                  </p>
                  <button
                    onClick={() => setSelectedFilter("MY_TASKS")}
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <span>Go to My Tasks</span>
                  </button>
                </div>
              ) : (
                activePilots
                  .filter(p => 
                    !searchQuery || 
                    p.application.startup.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    p.challenge.title.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((pilot) => (
                    <div 
                      key={pilot.id}
                      className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-blue-50/30 transition-colors flex flex-col md:grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)_150px_120px] gap-2 md:gap-4 md:items-center"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2 h-2 rounded-full shrink-0 bg-blue-500" />
                        <span className="font-bold text-slate-900 text-sm truncate" title={pilot.application.startup.name}>
                          {pilot.application.startup.name}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <Link
                          href={`/pilots/${pilot.id}`}
                          className="text-left font-medium text-slate-900 hover:text-blue-600 transition-colors text-sm truncate block"
                          title={pilot.challenge.title}
                        >
                          {pilot.challenge.title}
                        </Link>
                      </div>

                      <div className="flex items-center">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border bg-blue-50 text-blue-800 border-blue-200">
                          <Activity size={12} className="text-blue-600" />
                          <span>Pilot Active</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-end pt-1 md:pt-0">
                        <Link 
                          href={`/pilots/${pilot.id}`} 
                          className="inline-flex items-center gap-1.5 bg-[#10334A] hover:bg-[#164464] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-2xs cursor-pointer"
                        >
                          <span>Workspace</span>
                          <ChevronRight size={13} />
                        </Link>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 3: MILESTONE REVIEW */}
        {/* ============================================================== */}
        {selectedFilter === "MILESTONE" && (
          <div className="flex-1 min-h-0 flex flex-col">
            <div className="shrink-0 hidden md:grid md:grid-cols-12 gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
              <div className="col-span-6">Pilot Topic</div>
              <div className="col-span-3">Status</div>
              <div className="col-span-3 text-right">Action</div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
              {STATIC_MILESTONE_TASKS.map((t) => (
                <div key={t.id} className="px-5 py-3.5 border-b border-slate-200 flex flex-col md:grid md:grid-cols-12 gap-2 md:items-center">
                  <div className="md:col-span-6 font-medium text-sm text-slate-900">{t.topic}</div>
                  <div className="md:col-span-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                      {t.status}
                    </span>
                  </div>
                  <div className="md:col-span-3 text-right">
                    <Link href="/pilots" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
                      <span>Workspaces</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 4: SEALED */}
        {/* ============================================================== */}
        {selectedFilter === "SEALED" && (
          <div className="flex-1 min-h-0 flex flex-col">
            <div className="shrink-0 hidden md:grid md:grid-cols-12 gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
              <div className="col-span-6">Pilot Topic</div>
              <div className="col-span-3">Status</div>
              <div className="col-span-3 text-right">Action</div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
              {STATIC_SEALED_TASKS.map((t) => (
                <div key={t.id} className="px-5 py-3.5 border-b border-slate-200 flex flex-col md:grid md:grid-cols-12 gap-2 md:items-center">
                  <div className="md:col-span-6 font-medium text-sm text-slate-900">{t.topic}</div>
                  <div className="md:col-span-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {t.status}
                    </span>
                  </div>
                  <div className="md:col-span-3 text-right">
                    <Link href="/pilots" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline">
                      <span>Sealed Audit</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* ============================================================== */}
      {/* POPUP: ASSIGN PILOT TASK (Screenshot 2: PS Selector Only)       */}
      {/* ============================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header: Title, Icon, X button (No Demo Fill Button) */}
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Rocket size={16} />
                </div>
                <h3 className="text-base font-bold text-[#10334A]">Assign Pilot Task</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            
            {/* Modal Form: PS Selector instead of all input boxes */}
            <form onSubmit={handleAssignTask} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Shortlisted Problem Statement <span className="text-blue-600">*</span>
                </label>
                
                {availableChallenges.length === 0 ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
                    No Problem Statements currently have shortlisted startups awaiting pilot. Please run Stage 2 shortlisting first.
                  </div>
                ) : (
                  <select
                    value={selectedChallengeId}
                    onChange={(e) => setSelectedChallengeId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
                    required
                  >
                    {availableChallenges.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.title} ({ch.shortlistedCount} Shortlisted Startups)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Selected PS Preview Card */}
              {selectedChallengePreview && (
                <div className="p-3.5 bg-blue-50/50 border border-blue-200 rounded-xl space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#10334A] text-sm">
                      {selectedChallengePreview.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px]">
                      {selectedChallengePreview.shortlistedCount} Shortlisted
                    </span>
                  </div>

                  <p className="text-slate-500 text-[11px]">
                    Department: <strong>{selectedChallengePreview.departmentName}</strong> · Domain: <strong>{selectedChallengePreview.domain || "Civic Tech"}</strong>
                  </p>

                  <div className="pt-2 border-t border-blue-200/60">
                    <span className="font-semibold text-slate-700 block mb-1 text-[11px]">
                      Eligible Shortlisted Startups:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedChallengePreview.startups.map((st: any) => (
                        <span 
                          key={st.id}
                          className="px-2 py-0.5 bg-white border border-blue-200 rounded-md text-[11px] font-medium text-slate-800"
                        >
                          {st.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <p className="text-[11px] text-slate-400">
                Forwarding this task will grant the Pilot Manager governance to choose startups and initiate pilot trials.
              </p>

              {/* Form Actions */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isAssigning || availableChallenges.length === 0}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors text-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isAssigning && <Loader2 size={14} className="animate-spin" />}
                  <span>{isAssigning ? "Forwarding..." : "Forward to Pilot Manager"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Pilot Eligible Startups for Selected PS (Dept Admin) */}
      {selectedTaskForStartups && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 flex items-start justify-between bg-slate-50/50">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                    Challenge
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {selectedTaskForStartups.dateAssigned}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#10334A]">
                  {selectedTaskForStartups.topic}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pilot-eligible startups shortlisted for this challenge. Review trial status, ratings, and workspaces.
                </p>
              </div>
              <button
                onClick={() => setSelectedTaskForStartups(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body: Startups Table */}
            <div className="p-5 overflow-y-auto flex-1">
              {(!selectedTaskForStartups.startups || selectedTaskForStartups.startups.length === 0) ? (
                <div className="text-center py-12 text-slate-400 text-sm">
                  No pilot-eligible startups found for this problem statement.
                </div>
              ) : (
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <th className="py-3 px-4">Startup</th>
                        <th className="py-3 px-4">Pilot Status</th>
                        <th className="py-3 px-4">Field Rating</th>
                        <th className="py-3 px-4 text-right">Pilot</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {selectedTaskForStartups.startups.map((st: any) => {
                        const isCompleted = st.pilotStatus === "COMPLETED" || st.pilotStatus === "FINAL_APPROVED" || st.pilotStatus === "VALIDATED";
                        const isActive = st.pilotStatus === "PILOT_ACTIVE" || st.pilotStatus === "ACTIVE";

                        return (
                          <tr key={st.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3.5 px-4 font-bold text-[#10334A]">
                              <div className="text-sm">{st.name}</div>
                              <div className="text-[11px] text-slate-400 font-medium">
                                DPIIT: {st.dpiitNumber || "Verified"}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {isActive ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                                  Active Pilot
                                </span>
                              ) : isCompleted ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <CheckCircle2 size={12} className="text-emerald-600" />
                                  Completed
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                  <Clock size={12} className="text-amber-600" />
                                  Awaiting Pilot
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {!st.allMilestonesVerified ? (
                                <span 
                                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-400 bg-slate-50 border border-slate-200 cursor-not-allowed"
                                  title="Rating is locked until all milestone deliverables & evidence are verified by the Pilot Manager"
                                >
                                  <Lock size={11} className="text-slate-400" />
                                  <span>Rating Locked</span>
                                </span>
                              ) : st.avgRating ? (
                                <Link
                                  href={st.pilotId ? `/pilots/${st.pilotId}/feedback` : `/pilots`}
                                  className="inline-flex items-center gap-1.5 hover:underline"
                                  title="View ratings"
                                >
                                  <span className="font-bold text-orange-600 text-xs">★ {st.avgRating}/5.0</span>
                                  <span className="text-[10px] text-slate-400 font-medium">({st.ratingCount || 1} reviews)</span>
                                </Link>
                              ) : (
                                <span className="text-slate-400 text-[11px] font-medium">No ratings yet</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              {/* Dept Admin: Manage popup controls */}
                              {isDeptAdmin ? (
                                <div className="flex items-center justify-end gap-2">
                                  {(isActive || isCompleted) && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      <CheckCircle2 size={12} className="text-emerald-600" />
                                      {isCompleted ? "Completed" : "Active in Pilots"}
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setManageStartup({
                                        ...st,
                                        challengeTopic: selectedTaskForStartups.topic,
                                        challengeId: selectedTaskForStartups.challengeId,
                                      })
                                    }
                                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-2xs cursor-pointer"
                                    title="Manage pilot workspace & demo data"
                                  >
                                    <Settings size={12} />
                                    <span>Manage</span>
                                    <ChevronRight size={12} />
                                  </button>
                                </div>
                              ) : (
                                /* Pilot Manager: Start control & Workspace link */
                                isActive || isCompleted ? (
                                  <div className="flex items-center justify-end gap-2">
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      <CheckCircle2 size={12} className="text-emerald-600" />
                                      Active in Pilots
                                    </span>
                                    {st.pilotId && (
                                      <Link
                                        href={`/pilots/${st.pilotId}`}
                                        className="inline-flex items-center gap-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                                      >
                                        <span>Workspace</span>
                                        <ExternalLink size={11} />
                                      </Link>
                                    )}
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleStartPilot(selectedTaskForStartups, st)}
                                    disabled={startingPilotId === (st.pilotId || st.id)}
                                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 shadow-2xs hover:shadow-xs"
                                  >
                                    {startingPilotId === (st.pilotId || st.id) ? (
                                      <Loader2 size={12} className="animate-spin" />
                                    ) : (
                                      <Play size={11} className="fill-current" />
                                    )}
                                    <span>{startingPilotId === (st.pilotId || st.id) ? "Starting..." : "Start"}</span>
                                  </button>
                                )
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50/50 flex justify-end">
              <button
                onClick={() => setSelectedTaskForStartups(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Startup Pilot Modal (Dept Admin) */}
      {manageStartup && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 bg-slate-50/80 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full font-mono">
                    Pilot Management
                  </span>
                  <span className="text-xs text-slate-400">
                    DPIIT: {manageStartup.dpiitNumber || "Verified"}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#10334A] leading-snug">
                  {manageStartup.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate max-w-sm" title={manageStartup.challengeTopic}>
                  {manageStartup.challengeTopic}
                </p>
              </div>
              <button
                onClick={() => setManageStartup(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              {manageMessage && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    manageMessage.type === "success"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-red-50 text-red-800 border border-red-200"
                  }`}
                >
                  {manageMessage.type === "success" ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                  <span>{manageMessage.text}</span>
                </div>
              )}

              {/* Option 1: Open Workspace */}
              <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 bg-white transition-all shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                      <ExternalLink size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#10334A]">Open Workspace</h4>
                      <p className="text-[11px] text-slate-500">Access full pilot milestones, telemetry, and evidence</p>
                    </div>
                  </div>
                  <Link
                    href={manageStartup.pilotId ? `/pilots/${manageStartup.pilotId}` : `/pilots`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shadow-2xs shrink-0"
                  >
                    <span>Open Workspace</span>
                    <ChevronRight size={12} />
                  </Link>
                </div>
              </div>

              {/* Option 2: Demo Data */}
              <div className="p-4 rounded-xl border border-slate-200 hover:border-purple-300 bg-white transition-all shadow-2xs space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center font-bold shrink-0 mt-0.5">
                      <Sparkles size={16} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-[#10334A]">Demo Data</h4>
                        <span className="text-[10px] font-bold uppercase bg-purple-100 text-purple-800 px-1.5 py-0.2 rounded font-mono">
                          Simulate
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                        Generates submitted milestone deliverables, evidence reports, and attachments for this startup.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handleGenerateStartupDemoMilestones(manageStartup)}
                    disabled={isGeneratingMilestones}
                    title="Generates realistic demo milestones and submitted evidence for this startup's pilot workspace so the Pilot Manager can review and verify them"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-bold transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
                  >
                    {isGeneratingMilestones ? (
                      <>
                        <Loader2 size={13} className="animate-spin text-purple-200" />
                        <span>Generating Demo Data...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={13} className="text-purple-200" />
                        <span>Demo Data</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/60 flex justify-end">
              <button
                type="button"
                onClick={() => setManageStartup(null)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
