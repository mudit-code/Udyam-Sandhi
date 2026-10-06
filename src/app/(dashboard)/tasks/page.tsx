"use client";

import { ListTodo, CheckCircle2, Clock, ArrowRight, FileText } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function ChallengeOwnerTasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("co_tasks_v3");
    if (saved) {
      setTasks(JSON.parse(saved));
    } else {
      const initial = [
        { id: 3, topic: "Water Quality Monitoring Framework", status: "Just Assigned", priority: "High", dateAssigned: "Oct 5, 2026", description: "Design a pilot for real-time water quality monitoring using IoT sensors across the city reservoir." }
      ];
      setTasks(initial);
      localStorage.setItem("co_tasks_v3", JSON.stringify(initial));
    }
  }, []);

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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center font-bold text-xl">
            {tasks.filter(t => t.priority === 'High').length}
          </div>
          <div>
            <h3 className="text-slate-500 text-sm font-bold">High Priority</h3>
            <p className="text-[#10334A] font-extrabold text-xl">Needs Attention</p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h2 className="font-bold text-[#10334A]">Task Board</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {tasks.map(task => (
            <div key={task.id} className="p-6 hover:bg-slate-50 transition-colors group">
              <div className="flex flex-col md:flex-row justify-between gap-4 md:items-center mb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${task.priority === 'High' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#10334A]">{task.topic}</h3>
                    <div className="flex items-center gap-3 text-xs font-semibold mt-1">
                      <span className="flex items-center gap-1 text-slate-500">
                        <Clock size={14} /> Assigned: {task.dateAssigned}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full ${task.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
                        {task.priority} Priority
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                    <CheckCircle2 size={14} />
                    {task.status}
                  </span>
                  <Link 
                    href={`/studio/new?task=${task.id}&title=${encodeURIComponent(task.topic)}`}
                    className="hidden md:flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:border-orange-300 hover:text-orange-600 text-slate-600 rounded-xl text-sm font-bold transition-all shadow-sm group-hover:shadow cursor-pointer"
                  >
                    Work on Task <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
              
              <div className="pl-14">
                <p className="text-slate-600 text-sm leading-relaxed max-w-3xl">
                  {task.description}
                </p>
                <Link 
                  href={`/studio/new?task=${task.id}&title=${encodeURIComponent(task.topic)}`}
                  className="md:hidden mt-4 flex items-center gap-2 px-4 py-2 w-full justify-center bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold cursor-pointer"
                >
                  Work on Task <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
