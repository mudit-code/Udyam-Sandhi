import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle, AlertTriangle, Clock, ChevronRight, FileCheck } from "lucide-react";
import { CompareSelectionUI } from "./CompareSelectionUI";

export default async function EvaluationsPage() {
  const user = (await getSimulationUser()) as any;
  if (!user) redirect("/");

  const isEvaluator = user.roles.some((r: any) => ['CHALLENGE_OWNER', 'DEPARTMENT_ADMIN', 'PILOT_MANAGER', 'PROCUREMENT_OFFICER'].includes(r.role.name));
  if (!isEvaluator) redirect("/");

  let assignments: any[] = [];
  try {
    assignments = await (prisma as any).evaluationAssignment.findMany({
      where: { evaluatorId: user.id },
      include: {
        application: {
          include: { challenge: true, startup: true }
        }
      }
    });
  } catch (error) {
    assignments = [
      {
        id: "eval-1",
        submitted: false,
        conflictDeclared: false,
        application: {
          id: "app-1",
          startupId: "demo-startup-1",
          challengeId: "ch-101",
          challenge: { id: "ch-101", title: "Smart City Traffic AI Optimization" },
          startup: { id: "demo-startup-1", name: "UrbanMobility AI Pvt Ltd", trlLevel: 7 },
        },
      },
      {
        id: "eval-2",
        submitted: false,
        conflictDeclared: false,
        application: {
          id: "app-2",
          startupId: "demo-startup-2",
          challengeId: "ch-101",
          challenge: { id: "ch-101", title: "Smart City Traffic AI Optimization" },
          startup: { id: "demo-startup-2", name: "TrafficPulse Analytics", trlLevel: 8 },
        },
      },
    ];
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border shadow-sm">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center space-x-3">
            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
              <FileCheck size={24} />
            </div>
            <span>My Evaluations</span>
          </h1>
          <p className="text-slate-500 mt-2 ml-15">Score Stage A applications and shortlist promising startups.</p>
        </div>
      </div>

      {/* Compare widget — only shown when multiple startups on same challenge */}
      <CompareSelectionUI assignments={assignments} />

      <div className="grid grid-cols-1 gap-4">
        {assignments.length === 0 && (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 flex flex-col items-center justify-center text-slate-400">
            <FileCheck size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium text-slate-600">No evaluations pending</p>
            <p className="text-sm">You currently have no applications assigned to you for evaluation.</p>
          </div>
        )}
        
        {assignments.map((assignment: any) => {
          let statusColor = "bg-blue-50 text-blue-700 border-blue-200";
          let StatusIcon = Clock;
          let statusText = "Pending Evaluation";
          let actionText = "Start Evaluation";

          if (assignment.submitted) {
            statusColor = "bg-emerald-50 text-emerald-700 border-emerald-200";
            StatusIcon = CheckCircle;
            statusText = "Completed";
            actionText = "View Score";
          } else if (assignment.conflictDeclared) {
            statusColor = "bg-red-50 text-red-700 border-red-200";
            StatusIcon = AlertTriangle;
            statusText = "Conflict Declared";
            actionText = "View Record";
          }

          return (
            <Link 
              key={assignment.id}
              href={`/evaluations/${assignment.id}`}
              className="group bg-white rounded-2xl border shadow-sm hover:shadow-md hover:border-emerald-300 transition-all p-6 flex flex-col md:flex-row md:items-center justify-between"
            >
              <div className="space-y-1 mb-4 md:mb-0">
                <div className="flex items-center space-x-3 mb-2">
                  <span className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusColor}`}>
                    <StatusIcon size={16} />
                    <span>{statusText}</span>
                  </span>
                  <span className="text-sm font-medium text-slate-500">Startup: {assignment.application.startup.name}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {assignment.application.challenge.title}
                </h3>
              </div>

              <div className="flex items-center space-x-4 text-slate-400 group-hover:text-emerald-600 transition-colors">
                <span className="text-sm font-medium">{actionText}</span>
                <div className="w-10 h-10 rounded-full bg-slate-50 group-hover:bg-emerald-50 flex items-center justify-center transition-colors">
                  <ChevronRight size={20} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
