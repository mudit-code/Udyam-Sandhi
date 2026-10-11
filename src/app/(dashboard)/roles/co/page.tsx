"use client";

import { useState, useEffect, useRef } from "react";
import { Flag, X, Upload, Paperclip, FileText, CheckCircle2, Download, Loader2 } from "lucide-react";
import Link from "next/link";
import { getChallengesByTitlesAction } from "@/app/actions/challenge";
import { getTasksAction, createTaskAction, deleteTaskAction } from "@/app/actions/task";
import { getCurrentUserRolesAction } from "@/app/actions/roles";

const DEMO_TASKS = [
  { 
    topic: "Smart Traffic Optimization", 
    description: "Design an AI-powered traffic light control system that adapts to real-time traffic flow, minimizing congestion during peak hours.",
    file: { name: "Traffic_Optimization_Feasibility_Report.pdf", size: 2450000, type: "application/pdf" }
  },
  { 
    topic: "Waste Management Analytics", 
    description: "Develop a predictive model for municipal waste collection schedules based on historical fill rates and seasonal variations.",
    file: { name: "Municipal_Waste_Routing_Specs.pdf", size: 1820000, type: "application/pdf" }
  },
  { 
    topic: "Public Transit Commuter App", 
    description: "Create a mobile application that provides real-time tracking, accessibility information, and crowding levels for all city buses.",
    file: { name: "Transit_Telemetry_API_Overview.docx", size: 3100000, type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }
  },
  { 
    topic: "Urban Heat Island Mitigation", 
    description: "Propose a pilot project using smart sensors to map microclimates and trigger automated cooling interventions in vulnerable neighborhoods.",
    file: { name: "Urban_Microclimate_Sensor_Array_Spec.pdf", size: 2150000, type: "application/pdf" }
  },
  { 
    topic: "Digital Identity for Citizen Services", 
    description: "Implement a secure, blockchain-based verification system to streamline access to municipal welfare programs.",
    file: { name: "Citizen_Identity_Framework_V2.pdf", size: 1650000, type: "application/pdf" }
  }
];

import { ChallengeManageModal } from "@/components/ChallengeManageModal";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getTaskAssignmentDemoVariant } from "@/lib/demo/demoFill";

export default function ChallengeOwnerDashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [managedTask, setManagedTask] = useState<any>(null);
  const [manageChallengeId, setManageChallengeId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [userRoles, setUserRoles] = useState<string[]>([]);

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

  useEffect(() => {
    async function loadRoles() {
      const roles = await getCurrentUserRolesAction();
      setUserRoles(roles);
    }
    loadRoles();
    async function loadTasks() {
      let currentTasks = await getTasksAction();
      
      const titles = currentTasks.map((t: any) => t.topic);
      if (titles.length > 0) {
        try {
          const challenges = await getChallengesByTitlesAction(titles);
          currentTasks = currentTasks.map((t: any) => {
            const ch = challenges.find((c: any) => c.title === t.topic);
            if (ch) {
              const formattedStatus = ch.status === 'RECEIVED_FOR_REVISION' || ch.status.includes('REVISION') || (ch.status === 'DRAFT' && (ch as any).returnRemarks)
                ? 'Received for Revision'
                : ch.status === 'UNDER_REVIEW'
                ? 'Under Review'
                : ch.status === 'PUBLISHED'
                ? 'Published'
                : 'Draft';
              return { ...t, status: formattedStatus, challengeId: ch.id };
            }
            return t;
          });
        } catch (e) {
          console.error("Failed to fetch challenges for tasks", e);
        }
      }
      setTasks(currentTasks);
    }
    
    loadTasks();
    const interval = setInterval(loadTasks, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleRevoke = async () => {
    if (!revokeWarningTask) return;
    setIsRevoking(true);
    const res = await deleteTaskAction(revokeWarningTask.id);
    setIsRevoking(false);
    if (res.success) {
      setTasks(tasks.filter(t => t.id !== revokeWarningTask.id));
      setManagedTask(null);
      setRevokeWarningTask(null);
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.topic.trim()) return;
    
    setIsAssigning(true);
    setUploadError(null);

    let attachmentPayload: { name: string; size: number; type?: string; url?: string } | null = null;

    if (attachedFile) {
      if (attachedFile.file) {
        try {
          const formData = new FormData();
          formData.append("file", attachedFile.file);
          const res = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });
          const data = await res.json();
          if (data.success && data.url) {
            attachmentPayload = {
              name: data.name,
              size: data.size,
              type: data.type,
              url: data.url,
            };
          } else {
            throw new Error(data.error || "Failed to upload file");
          }
        } catch (err: any) {
          console.error("Upload failed", err);
          setUploadError("Document upload failed: " + (err.message || "Unknown error"));
          setIsAssigning(false);
          return;
        }
      } else {
        attachmentPayload = {
          name: attachedFile.name,
          size: attachedFile.size,
          type: attachedFile.type,
          url: attachedFile.url || `/uploads/tasks/${attachedFile.name}`,
        };
      }
    }

    const result = await createTaskAction(newTask.topic, newTask.description, attachmentPayload);
    setIsAssigning(false);
    
    if (result.success && result.task) {
      const newTaskObj = {
        id: result.task.id,
        topic: result.task.topic,
        status: result.task.status,
        priority: result.task.priority,
        dateAssigned: new Date(result.task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        description: result.task.description,
        attachmentName: result.task.attachmentName,
        attachmentSize: result.task.attachmentSize,
        attachmentType: result.task.attachmentType,
        attachmentUrl: result.task.attachmentUrl,
      };
      setTasks([newTaskObj, ...tasks]);
    }
    
    setIsModalOpen(false);
    setNewTask({ topic: "", description: "" });
    setAttachedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs relative">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-[#10334A] flex items-center gap-2">
            <Flag size={20} className="text-orange-600" />
            Challenge Owner Governance
          </h3>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-orange-700 transition-colors shadow-xs cursor-pointer text-sm"
          >
            Assign a New Task
          </button>
        </div>
        <div>
          <h4 className="font-semibold text-slate-700 mb-3">Ongoing Tasks</h4>
          <div className="flex flex-col gap-3">
            {tasks.map(task => (
              <div key={task.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#10334A]">{task.topic}</div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                      task.status?.toLowerCase().includes('revision')
                        ? 'bg-amber-100 text-amber-800'
                        : task.status?.toLowerCase().includes('publish')
                        ? 'bg-emerald-100 text-emerald-800'
                        : task.status?.toLowerCase().includes('review')
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}>
                      {task.status}
                    </span>
                    {task.attachmentName && (
                      <span className="flex items-center gap-1 text-orange-600 font-semibold bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">
                        <Paperclip size={11} />
                        <span className="truncate max-w-[150px]">{task.attachmentName}</span>
                      </span>
                    )}
                  </div>
                </div>
                {task.status?.toLowerCase().includes("publish") && task.challengeId ? (
                  <button 
                    onClick={() => setManageChallengeId(task.challengeId)}
                    className="text-orange-600 text-sm font-bold hover:underline cursor-pointer"
                  >
                    Manage
                  </button>
                ) : task.status?.toLowerCase().includes("review") && task.challengeId ? (
                  <Link 
                    href={`/studio/${task.challengeId}/review`}
                    className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    Review & Decide
                  </Link>
                ) : task.status?.toLowerCase().includes("revision") && task.challengeId ? (
                  <Link 
                    href={`/studio/${task.challengeId}`}
                    className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    View Feedback
                  </Link>
                ) : task.challengeId ? (
                  <Link 
                    href={`/studio/${task.challengeId}`}
                    className="text-orange-600 text-sm font-bold hover:underline cursor-pointer"
                  >
                    Manage
                  </Link>
                ) : (
                  <button 
                    onClick={() => setManagedTask(task)}
                    className="text-orange-600 text-sm font-bold hover:underline cursor-pointer"
                  >
                    Manage
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Manage Task Modal */}
      {managedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-[#10334A]">Manage Task</h3>
              <button 
                onClick={() => setManagedTask(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-xl font-bold text-[#10334A] mb-1">{managedTask.topic}</h4>
                <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                  managedTask.status?.toLowerCase().includes('revision')
                    ? 'bg-amber-100 text-amber-800'
                    : managedTask.status?.toLowerCase().includes('publish')
                    ? 'bg-emerald-100 text-emerald-800'
                    : managedTask.status?.toLowerCase().includes('review')
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-slate-100 text-slate-700'
                }`}>
                  {managedTask.status}
                </div>
              </div>
              
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                <h5 className="text-sm font-bold text-slate-700 mb-2">Description</h5>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {managedTask.description || "No detailed description provided for this task. Please coordinate with the assigned challenge owner for further details."}
                </p>
              </div>

              {/* Attached Document Section */}
              {managedTask.attachmentName && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <h5 className="text-sm font-bold text-slate-700 mb-2.5 flex items-center gap-2">
                    <Paperclip size={16} className="text-orange-600" />
                    Attached Specification / Document
                  </h5>
                  <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                        <FileText size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{managedTask.attachmentName}</p>
                        <p className="text-xs text-slate-400">
                          {managedTask.attachmentSize ? formatFileSize(managedTask.attachmentSize) : "Document"}
                        </p>
                      </div>
                    </div>
                    {(managedTask.attachmentUrl || managedTask.attachmentName) ? (
                      <a
                        href={`/api/tasks/download?file=${encodeURIComponent(managedTask.attachmentName || managedTask.attachmentUrl?.split("/").pop() || "document.pdf")}`}
                        download={managedTask.attachmentName || "document.pdf"}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold rounded-lg text-xs transition-colors cursor-pointer shrink-0 ml-3"
                      >
                        <Download size={14} /> Download
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 font-semibold italic">Attached</span>
                    )}
                  </div>
                </div>
              )}

              <div>
                <h5 className="text-sm font-bold text-slate-700 mb-3">Controls & Actions</h5>
                <div className="grid grid-cols-2 gap-3">
                  <button className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm transition-colors shadow-sm cursor-pointer">
                    Send Reminder
                  </button>
                  <button className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm transition-colors shadow-sm cursor-pointer">
                    Request Update
                  </button>
                  {managedTask.status?.toUpperCase() !== "PUBLISHED" && (
                    <button 
                      onClick={() => setRevokeWarningTask(managedTask)}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-sm transition-colors shadow-sm cursor-pointer col-span-2"
                    >
                      Revoke Task Assignment
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button 
                  onClick={() => setManagedTask(null)}
                  className="px-6 py-2.5 rounded-xl bg-[#10334A] text-white font-bold hover:bg-[#1a4a6b] transition-colors shadow-sm text-sm cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Warning Modal */}
      {revokeWarningTask && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Revoke Assignment?</h3>
              <p className="text-sm text-slate-600 mb-6">
                Are you sure you want to revoke the assignment for "{revokeWarningTask.topic}"? This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <button 
                  onClick={() => setRevokeWarningTask(null)}
                  disabled={isRevoking}
                  className="px-4 py-2 rounded-xl text-slate-600 font-bold hover:bg-slate-50 transition-colors text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleRevoke}
                  disabled={isRevoking}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors shadow-sm text-sm flex items-center gap-2 cursor-pointer"
                >
                  {isRevoking ? "Revoking..." : "Yes, Revoke"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-[#10334A]">Assign New Task</h3>
                <DemoFillButton
                  onFill={(variantIndex) => {
                    const variant = getTaskAssignmentDemoVariant(variantIndex);
                    setNewTask({ topic: variant.topic, description: variant.description });
                    setAttachedFile({
                      name: variant.attachmentName,
                      size: 2150000,
                      type: "application/pdf",
                    });
                  }}
                />
              </div>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  setAttachedFile(null);
                  setUploadError(null);
                }}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAssign} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Topic</label>
                <input 
                  type="text" 
                  value={newTask.topic}
                  onChange={(e) => setNewTask({...newTask, topic: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm"
                  placeholder="e.g. Smart Traffic Management"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Description</label>
                <textarea 
                  value={newTask.description}
                  onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm min-h-[100px] resize-y"
                  placeholder="Describe the task requirements..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Attach File (Optional)</label>
                
                {attachedFile ? (
                  <div className="flex items-center justify-between p-3.5 bg-orange-50/50 border border-orange-200 rounded-xl animate-in fade-in duration-200">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                        <FileText size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{attachedFile.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-slate-500">{formatFileSize(attachedFile.size)}</span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                            <CheckCircle2 size={11} /> Ready
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAttachedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0 ml-2"
                      title="Remove attached document"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div 
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f) handleFileSelect(f);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-all cursor-pointer group relative ${
                      isDragging
                        ? "border-orange-500 bg-orange-50/70"
                        : "border-slate-200 hover:border-orange-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-orange-100 group-hover:text-orange-600 transition-colors mb-2 text-slate-500">
                      <Upload size={18} />
                    </div>
                    <span className="text-sm font-medium text-slate-700">Click to upload or drag and drop</span>
                    <span className="text-xs text-slate-400 mt-1">PDF, DOCX, or ZIP (max. 10MB)</span>
                    <input 
                      ref={fileInputRef}
                      type="file" 
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt"
                      className="hidden" 
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileSelect(f);
                      }}
                    />
                  </div>
                )}

                {uploadError && (
                  <p className="text-xs font-semibold text-red-600 mt-1.5">{uploadError}</p>
                )}
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                <button 
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setAttachedFile(null);
                    setUploadError(null);
                  }}
                  disabled={isAssigning}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors text-sm cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isAssigning}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-orange-600 text-white font-bold hover:bg-orange-700 transition-colors shadow-sm text-sm cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isAssigning ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Assigning...</span>
                    </>
                  ) : (
                    "Assign Task"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Challenge Manage Governance Modal */}
      {manageChallengeId && (
        <ChallengeManageModal
          challengeId={manageChallengeId}
          isOpen={!!manageChallengeId}
          onClose={() => setManageChallengeId(null)}
        />
      )}
    </div>
  );
}
