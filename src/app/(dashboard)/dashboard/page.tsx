import { getSimulationUser } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Flag, FileText, CheckCircle, Rocket, Building, Wallet, Settings, UserCog, ListTodo, Globe } from "lucide-react";
import { AiProfileParserWidget } from "@/components/AiProfileParserWidget";


const ROLE_NAMES: Record<string, string> = {
  DEPARTMENT_ADMIN: "Department Admin",
  CHALLENGE_OWNER: "Challenge Owner (CO)",
  PILOT_MANAGER: "Pilot Manager (PM)",
  PROCUREMENT_OFFICER: "Procurement Officer (PO)",
  STARTUP: "Startup Admin"
};

export default async function DashboardPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  const isGov = user.roles.some(r => ['CHALLENGE_OWNER', 'DEPARTMENT_ADMIN', 'PILOT_MANAGER', 'PROCUREMENT_OFFICER'].includes(r.role.name));
  const isStartup = user.roles.some(r => r.role.name === 'STARTUP');
  const isAuditor = user.roles.some(r => r.role.name === 'PROCUREMENT_OFFICER');
  const isDeptAdmin = user.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN');
  const isChallengeOwner = user.roles.some(r => r.role.name === 'CHALLENGE_OWNER');
  const isPilotManager = user.roles.some(r => r.role.name === 'PILOT_MANAGER');
  const isProcurementOfficer = !isDeptAdmin && user.roles.some(r => r.role.name === 'PROCUREMENT_OFFICER');

  return (
    <div className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6 sm:space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#10334A] rounded-2xl p-6 text-white shadow-lg shadow-[#10334A]/20 border border-[#184561]">
          <h3 className="font-medium text-slate-300 mb-4">Active Profile</h3>
          <p className="text-2xl font-bold mb-1">{user.name}</p>
          <p className="text-slate-400 text-sm">{user.email}</p>
        </div>

        <div className="md:col-span-2 bg-white rounded-2xl p-6 border shadow-sm flex flex-col justify-center">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Context Binding</h3>
          <div className="flex flex-wrap gap-3">
            {user.roles
              .filter((r: any) => !(isDeptAdmin && (r.role.name === 'CHALLENGE_OWNER' || r.role.name === 'PILOT_MANAGER')))
              .filter((r: any) => !(isPilotManager && r.role.name === 'CHALLENGE_OWNER'))
              .map((r: any) => (
              <span key={r.roleId} className="px-3 py-1 bg-slate-100 text-[#405C66] text-sm rounded-lg font-bold border border-slate-200 shadow-sm">
                {ROLE_NAMES[r.role.name] || r.role.name.replace(/_/g, ' ')}
              </span>
            ))}
            {user.department && (
              <span className="flex items-center space-x-1.5 px-3 py-1 bg-orange-50 text-orange-700 text-sm rounded-lg font-bold border border-orange-100 shadow-sm">
                <Building size={16} /><span>{user.department.name}</span>
              </span>
            )}
            {user.startup && (
              <span className="flex items-center space-x-1.5 px-3 py-1 bg-orange-50 text-orange-700 text-sm rounded-lg font-bold border border-orange-100 shadow-sm">
                <Rocket size={16} /><span>{user.startup.name}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-[#10334A] mt-8 mb-6">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Dept Admin: Role Governance */}
        {isDeptAdmin && (
          <Link href="/roles" className="group bg-white p-6 rounded-2xl border shadow-sm hover:border-orange-300 hover:shadow-md transition-all text-left flex flex-col">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <UserCog size={24} />
            </div>
            <h3 className="font-bold text-[#10334A] mb-2">Manage Roles</h3>
            <p className="text-sm text-slate-500 flex-1">Oversee and assign departmental roles for Challenge Owners, Pilot Managers, and Procurement Officers with SoD compliance.</p>
          </Link>
        )}

        {/* Challenge Owner: Assigned Tasks (hidden for PM) */}
        {!isDeptAdmin && isChallengeOwner && !isPilotManager && (
          <Link href="/tasks" className="group bg-white p-6 rounded-2xl border shadow-sm hover:border-orange-300 hover:shadow-md transition-all text-left flex flex-col">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <ListTodo size={24} />
            </div>
            <h3 className="font-bold text-[#10334A] mb-2">My Assigned Tasks</h3>
            <p className="text-sm text-slate-500 flex-1">View and manage tasks assigned to you by the Department Admin.</p>
          </Link>
        )}

        {/* Pilot Manager: Assigned Tasks */}
        {!isDeptAdmin && isPilotManager && (
          <Link href="/tasks" className="group bg-white p-6 rounded-2xl border shadow-sm hover:border-orange-300 hover:shadow-md transition-all text-left flex flex-col">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <ListTodo size={24} />
            </div>
            <h3 className="font-bold text-[#10334A] mb-2">Tasks from Admin</h3>
            <p className="text-sm text-slate-500 flex-1">View and execute pilot trial tasks assigned to you by the Department Admin.</p>
          </Link>
        )}

        {/* Challenge Owner: Create Challenge (hidden for PM) */}
        {!isDeptAdmin && isChallengeOwner && !isPilotManager && (
          <Link href="/studio/new" className="group bg-white p-6 rounded-2xl border shadow-sm hover:border-orange-300 hover:shadow-md transition-all text-left flex flex-col">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Flag size={24} />
            </div>
            <h3 className="font-bold text-[#10334A] mb-2">Create Challenge</h3>
            <p className="text-sm text-slate-500 flex-1">Draft a new operational challenge and define evaluation criteria.</p>
          </Link>
        )}

        {isStartup && (
          <Link href="/discovery" className="group bg-white p-6 rounded-2xl border shadow-sm hover:border-orange-300 hover:shadow-md transition-all text-left flex flex-col">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Rocket size={24} />
            </div>
            <h3 className="font-bold text-[#10334A] mb-2">Challenges</h3>
            <p className="text-sm text-slate-500 flex-1">Browse published government challenges and submit your Stage A application.</p>
          </Link>
        )}

        {isGov && !isDeptAdmin && !isPilotManager && !isProcurementOfficer && (
          <Link href="/evaluations" className="group bg-white p-6 rounded-2xl border shadow-sm hover:border-orange-300 hover:shadow-md transition-all text-left flex flex-col">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <CheckCircle size={24} />
            </div>
            <h3 className="font-bold text-[#10334A] mb-2">Evaluate Startups</h3>
            <p className="text-sm text-slate-500 flex-1">Score applications and shortlist candidates for the pilot phase.</p>
          </Link>
        )}

        {!isProcurementOfficer && (
          <Link href="/pilots" className="group bg-white p-6 rounded-2xl border shadow-sm hover:border-orange-300 hover:shadow-md transition-all text-left flex flex-col">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Wallet size={24} />
            </div>
            <h3 className="font-bold text-[#10334A] mb-2">Active Pilots</h3>
            <p className="text-sm text-slate-500 flex-1">Manage milestones, submit evidence, and process payments securely.</p>
          </Link>
        )}

        <Link href="/solutions" className="group bg-white p-6 rounded-2xl border shadow-sm hover:border-orange-300 hover:shadow-md transition-all text-left flex flex-col">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Globe size={24} />
          </div>
          <h3 className="font-bold text-[#10334A] mb-2">Procured Solutions</h3>
          <p className="text-sm text-slate-500 flex-1">
            {isStartup
              ? "Track tested innovations onboarded for government procurement under GFR 192(iv)."
              : "Review verified pilot records, cryptographic audit dossiers, and procurement decisions."}
          </p>
        </Link>



      </div>

      {/* AI Profile Parser — only for Startup role */}
      {isStartup && (user.startupId || user.startup?.id) && (
        <div className="mt-6">
          <AiProfileParserWidget startupId={(user.startupId || user.startup?.id) as string} />
        </div>
      )}
    </div>
  );
}
