import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Flag, PlusCircle, CheckCircle2, Clock, CheckSquare, Search, FileEdit } from "lucide-react";

export default async function StudioDashboard() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const challenges = await prisma.challenge.findMany({
    where: { departmentId: user.departmentId || undefined },
    orderBy: { createdAt: 'desc' }
  });

  const isOwner = user.roles.some(r => r.role.name === 'CHALLENGE_OWNER');
  const isApprover = user.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN');

  const getStatusConfig = (status: string) => {
    switch(status) {
      case 'PUBLISHED': return { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: <CheckCircle2 size={16} className="text-emerald-500" /> };
      case 'UNDER_REVIEW': return { color: 'bg-amber-50 text-amber-700 border-amber-200', icon: <Search size={16} className="text-amber-500" /> };
      case 'DRAFT': return { color: 'bg-slate-50 text-slate-700 border-slate-200', icon: <FileEdit size={16} className="text-slate-500" /> };
      default: return { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: <Clock size={16} className="text-blue-500" /> };
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl border shadow-sm">
        <div className="mb-4 md:mb-0">
          <h1 className="text-3xl font-bold text-slate-900 flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <Flag size={24} />
            </div>
            <span>Challenge Studio</span>
          </h1>
          <p className="text-slate-500 mt-2 ml-15">Draft, review, and publish government problem statements.</p>
        </div>
        {isOwner && (
          <Link href="/studio/new" className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm transition-colors">
            <PlusCircle size={18} />
            <span>Draft New Challenge</span>
          </Link>
        )}
      </div>

      <div className="grid gap-4">
        {challenges.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 flex flex-col items-center justify-center text-slate-400">
            <Flag size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium text-slate-600">No challenges found</p>
            <p className="text-sm">There are currently no challenges in your department's studio.</p>
          </div>
        ) : (
          challenges.map((challenge) => {
            const statusConfig = getStatusConfig(challenge.status);
            return (
              <div key={challenge.id} className="relative group bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex flex-col md:flex-row md:items-center justify-between">
                <Link href={`/studio/${challenge.id}`} className="absolute inset-0 z-0 rounded-2xl"></Link>
                <div className="mb-4 md:mb-0 relative z-10 pointer-events-none">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusConfig.color}`}>
                      {statusConfig.icon}
                      <span>{challenge.status.replace(/_/g, ' ')}</span>
                    </span>
                    <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{challenge.domain}</span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors pointer-events-auto">{challenge.title}</h2>
                  <div className="text-sm text-slate-500 mt-1">
                    Created on {new Date(challenge.createdAt).toLocaleDateString()}
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 relative z-10">
                  {isApprover && challenge.status === 'UNDER_REVIEW' && (
                    <Link href={`/studio/${challenge.id}/review`} className="flex items-center space-x-2 bg-amber-100 hover:bg-amber-200 text-amber-800 px-4 py-2 rounded-xl text-sm font-bold transition-colors border border-amber-200">
                      <CheckSquare size={16} />
                      <span>Review & Approve</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
