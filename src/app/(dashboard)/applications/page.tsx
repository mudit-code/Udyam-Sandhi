import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { FileText, ChevronRight, CheckCircle2, Clock, XCircle, FileEdit } from "lucide-react";

export default async function ApplicationsPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const isStartup = user.roles.some(r => r.role.name === 'STARTUP_ADMIN' || r.role.name === 'STARTUP_TEAM_MEMBER');
  const isChallengeOwner = user.roles.some(r => r.role.name === 'CHALLENGE_OWNER');
  const isGovReviewer = user.roles.some(r => r.role.name === 'GOVERNMENT_APPROVER' || r.role.name === 'DEPARTMENT_ADMIN');

  let applications: any[] = [];

  if (isStartup && user.startupId) {
    applications = await prisma.application.findMany({
      where: { startupId: user.startupId },
      include: { challenge: { include: { department: true } }, startup: true }
    });
  } else if (isGovReviewer) {
    applications = await prisma.application.findMany({
      where: { 
        challenge: { departmentId: user.departmentId || undefined },
        status: { not: 'DRAFT' }
      },
      include: { challenge: { include: { department: true } }, startup: true }
    });
  } else if (isChallengeOwner) {
    applications = await prisma.application.findMany({
      where: { 
        challenge: { ownerUserId: user.id },
        status: { not: 'DRAFT' }
      },
      include: { challenge: { include: { department: true } }, startup: true }
    });
  }

  const getStatusConfig = (status: string) => {
    switch(status) {
      case 'ELIGIBLE': return { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: <CheckCircle2 size={16} className="text-emerald-500" /> };
      case 'INELIGIBLE': return { color: 'bg-red-50 text-red-700 border-red-200', icon: <XCircle size={16} className="text-red-500" /> };
      case 'DRAFT': return { color: 'bg-slate-50 text-slate-700 border-slate-200', icon: <FileEdit size={16} className="text-slate-500" /> };
      default: return { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: <Clock size={16} className="text-blue-500" /> };
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border shadow-sm">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <FileText size={24} />
            </div>
            <span>{isStartup ? "My Applications" : "Submitted Applications"}</span>
          </h1>
          <p className="text-slate-500 mt-2 ml-15">Track and manage Stage A applications for active challenges.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {applications.length === 0 && (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 flex flex-col items-center justify-center text-slate-400">
            <FileText size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium text-slate-600">No applications found</p>
            <p className="text-sm">You haven't {isStartup ? "submitted any applications" : "received any applications"} yet.</p>
          </div>
        )}

        {applications.map((app) => {
          const statusConfig = getStatusConfig(app.status);
          return (
            <Link 
              key={app.id}
              href={app.status === 'DRAFT' ? `/applications/${app.id}/edit` : `/applications/${app.id}`}
              className="group bg-white rounded-2xl border shadow-sm hover:shadow-md hover:border-blue-300 transition-all p-6 flex flex-col md:flex-row md:items-center justify-between"
            >
              <div className="space-y-1 mb-4 md:mb-0">
                <div className="flex items-center space-x-3 mb-2">
                  <span className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusConfig.color}`}>
                    {statusConfig.icon}
                    <span>{app.status.replace(/_/g, ' ')}</span>
                  </span>
                  {!isStartup && <span className="text-sm font-medium text-slate-500">by {app.startup.name}</span>}
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                  {app.challenge.title}
                </h3>
                <p className="text-sm font-medium text-slate-500">
                  {app.challenge.department.name}
                </p>
              </div>

              <div className="flex items-center space-x-4 text-slate-400 group-hover:text-blue-600 transition-colors">
                <span className="text-sm font-medium">{app.status === 'DRAFT' ? 'Continue Draft' : 'View Details'}</span>
                <div className="w-10 h-10 rounded-full bg-slate-50 group-hover:bg-blue-50 flex items-center justify-center transition-colors">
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
