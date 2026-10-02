"use client";

import { useState } from "react";
import { 
  UserCog, 
  ShieldCheck, 
  Flag, 
  Rocket, 
  FileBadge, 
  AlertTriangle, 
  CheckCircle2, 
  Building2, 
  UserCheck, 
  Users,
  Info
} from "lucide-react";
import { assignDepartmentRole } from "@/app/actions/roles";

interface UserRoleInfo {
  id: string;
  name: string;
  email: string;
  roles: string[];
}

interface RolesManagementClientProps {
  departmentName: string;
  users: UserRoleInfo[];
  currentUserId: string;
}

export function RolesManagementClient({
  departmentName,
  users: initialUsers,
  currentUserId
}: RolesManagementClientProps) {
  const [users, setUsers] = useState<UserRoleInfo[]>(initialUsers);
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const challengeOwners = users.filter(u => u.roles.includes("CHALLENGE_OWNER"));
  const pilotManagers = users.filter(u => u.roles.includes("PILOT_MANAGER"));
  const procurementOfficers = users.filter(u => u.roles.includes("PROCUREMENT_OFFICER"));

  // Check for any Segregation of Duties conflicts (e.g. same user holding both PM and PO)
  const sodViolations = users.filter(
    u => u.roles.includes("PILOT_MANAGER") && u.roles.includes("PROCUREMENT_OFFICER")
  );

  const handleRoleToggle = async (userId: string, roleName: 'CHALLENGE_OWNER' | 'PILOT_MANAGER' | 'PROCUREMENT_OFFICER', currentlyHas: boolean) => {
    setLoadingUserId(userId);
    setFeedback(null);

    const action = currentlyHas ? 'remove' : 'add';
    const res = await assignDepartmentRole(userId, roleName, action);

    setLoadingUserId(null);

    if (res.success) {
      setUsers(prev => prev.map(u => {
        if (u.id !== userId) return u;
        const newRoles = currentlyHas 
          ? u.roles.filter(r => r !== roleName)
          : [...u.roles, roleName];
        return { ...u, roles: newRoles };
      }));

      setFeedback({
        type: 'success',
        message: `Successfully ${currentlyHas ? 'revoked' : 'assigned'} ${roleName.replace(/_/g, ' ')} role.`
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error || "Failed to update role."
      });
    }

    setTimeout(() => {
      setFeedback(null);
    }, 4500);
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#E07A1F] uppercase tracking-wider">
            <Building2 size={16} />
            <span>{departmentName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10334A] tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <UserCog size={22} />
            </div>
            <span>Manage Department Roles</span>
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl font-medium">
            Oversee and assign departmental responsibilities for <strong>Challenge Owners (CO)</strong>, <strong>Pilot Managers (PM)</strong>, and <strong>Procurement Officers (PO)</strong> with strict Segregation of Duties (SoD) enforcement.
          </p>
        </div>

        {/* SoD Compliance Status Badge */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 shrink-0 flex items-center gap-3.5">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${sodViolations.length === 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
            {sodViolations.length === 0 ? <ShieldCheck size={22} /> : <AlertTriangle size={22} />}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">SoD Compliance</div>
            <div className="text-sm font-extrabold text-[#10334A]">
              {sodViolations.length === 0 ? "100% Segregated" : "Violation Detected"}
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div className={`p-4 rounded-xl text-sm font-semibold flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-200 border ${
          feedback.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* 3 Core Roles Summary Cards (CO, PM, PO) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Role 1: Challenge Owner (CO) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-orange-300 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-extrabold text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Role 01 · CO
              </span>
              <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <Flag size={18} />
              </div>
            </div>
            <h2 className="text-lg font-bold text-[#10334A] mb-1">Challenge Owner</h2>
            <p className="text-xs text-slate-500 font-medium mb-4 leading-relaxed">
              Formulates operational problem statements, defines evaluation criteria (QCBS), and shortlists Stage A startup proposals.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-400 mb-2">Assigned Officers ({challengeOwners.length}):</div>
            <div className="flex flex-wrap gap-1.5">
              {challengeOwners.length > 0 ? (
                challengeOwners.map(u => (
                  <span key={u.id} className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                    {u.name}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No officers assigned</span>
              )}
            </div>
          </div>
        </div>

        {/* Role 2: Pilot Manager (PM) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-blue-300 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Role 02 · PM
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                <Rocket size={18} />
              </div>
            </div>
            <h2 className="text-lg font-bold text-[#10334A] mb-1">Pilot Manager</h2>
            <p className="text-xs text-slate-500 font-medium mb-4 leading-relaxed">
              Supervises funded sandbox execution workspaces, verifies milestone deliverables, and generates SHA-256 evidence seals.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-400 mb-2">Assigned Officers ({pilotManagers.length}):</div>
            <div className="flex flex-wrap gap-1.5">
              {pilotManagers.length > 0 ? (
                pilotManagers.map(u => (
                  <span key={u.id} className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                    {u.name}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No officers assigned</span>
              )}
            </div>
          </div>
        </div>

        {/* Role 3: Procurement Officer (PO) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-emerald-300 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Role 03 · PO
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <FileBadge size={18} />
              </div>
            </div>
            <h2 className="text-lg font-bold text-[#10334A] mb-1">Procurement Officer</h2>
            <p className="text-xs text-slate-500 font-medium mb-4 leading-relaxed">
              Validates final pilot trials under GFR 192(iv), authorizes escrow payouts, and initiates the direct procurement tender handover.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-400 mb-2">Assigned Officers ({procurementOfficers.length}):</div>
            <div className="flex flex-wrap gap-1.5">
              {procurementOfficers.length > 0 ? (
                procurementOfficers.map(u => (
                  <span key={u.id} className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                    {u.name}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No officers assigned</span>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Segregation of Duties (SoD) Governance Note */}
      <div className="bg-orange-50/70 border border-orange-200/80 rounded-2xl p-5 flex items-start gap-4">
        <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 mt-0.5">
          <Info size={20} />
        </div>
        <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          <strong className="text-[#10334A] font-bold block mb-0.5">GFR 192(iv) &amp; CVC Segregation of Duties Mandate:</strong>
          In public procurement governance, the official who manages trial milestones (<strong>Pilot Manager</strong>) must remain independent from the officer who authorizes milestone funds and certifies procurement validity (<strong>Procurement Officer</strong>). The platform automatically blocks conflicting cross-assignments.
        </div>
      </div>

      {/* Department Team Members Role Assignment Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
              <Users size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#10334A]">Department Officers &amp; Assigned Roles</h3>
              <p className="text-xs text-slate-500 font-medium">Toggle roles for team members. Changes apply instantly to active permissions.</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-6">Officer Name &amp; Email</th>
                <th className="py-3.5 px-6">Active Roles</th>
                <th className="py-3.5 px-4 text-center">Challenge Owner (CO)</th>
                <th className="py-3.5 px-4 text-center">Pilot Manager (PM)</th>
                <th className="py-3.5 px-4 text-center">Procurement Officer (PO)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {users.map((officer) => {
                const isCO = officer.roles.includes("CHALLENGE_OWNER");
                const isPM = officer.roles.includes("PILOT_MANAGER");
                const isPO = officer.roles.includes("PROCUREMENT_OFFICER");
                const isDeptAdmin = officer.roles.includes("DEPARTMENT_ADMIN");
                const isLoading = loadingUserId === officer.id;

                return (
                  <tr key={officer.id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* Name & Email */}
                    <td className="py-4 px-6">
                      <div className="font-bold text-[#10334A]">{officer.name}</div>
                      <div className="text-xs text-slate-400 font-mono">{officer.email}</div>
                    </td>

                    {/* Current Roles Badges */}
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1.5">
                        {isDeptAdmin && (
                          <span className="text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-md">
                            Dept Admin
                          </span>
                        )}
                        {isCO && (
                          <span className="text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-200 px-2 py-0.5 rounded-md">
                            CO
                          </span>
                        )}
                        {isPM && (
                          <span className="text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-md">
                            PM
                          </span>
                        )}
                        {isPO && (
                          <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                            PO
                          </span>
                        )}
                        {officer.roles.length === 0 && (
                          <span className="text-xs text-slate-400 italic">None</span>
                        )}
                      </div>
                    </td>

                    {/* Toggle: Challenge Owner */}
                    <td className="py-4 px-4 text-center">
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => handleRoleToggle(officer.id, 'CHALLENGE_OWNER', isCO)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isCO 
                            ? 'bg-orange-600 text-white shadow-xs hover:bg-orange-700' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                        }`}
                      >
                        {isCO ? <CheckCircle2 size={13} /> : <UserCheck size={13} />}
                        <span>{isCO ? "Assigned" : "Assign"}</span>
                      </button>
                    </td>

                    {/* Toggle: Pilot Manager */}
                    <td className="py-4 px-4 text-center">
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => handleRoleToggle(officer.id, 'PILOT_MANAGER', isPM)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isPM 
                            ? 'bg-blue-600 text-white shadow-xs hover:bg-blue-700' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                        }`}
                      >
                        {isPM ? <CheckCircle2 size={13} /> : <UserCheck size={13} />}
                        <span>{isPM ? "Assigned" : "Assign"}</span>
                      </button>
                    </td>

                    {/* Toggle: Procurement Officer */}
                    <td className="py-4 px-4 text-center">
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => handleRoleToggle(officer.id, 'PROCUREMENT_OFFICER', isPO)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isPO 
                            ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                        }`}
                      >
                        {isPO ? <CheckCircle2 size={13} /> : <UserCheck size={13} />}
                        <span>{isPO ? "Assigned" : "Assign"}</span>
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
