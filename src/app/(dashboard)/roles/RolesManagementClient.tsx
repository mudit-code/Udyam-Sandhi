"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Flag, 
  Compass, 
  FileBadge 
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
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Heading */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10334A] tracking-tight">
          Manage Department Roles
        </h1>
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
                <Compass size={18} />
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

    </div>
  );
}
