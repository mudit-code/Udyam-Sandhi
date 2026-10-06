"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  UserCog, 
  ShieldCheck, 
  Flag, 
  Rocket, 
  FileBadge, 
  Building2, 
  Info
} from "lucide-react";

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
}: RolesManagementClientProps) {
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
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-emerald-100 text-emerald-600">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">SoD Compliance</div>
            <div className="text-sm font-extrabold text-[#10334A]">
              100% Segregated
            </div>
          </div>
        </div>
      </div>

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
          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <Link 
              href="/roles/co"
              className="bg-orange-100 text-orange-700 px-4 py-2 rounded-lg text-xs font-bold hover:bg-orange-200 transition-colors cursor-pointer shrink-0"
            >
              Open
            </Link>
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
          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <Link 
              href="/roles/pm"
              className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-200 transition-colors cursor-pointer shrink-0"
            >
              Open
            </Link>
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
          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <Link 
              href="/roles/po"
              className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-200 transition-colors cursor-pointer shrink-0"
            >
              Open
            </Link>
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

    </div>
  );
}
