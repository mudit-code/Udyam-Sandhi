"use client";

import { useState } from "react";
import { PanelLeft, LayoutDashboard, Flag, FileText, CheckCircle, Rocket, FileBadge, User, Settings, HelpCircle, Menu, X, UserCog } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LogoutButton } from "@/components/LogoutButton";

export function DashboardLayoutClient({ 
  user,
  isGov,
  isStartup,
  isDeptAdmin = false,
  isChallengeOwner = false,
  header, 
  children 
}: { 
  user: { name: string; initial: string; role: string };
  isGov: boolean;
  isStartup: boolean;
  isDeptAdmin?: boolean;
  isChallengeOwner?: boolean;
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const NavLink = ({ href, icon: Icon, label }: any) => (
    <div className="group relative">
      <Link 
        href={href} 
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center text-slate-600 hover:bg-white hover:text-[#F28832] p-3 rounded-xl transition-all shadow-sm hover:shadow ${isSidebarOpen ? 'justify-start' : 'md:justify-center'}`}
      >
        <Icon size={20} className="shrink-0" />
        <span className={`font-bold ml-3 ${!isSidebarOpen && 'md:hidden'}`}>{label}</span>
      </Link>
      {!isSidebarOpen && (
        <div className="hidden md:block absolute left-full ml-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity bg-zinc-900 text-white text-sm font-medium px-3 py-1.5 rounded-full whitespace-nowrap shadow-md z-50">
          {label}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 overflow-hidden relative">
      {/* Mobile Backdrop Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden animate-in fade-in duration-200"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container: Desktop static + Mobile Off-canvas Drawer */}
      <aside 
        className={`
          fixed md:relative top-0 bottom-0 left-0 z-50 md:z-20
          bg-[#F6F5F2] border-r border-slate-200 shadow-2xl md:shadow-xl md:shadow-slate-200/50 
          text-[#10334A] flex flex-col h-full shrink-0
          transition-all duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full md:translate-x-0'}
          ${isSidebarOpen ? 'md:w-64' : 'md:w-20'}
        `}
      >
        {/* Top Header of Sidebar */}
        <div className={`h-16 md:h-20 flex items-center bg-[#F6F5F2] border-b border-slate-200 shrink-0 px-4 md:px-6 ${isSidebarOpen ? 'justify-between' : 'md:justify-center justify-between'}`}>
          <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center">
            <Logo className="w-9 h-9" withText={isSidebarOpen || isMobileMenuOpen} lightText={false} />
          </Link>
          
          {/* Close button on mobile */}
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-200 md:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>

          {/* Collapse toggle on Desktop */}
          <div className="hidden md:flex items-center relative z-50">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors"
              title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              <PanelLeft size={20} />
            </button>
          </div>
        </div>

          <div className={`flex-1 overflow-visible ${isSidebarOpen ? 'p-6' : 'p-3'} flex flex-col`}>
            {isSidebarOpen && <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">Main Menu</div>}
            
            <nav className="space-y-2">
              <NavLink href="/dashboard" icon={LayoutDashboard} label="Dashboard" />
              
              {isGov && (
                <>
                  {/* Dept Admin: Role Governance for CO, PM, PO */}
                  {isDeptAdmin && (
                    <NavLink href="/roles" icon={UserCog} label="Manage Roles (CO, PM, PO)" />
                  )}

                  {/* Challenge Owner / Other Gov: Challenge Studio (Hidden for Dept Admin) */}
                  {!isDeptAdmin && (
                    <NavLink href="/studio" icon={Flag} label="Challenge Studio" />
                  )}

                  <NavLink href="/applications" icon={FileText} label="Applications" />
                  <NavLink href="/evaluations" icon={CheckCircle} label="Evaluations" />
                </>
              )}

              {isStartup && (
                <>
                  <NavLink href="/discovery" icon={Flag} label="Discover Challenges" />
                  <NavLink href="/applications" icon={FileText} label="My Applications" />
                </>
              )}

              <NavLink href="/pilots" icon={Rocket} label="Pilot Workspaces" />
              <NavLink href="/records" icon={FileBadge} label="Knowledge Base" />
            </nav>
          </div>

          <div className="relative z-50">
            <div 
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className={`bg-white border-t border-slate-200 shrink-0 flex items-center cursor-pointer hover:bg-slate-50 transition-colors ${isSidebarOpen ? 'p-6 justify-start' : 'p-4 justify-center'}`}
            >
              {isSidebarOpen ? (
                <div className="flex items-center space-x-3 w-full min-w-0">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center font-bold text-orange-700 shrink-0 shadow-sm border border-orange-200">
                    {user.initial}
                  </div>
                  <div className="overflow-hidden min-w-0 flex-1 group relative">
                    <div className="text-sm font-bold text-[#10334A] truncate" title={user.name}>{user.name}</div>
                    <div className="text-xs font-semibold text-slate-500 truncate" title={user.role}>{user.role}</div>
                  </div>
                </div>
              ) : (
                <div className="group relative flex items-center justify-center cursor-pointer">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center font-bold text-orange-700 shadow-sm border border-orange-200">
                    {user.initial}
                  </div>
                  <div className="absolute left-full ml-4 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity bg-zinc-900 text-white text-sm font-medium px-3 py-1.5 rounded-full whitespace-nowrap shadow-md z-50">
                    {user.name}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown Menu */}
            {isProfileMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsProfileMenuOpen(false)}
                />
                <div className="absolute bottom-full left-4 mb-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className="px-4 py-2 border-b border-slate-100 mb-1">
                    <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.role}</p>
                  </div>
                  <Link onClick={() => setIsProfileMenuOpen(false)} href="#" className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors">
                    <User size={16} className="mr-2 text-slate-400" />
                    My Profile
                  </Link>
                  <Link onClick={() => setIsProfileMenuOpen(false)} href="#" className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors">
                    <Settings size={16} className="mr-2 text-slate-400" />
                    Settings
                  </Link>
                  <Link onClick={() => setIsProfileMenuOpen(false)} href="#" className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors">
                    <HelpCircle size={16} className="mr-2 text-slate-400" />
                    Help & Support
                  </Link>
                  <div className="h-px bg-slate-100 my-1"></div>
                  <div className="px-2" onClick={() => setIsProfileMenuOpen(false)}>
                    <LogoutButton className="w-full flex items-center px-2 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 rounded-md transition-colors" />
                  </div>
                </div>
              </>
            )}
          </div>

      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto w-full min-w-0">
        <header className="h-16 border-b bg-white flex items-center px-4 sm:px-8 sticky top-0 z-10 shadow-sm shrink-0">
          <div className="flex items-center w-full">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-1 mr-3 rounded-xl text-slate-600 hover:bg-slate-100 md:hidden shrink-0 border border-slate-200 shadow-2xs"
              aria-label="Open mobile menu"
            >
              <Menu size={20} />
            </button>
            <div className="flex-1 min-w-0">
              {header}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full bg-slate-50 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
