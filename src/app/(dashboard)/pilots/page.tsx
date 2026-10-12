import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Rocket, ChevronRight, Activity, Zap } from "lucide-react";

export default async function PilotsPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const pilotSelect = {
    id: true,
    status: true,
    challenge: {
      select: {
        title: true,
        department: { select: { name: true } },
      },
    },
    application: {
      select: {
        startup: { select: { name: true } },
      },
    },
  };

  let pilots = [];
  if (user.roles.some((r) => r.role.name === "STARTUP") && user.startupId) {
    pilots = await prisma.pilot.findMany({
      where: { application: { startupId: user.startupId } },
      select: pilotSelect,
    });
  } else {
    pilots = await prisma.pilot.findMany({
      where: user.departmentId ? { challenge: { departmentId: user.departmentId } } : undefined,
      select: pilotSelect,
    });
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border shadow-sm">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center space-x-3">
            <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
              <Rocket size={24} />
            </div>
            <span>Pilot Workspaces</span>
          </h1>
          <p className="text-slate-500 mt-2 ml-15">Manage active pilot projects, milestones, and evidence submissions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {pilots.length === 0 && (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 flex flex-col items-center justify-center text-slate-400">
            <Rocket size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium text-slate-600">No active pilots</p>
            <p className="text-sm">There are currently no active pilot workspaces available to you.</p>
          </div>
        )}
        
        {pilots.map(p => (
          <Link 
            key={p.id}
            href={`/pilots/${p.id}`}
            className="group bg-white rounded-2xl border shadow-sm hover:shadow-md hover:border-amber-300 transition-all p-6 flex flex-col md:flex-row md:items-center justify-between"
          >
            <div className="space-y-1 mb-4 md:mb-0">
              <div className="flex items-center space-x-3 mb-2">
                <span className="flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-blue-50 text-blue-700 border-blue-200">
                  <Activity size={16} />
                  <span>{p.status.replace(/_/g, ' ')}</span>
                </span>
                <span className="text-sm font-medium text-slate-500">Startup: {p.application.startup.name}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                {p.challenge.title}
              </h3>
              <p className="text-sm font-medium text-slate-500">
                {p.challenge.department.name}
              </p>
            </div>

            <div className="flex items-center space-x-4 text-slate-400 group-hover:text-amber-600 transition-colors">
              <span className="text-sm font-medium">Enter Workspace</span>
              <div className="w-10 h-10 rounded-full bg-slate-50 group-hover:bg-amber-50 flex items-center justify-center transition-colors">
                <ChevronRight size={20} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
