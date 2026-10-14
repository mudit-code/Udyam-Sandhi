"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { 
  Flag, 
  X, 
  Upload, 
  Paperclip, 
  FileText, 
  Download, 
  Loader2,
  Plus,
  Search,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  AlertCircle,
  SlidersHorizontal
} from "lucide-react";
import Link from "next/link";
import { getTasksAction, createTaskAction, deleteTaskAction } from "@/app/actions/task";
import { getCurrentUserRolesAction } from "@/app/actions/roles";
import { ChallengeManageModal } from "@/components/ChallengeManageModal";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getTaskAssignmentDemoVariant } from "@/lib/demo/demoFill";
import { TableRefreshButton } from "@/components/TableRefreshButton";

const DEFAULT_CO_TASKS = [
  {
    id: "co-1",
    topic: "AI-Driven Autonomous Traffic Management Challenge",
    description: "Multi-intersection signal adaptation and emergency EV pre-emption in live city sandbox zone.",
    status: "Published",
    attachmentName: "traffic_ai_challenge_spec.pdf",
    attachmentSize: 2150000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 12, 2026",
    challengeId: "demo-ch-1"
  },
  {
    id: "co-2",
    topic: "Autonomous Ocean Debris Recovery Drone Platform",
    description: "High-endurance marine surface drone for automated coastal plastic waste extraction.",
    status: "In Review",
    attachmentName: "ocean_debris_eval_criteria.pdf",
    attachmentSize: 1890000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 11, 2026",
    challengeId: "demo-ch-2"
  },
  {
    id: "co-3",
    topic: "High-Altitude Solar UAV Propulsion System",
    description: "Stratospheric pseudo-satellite endurance propulsion and lightweight photovoltaic integration.",
    status: "Revisions",
    attachmentName: "uav_propulsion_revisions.pdf",
    attachmentSize: 3450000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 10, 2026",
    challengeId: "demo-ch-3"
  },
  {
    id: "co-4",
    topic: "Smart Grid Edge-AI Fault Prediction",
    description: "Substation automated tiering under simulated 120% load surge conditions.",
    status: "Published",
    attachmentName: "smartgrid_edge_challenge.pdf",
    attachmentSize: 2780000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 09, 2026",
    challengeId: "demo-ch-4"
  },
  {
    id: "co-5",
    topic: "Rural Tele-ICU Portable Diagnostics Kit",
    description: "Integrated point-of-care vital telemetry device with offline AI triage guidance.",
    status: "In Review",
    attachmentName: "tele_icu_scope_document.pdf",
    attachmentSize: 1650000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 08, 2026",
    challengeId: "demo-ch-5"
  },
  {
    id: "co-6",
    topic: "Port Terminal Automated Container Scanner",
    description: "High-speed non-intrusive container cargo radiography with AI anomaly detection.",
    status: "Revisions",
    attachmentName: "container_scanner_revisions.pdf",
    attachmentSize: 4100000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 07, 2026",
    challengeId: "demo-ch-6"
  },
  {
    id: "co-7",
    topic: "Disaster Response Ad-Hoc Satellite Mesh",
    description: "Low-Earth orbit emergency communications node deployable within 15 minutes of outage.",
    status: "Published",
    attachmentName: "satellite_mesh_challenge.pdf",
    attachmentSize: 3200000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 06, 2026",
    challengeId: "demo-ch-7"
  },
  {
    id: "co-8",
    topic: "Hyperspectral Crop Disease Early Detection",
    description: "Drone-mounted narrowband hyperspectral sensor array with automated fungal pathogen mapping.",
    status: "In Review",
    attachmentName: "hyperspectral_crop_specs.pdf",
    attachmentSize: 2950000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 05, 2026",
    challengeId: "demo-ch-8"
  },
  {
    id: "co-9",
    topic: "EV Battery Thermal Runaway Suppression System",
    description: "Phase-change fire retardant injection system for high-density lithium-ion packs.",
    status: "Published",
    attachmentName: "battery_safety_challenge.pdf",
    attachmentSize: 2400000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 04, 2026",
    challengeId: "demo-ch-9"
  },
  {
    id: "co-10",
    topic: "Municipal Solid Waste Automated Sorter",
    description: "Conveyor robotic delta-arm sorting for dry mixed recyclables exceeding 95% purity.",
    status: "Revisions",
    attachmentName: "waste_sorter_clarifications.pdf",
    attachmentSize: 1820000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 03, 2026",
    challengeId: "demo-ch-10"
  },
  {
    id: "co-11",
    topic: "Defense Border Surveillance Acoustic Array",
    description: "Ground-vibration and ultrasonic acoustic sensor grid for stealth tunnel detection.",
    status: "Published",
    attachmentName: "acoustic_surveillance_spec.pdf",
    attachmentSize: 3780000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 02, 2026",
    challengeId: "demo-ch-11"
  },
  {
    id: "co-12",
    topic: "Underground Pipeline Gas Leakage Optical Sensor",
    description: "Infrared differential absorption lidar for real-time methane emission quantification.",
    status: "In Review",
    attachmentName: "gas_leak_optical_eval.pdf",
    attachmentSize: 2280000,
    attachmentType: "application/pdf",
    dateAssigned: "Oct 01, 2026",
    challengeId: "demo-ch-12"
  },
  {
    id: "co-13",
    topic: "High-Speed Rail Track Flaw Ultrasonic Detector",
    description: "Axle-mounted electromagnetic acoustic transducer for sub-millimeter rail flaw detection.",
    status: "Published",
    attachmentName: "rail_track_ultrasonic_rfp.pdf",
    attachmentSize: 4500000,
    attachmentType: "application/pdf",
    dateAssigned: "Sep 30, 2026",
    challengeId: "demo-ch-13"
  },
  {
    id: "co-14",
    topic: "Water Treatment Microplastic Removal Filter",
    description: "Electro-coagulation membrane filtration for municipal water treatment facilities.",
    status: "Revisions",
    attachmentName: "microplastic_filter_scope.pdf",
    attachmentSize: 1940000,
    attachmentType: "application/pdf",
    dateAssigned: "Sep 29, 2026",
    challengeId: "demo-ch-14"
  },
  {
    id: "co-15",
    topic: "Cold-Storage Vaccine Integrity RFID Monitor",
    description: "Cryptographically authenticated tamper sensor logging cold storage breach events.",
    status: "Published",
    attachmentName: "rfid_integrity_challenge.pdf",
    attachmentSize: 2850000,
    attachmentType: "application/pdf",
    dateAssigned: "Sep 28, 2026",
    challengeId: "demo-ch-15"
  }
];

export default function ChallengeOwnerDashboard({
  initialRoles = [],
  initialTasks = []
}: {
  initialRoles?: string[];
  initialTasks?: any[];
} = {}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [managedTask, setManagedTask] = useState<any>(null);
  const [manageChallengeId, setManageChallengeId] = useState<string | null>(null);
  
  const [tasks, setTasks] = useState<any[]>(initialTasks && initialTasks.length > 0 ? initialTasks : []);
  const [isLoaded, setIsLoaded] = useState(false);

  // Sync initialTasks or load fallback from localStorage
  useEffect(() => {
    if (initialTasks && initialTasks.length > 0) {
      setTasks(initialTasks);
      try {
        localStorage.setItem("co_tasks_store_v2", JSON.stringify(initialTasks));
      } catch (e) {}
    } else {
      try {
        const saved = localStorage.getItem("co_tasks_store_v2");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTasks(parsed);
          }
        }
      } catch (e) {}
    }
    setIsLoaded(true);
  }, [initialTasks]);

  const handleRefreshCoTasks = async () => {
    try {
      const [freshTasks, roles] = await Promise.all([
        getTasksAction(),
        getCurrentUserRolesAction()
      ]);
      if (roles && roles.length > 0) {
        setUserRoles(roles);
      }
      if (freshTasks && Array.isArray(freshTasks)) {
        setTasks(freshTasks);
        try {
          localStorage.setItem("co_tasks_store_v2", JSON.stringify(freshTasks));
        } catch (e) {}
      }
    } catch (e) {
      console.error("Failed to refresh CO tasks:", e);
    }
  };

  const [userRoles, setUserRoles] = useState<string[]>(initialRoles);
  const isDeptAdmin = useMemo(() => {
    return userRoles.some(r => r === "DEPARTMENT_ADMIN" || r === "ADMIN");
  }, [userRoles]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "PUBLISHED" | "REVIEW" | "REVISION">("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [newTask, setNewTask] = useState({ topic: "", description: "" });
  const [attachedFile, setAttachedFile] = useState<{
    file?: File;
    name: string;
    size: number;
    type?: string;
    url?: string;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [revokeWarningTask, setRevokeWarningTask] = useState<any>(null);
  const [isRevoking, setIsRevoking] = useState(false);

  // Sync tasks to localStorage after mount
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("co_tasks_store_v2", JSON.stringify(tasks));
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

  const loadData = useCallback(async () => {
    try {
      const [roles, currentTasks] = await Promise.all([
        getCurrentUserRolesAction(),
        getTasksAction()
      ]);
      if (roles && roles.length > 0) {
        setUserRoles(roles);
      }
      if (currentTasks && Array.isArray(currentTasks) && currentTasks.length > 0) {
        setTasks(currentTasks);
        try {
          localStorage.setItem("co_tasks_store_v2", JSON.stringify(currentTasks));
        } catch (e) {}
      }
    } catch (e) {
      // Server action fallback
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRevoke = async () => {
    if (!revokeWarningTask) return;
    setIsRevoking(true);
    try {
      await deleteTaskAction(revokeWarningTask.id);
    } catch (e) {
      // Local removal regardless
    }
    setIsRevoking(false);
    setTasks(tasks.filter(t => t.id !== revokeWarningTask.id));
    setManagedTask(null);
    setRevokeWarningTask(null);
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.topic.trim()) return;
    
    setIsAssigning(true);

    let fileData = undefined;
    if (attachedFile?.file) {
      const formData = new FormData();
      formData.append('file', attachedFile.file);
      try {
        const uploadRes = await fetch('/api/tasks/upload', {
          method: 'POST',
          body: formData,
        });
        if (uploadRes.ok) {
          fileData = await uploadRes.json();
        }
      } catch (err) {
        console.error("File upload failed:", err);
      }
    } else if (attachedFile?.url) {
      fileData = {
        name: attachedFile.name,
        size: attachedFile.size,
        type: attachedFile.type,
        url: attachedFile.url,
      };
    }

    try {
      const result = await createTaskAction(newTask.topic, newTask.description, fileData);
      if (result && result.task) {
        const newTaskObj = {
          id: result.task.id,
          topic: result.task.topic,
          status: result.task.status,
          dateAssigned: new Date(result.task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          description: result.task.description,
          attachmentName: result.task.attachmentName,
          attachmentSize: result.task.attachmentSize,
          attachmentType: result.task.attachmentType,
          attachmentUrl: result.task.attachmentUrl,
        };
        setTasks(prev => [newTaskObj, ...prev]);
      }
    } catch (err) {
      // Offline fallback
      const localTask = {
        id: "co-" + Date.now(),
        topic: newTask.topic,
        status: "Published",
        dateAssigned: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        description: newTask.description,
        attachmentName: attachedFile?.name || null,
        attachmentSize: attachedFile?.size || null,
        attachmentType: attachedFile?.type || null,
      };
      setTasks(prev => [localTask, ...prev]);
    }

    setIsAssigning(false);
    setIsModalOpen(false);
    setNewTask({ topic: "", description: "" });
    setAttachedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const counts = useMemo(() => {
    const published = tasks.filter(t => t.status?.toLowerCase().includes("publish")).length;
    const review = tasks.filter(t => t.status?.toLowerCase().includes("review")).length;
    const revision = tasks.filter(t => t.status?.toLowerCase().includes("revision")).length;
    return {
      all: tasks.length,
      published,
      review,
      revision
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = 
        task.topic?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.attachmentName?.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (!matchesSearch) return false;

      if (selectedFilter === "PUBLISHED") {
        return task.status?.toLowerCase().includes("publish");
      }
      if (selectedFilter === "REVIEW") {
        return task.status?.toLowerCase().includes("review");
      }
      if (selectedFilter === "REVISION") {
        return task.status?.toLowerCase().includes("revision");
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
      
      {/* Header */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
            <span>Tasks List of Challenge Owner</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {tasks.length}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors shadow-2xs cursor-pointer"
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
            onClick={() => setSelectedFilter("REVIEW")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedFilter === "REVIEW" 
                ? "bg-white text-blue-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            In Review <span className="opacity-70 ml-1">({counts.review})</span>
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
            Revisions <span className="opacity-70 ml-1">({counts.revision})</span>
          </button>
        </div>

        {/* Right Controls: Refresh & Search Input */}
        <div className="flex items-center gap-2">
          <TableRefreshButton title="Fetch latest tasks" onRefresh={handleRefreshCoTasks} />
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search tasks..."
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
        <div className="shrink-0 hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          <div className="col-span-5">Task Topic</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2">Attachment</div>
          <div className="col-span-1">Assigned</div>
          <div className="col-span-2 text-right">Action</div>
        </div>

        {/* Task List Items (Only this area scrolls) */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {paginatedTasks.map(task => {
            const isPublished = task.status?.toLowerCase().includes("publish");
            const isReview = task.status?.toLowerCase().includes("review");
            const isRevision = task.status?.toLowerCase().includes("revision");

            return (
              <div 
                key={task.id} 
                className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-4 md:items-center"
              >
                {/* Topic & Title */}
                <div className="md:col-span-5 flex items-center gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${
                    isPublished ? 'bg-emerald-500' :
                    isReview ? 'bg-blue-500' :
                    isRevision ? 'bg-amber-500' : 'bg-slate-300'
                  }`} />
                  
                  <button
                    onClick={() => setManagedTask(task)}
                    className="text-left font-medium text-slate-900 hover:text-orange-600 transition-colors text-sm truncate cursor-pointer"
                    title={task.topic}
                  >
                    {task.topic}
                  </button>
                </div>

                {/* Status Pill */}
                <div className="md:col-span-2 flex items-center">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isRevision
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : isPublished
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : isReview
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}>
                    {task.status}
                  </span>
                </div>

                {/* Attached File */}
                <div className="md:col-span-2 flex items-center min-w-0 text-xs">
                  {task.attachmentName ? (
                    <a
                      href={`/api/tasks/download?file=${encodeURIComponent(task.attachmentName || task.attachmentUrl?.split("/").pop() || "document.pdf")}`}
                      download={task.attachmentName || "document.pdf"}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-orange-600 font-medium truncate group"
                      title={task.attachmentName}
                    >
                      <Paperclip size={13} className="text-slate-400 group-hover:text-orange-600 shrink-0" />
                      <span className="truncate max-w-[130px]">{task.attachmentName}</span>
                      <Download size={11} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </a>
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
                  {isPublished && task.challengeId ? (
                    isDeptAdmin ? (
                      <button 
                        type="button"
                        onClick={() => setManageChallengeId(task.challengeId)}
                        className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-[#10334A] border border-slate-200 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        <SlidersHorizontal size={12} />
                        <span>Manage</span>
                      </button>
                    ) : (
                      <Link 
                        href={task.hasStageOneCompleted ? `/evaluations?challengeId=${task.challengeId}` : `/applications?challengeId=${task.challengeId}`}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        <span>{task.hasStageOneCompleted ? "Evaluations" : "Applications"}</span>
                        <ArrowRight size={12} />
                      </Link>
                    )
                  ) : isReview && task.challengeId ? (
                    <Link 
                      href={`/studio/${task.challengeId}/review`}
                      className="inline-flex items-center gap-1 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold px-3 py-1 rounded-lg transition-colors cursor-pointer shadow-2xs"
                    >
                      <span>Review</span>
                      <ExternalLink size={12} />
                    </Link>
                  ) : isRevision && task.challengeId ? (
                    <Link 
                      href={`/studio/${task.challengeId}`}
                      className="inline-flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold px-3 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Feedback</span>
                      <ExternalLink size={12} />
                    </Link>
                  ) : task.challengeId ? (
                    <Link 
                      href={`/studio/${task.challengeId}`}
                      className="text-orange-600 hover:text-orange-700 text-xs font-semibold px-3 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 transition-colors cursor-pointer border border-orange-200"
                    >
                      Studio
                    </Link>
                  ) : (
                    <button 
                      onClick={() => setManagedTask(task)}
                      className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer border border-slate-200"
                    >
                      Details
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {filteredTasks.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 space-y-2 text-center">
              <p className="font-semibold text-slate-700 text-sm">No active challenge tasks to manage</p>
              <p className="text-xs text-slate-400">
                {searchQuery 
                  ? "Try searching with different keywords." 
                  : "No tasks found under this filter tab."}
              </p>
              {(searchQuery || selectedFilter !== "ALL") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedFilter("ALL");
                  }}
                  className="text-xs font-semibold text-orange-600 hover:underline cursor-pointer pt-1"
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
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1 || filteredTasks.length === 0}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
              >
                Previous
              </button>
              <button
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

      {/* Assign Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Flag size={15} />
                </div>
                <h3 className="text-base font-bold text-[#10334A]">Assign a New Task</h3>
              </div>
              <div className="flex items-center gap-2">
                <DemoFillButton
                  label="Fill Demo Task"
                  onFill={(variantIndex) => {
                    const variant = getTaskAssignmentDemoVariant(variantIndex);
                    setNewTask({
                      topic: variant.topic,
                      description: variant.description,
                    });
                    setAttachedFile({
                      name: variant.attachmentName,
                      size: 2150000,
                      type: "application/pdf",
                    });
                  }}
                />
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <form onSubmit={handleAssign} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Task Topic / Objective <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Develop AI-Assisted Signal Timing for Urban Arterials"
                  value={newTask.topic}
                  onChange={(e) => setNewTask({ ...newTask, topic: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Scope & Requirements
                </label>
                <textarea 
                  rows={3}
                  placeholder="Provide background, target sandbox site, or special operational guidelines..."
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              {/* Upload Zone */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Attachment / Scope Document (Optional, max 10MB)
                </label>
                
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileSelect(f);
                  }}
                  className="hidden" 
                />

                {!attachedFile ? (
                  <div 
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f) handleFileSelect(f);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                      isDragging 
                        ? 'border-orange-500 bg-orange-50/50' 
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
                    }`}
                  >
                    <Upload size={18} className="mx-auto text-slate-400 mb-1.5" />
                    <p className="text-xs font-medium text-slate-700">Click to upload or drag & drop</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">PDF, DOCX, XLSX up to 10MB</p>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <Paperclip size={14} className="text-orange-600 shrink-0" />
                      <span className="truncate font-medium text-slate-800">{attachedFile.name}</span>
                      <span className="text-[11px] text-slate-400 shrink-0">({formatFileSize(attachedFile.size)})</span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => {
                        setAttachedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="p-1 hover:bg-orange-100 rounded text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {uploadError && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} /> {uploadError}
                  </p>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-2 rounded-lg text-slate-600 font-medium hover:bg-slate-50 transition-colors text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isAssigning}
                  className="px-4 py-2 rounded-lg bg-orange-600 text-white font-medium hover:bg-orange-700 transition-colors text-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isAssigning && <Loader2 size={14} className="animate-spin" />}
                  <span>{isAssigning ? "Assigning..." : "Assign Task"}</span>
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
              <h3 className="text-base font-bold text-[#10334A]">Task Details</h3>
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
                    managedTask.status?.toLowerCase().includes('revision')
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : managedTask.status?.toLowerCase().includes('publish')
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : managedTask.status?.toLowerCase().includes('review')
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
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
                    <FileText size={16} className="text-orange-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{managedTask.attachmentName}</p>
                      <p className="text-[11px] text-slate-400">{formatFileSize(managedTask.attachmentSize)}</p>
                    </div>
                  </div>
                  {(managedTask.attachmentUrl || managedTask.attachmentName) && (
                    <a
                      href={`/api/tasks/download?file=${encodeURIComponent(managedTask.attachmentName || managedTask.attachmentUrl?.split("/").pop() || "document.pdf")}`}
                      download={managedTask.attachmentName || "document.pdf"}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-orange-50 border border-slate-200 text-orange-600 font-semibold rounded-lg text-xs transition-colors shrink-0"
                    >
                      <Download size={13} /> Download
                    </a>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
                {managedTask.status?.toUpperCase() !== "PUBLISHED" ? (
                  <button 
                    onClick={() => setRevokeWarningTask(managedTask)}
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Revoke Task
                  </button>
                ) : (
                  <div />
                )}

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
                  disabled={isRevoking}
                  className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isRevoking && <Loader2 size={13} className="animate-spin" />}
                  <span>{isRevoking ? "Revoking..." : "Revoke"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Challenge Modal */}
      {manageChallengeId && (
        <ChallengeManageModal
          isOpen={true}
          challengeId={manageChallengeId}
          userRoles={userRoles.length > 0 ? userRoles : ["DEPARTMENT_ADMIN", "ADMIN"]}
          onClose={() => setManageChallengeId(null)}
          onSuccess={() => {
            loadData();
          }}
        />
      )}
    </div>
  );
}
