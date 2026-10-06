"use client";

import { useState, useEffect } from "react";
import { Flag, X, Upload, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getChallengesByTitlesAction } from "@/app/actions/challenge";

export default function ChallengeOwnerDashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [managedTask, setManagedTask] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    async function loadTasks() {
      let currentTasks = [];
      const saved = localStorage.getItem("co_tasks_v3");
      if (saved) {
        currentTasks = JSON.parse(saved);
      } else {
        currentTasks = [
          { id: 3, topic: "Water Quality Monitoring Framework", status: "Just Assigned", priority: "High", dateAssigned: "Oct 5, 2026", description: "Design a pilot for real-time water quality monitoring using IoT sensors across the city reservoir." }
        ];
        localStorage.setItem("co_tasks_v3", JSON.stringify(currentTasks));
      }
      
      const titles = currentTasks.map((t: any) => t.topic);
      if (titles.length > 0) {
        try {
          const challenges = await getChallengesByTitlesAction(titles);
          currentTasks = currentTasks.map((t: any) => {
            const ch = challenges.find((c: any) => c.title === t.topic);
            if (ch) {
              return { ...t, status: ch.status.replace(/_/g, ' '), challengeId: ch.id };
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
  }, []);

  const [newTask, setNewTask] = useState({ topic: "", description: "" });

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.topic.trim()) return;
    
    const newTaskObj = { 
      id: Date.now(), 
      topic: newTask.topic, 
      status: "Just Assigned",
      priority: "High",
      dateAssigned: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      description: newTask.description
    };
    
    const updated = [newTaskObj, ...tasks];
    setTasks(updated);
    localStorage.setItem("co_tasks_v2", JSON.stringify(updated));
    
    setIsModalOpen(false);
    setNewTask({ topic: "", description: "" });
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
      <Link href="/roles" className="inline-flex items-center text-slate-500 hover:text-[#10334A] font-bold text-sm transition-colors mb-2">
        <ArrowLeft size={16} className="mr-2" />
        Back to Roles
      </Link>
      
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs relative">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-[#10334A] flex items-center gap-2">
            <Flag size={20} className="text-orange-600" />
            Challenge Owner Dashboard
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
                  <div className="text-xs text-slate-500 mt-1">Status: {task.status}</div>
                </div>
                {task.challengeId ? (
                  <Link 
                    href={`/studio/${task.challengeId}/review`}
                    className="bg-blue-100 text-blue-700 px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-200 transition-colors"
                  >
                    View Details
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
                <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-700">
                  {managedTask.status}
                </div>
              </div>
              
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                <h5 className="text-sm font-bold text-slate-700 mb-2">Description</h5>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {managedTask.description || "No detailed description provided for this task. Please coordinate with the assigned challenge owner for further details."}
                </p>
              </div>

              <div>
                <h5 className="text-sm font-bold text-slate-700 mb-3">Controls & Actions</h5>
                <div className="grid grid-cols-2 gap-3">
                  <button className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm transition-colors shadow-sm cursor-pointer">
                    Send Reminder
                  </button>
                  <button className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm transition-colors shadow-sm cursor-pointer">
                    Request Update
                  </button>
                  <button className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-sm transition-colors shadow-sm cursor-pointer col-span-2">
                    Revoke Task Assignment
                  </button>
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

      {/* Assign Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-[#10334A]">Assign New Task</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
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
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer group relative">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-orange-100 group-hover:text-orange-600 transition-colors mb-2">
                    <Upload size={18} />
                  </div>
                  <span className="text-sm font-medium">Click to upload or drag and drop</span>
                  <span className="text-xs text-slate-400 mt-1">PDF, DOCX, or ZIP (max. 10MB)</span>
                  <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-orange-600 text-white font-bold hover:bg-orange-700 transition-colors shadow-sm text-sm cursor-pointer"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
