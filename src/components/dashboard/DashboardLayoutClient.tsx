"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { PanelLeft, LayoutDashboard, Flag, FileText, CheckCircle, Rocket, User, Settings, HelpCircle, Menu, X, UserCog, ListTodo, ArrowLeft, ShieldCheck, BarChart2, Globe } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LogoutButton } from "@/components/LogoutButton";
import { useLoading } from "@/components/PageLoadingProvider";
import { UdyamPipelineLoader } from "@/components/UdyamPipelineLoader";

const NavLink = ({ href, icon: Icon, label, isSidebarOpen, setIsMobileMenuOpen }: any) => {
  const pathname = usePathname();
  const isActive = href === "/dashboard" 
    ? pathname === "/dashboard" 
    : pathname === href || (pathname ? pathname.startsWith(href + "/") : false);

  return (
    <div className={`group relative ${isSidebarOpen ? 'w-full' : 'w-full flex justify-center'}`}>
      <Link 
        href={href} 
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center transition-all bg-white shadow-sm hover:shadow ${
          isActive 
            ? 'text-[#F28832] border-2 border-[#F28832] font-bold' 
            : 'text-[#10334A] hover:text-[#F28832] border-2 border-transparent hover:border-slate-200/80 font-bold'
        } ${
          isSidebarOpen 
            ? 'w-full p-3 rounded-xl justify-start' 
            : 'w-11 h-11 rounded-xl justify-center'
        }`}
      >
        <Icon size={20} className="shrink-0" />
        <span className={`font-bold ml-3 text-sm ${!isSidebarOpen && 'hidden'}`}>{label}</span>
      </Link>
      {!isSidebarOpen && (
        <div className="hidden md:block absolute left-full ml-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity bg-zinc-900 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-md z-50">
          {label}
        </div>
      )}
    </div>
  );
};

export function DashboardLayoutClient({ 
  user,
  isGov,
  isStartup,
  isDeptAdmin = false,
  isChallengeOwner = false,
  isPilotManager = false,
  isProcurementOfficer = false,
  header, 
  children 
}: { 
  user: { name: string; initial: string; role: string };
  isGov: boolean;
  isStartup: boolean;
  isDeptAdmin?: boolean;
  isChallengeOwner?: boolean;
  isPilotManager?: boolean;
  isProcurementOfficer?: boolean;
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [isResizing, setIsResizing] = useState(false);
  const [profileDetails, setProfileDetails] = useState({
    name: user.name,
    email: user.name.toLowerCase().replace(' ', '.') + "@gov.in",
    phone: "+91 98765 43210"
  });

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { isDashboardTabLoading } = useLoading();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const clientX = e.clientX;
      // If limit is touched (< 190px), collapse sidebar to icons only and remove text
      if (clientX < 190) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
        const newWidth = Math.min(clientX, 550);
        setSidebarWidth(newWidth);
      }
    };
    
    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';
    } else {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [isResizing]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileMenuRef.current && 
        !profileMenuRef.current.contains(event.target as Node) &&
        !(event.target as Element).closest?.('#logout-modal')
      ) {
        setIsProfileMenuOpen(false);
      }
    }
    if (isProfileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileMenuOpen]);

  return (
    <div className="h-screen flex bg-slate-50 overflow-hidden relative">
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
          ${!isResizing ? 'transition-all duration-300 ease-in-out' : ''}
          ${isMobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full md:translate-x-0'}
          ${!isSidebarOpen && !isMobileMenuOpen ? 'md:w-20' : ''}
        `}
        style={{
          width: isSidebarOpen && !isMobileMenuOpen ? `${sidebarWidth}px` : undefined
        }}
      >
        {/* Top Header of Sidebar */}
        <div className={`h-16 md:h-20 flex items-center bg-[#F6F5F2] border-b border-slate-200 shrink-0 ${isSidebarOpen ? 'justify-between px-4 md:px-5 gap-3' : 'justify-center px-1.5 gap-1'}`}>
          <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center shrink-0">
            <Logo className={isSidebarOpen ? "w-9 h-9" : "w-8 h-8"} withText={isSidebarOpen || isMobileMenuOpen} withEnglish={false} lightText={false} />
          </Link>
          
          {/* Close button on mobile */}
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-200 md:hidden shrink-0"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>

          {/* Collapse toggle on Desktop */}
          <div className="hidden md:flex items-center relative z-50 shrink-0">
            <button 
              onClick={() => {
                if (!isSidebarOpen && sidebarWidth < 220) {
                  setSidebarWidth(256);
                }
                setIsSidebarOpen(!isSidebarOpen);
              }}
              className={`${isSidebarOpen ? 'p-2' : 'p-1'} rounded-xl text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors`}
              title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              <PanelLeft size={isSidebarOpen ? 20 : 18} />
            </button>
          </div>
        </div>

        {/* Resize Handle Zone */}
        <div className="absolute top-0 right-0 bottom-0 w-4 translate-x-1/2 z-50 group flex items-center justify-center cursor-col-resize"
          onMouseDown={(e) => {
            e.preventDefault();
            setIsResizing(true);
          }}>
          {/* Edge drag resizer for Desktop */}
          <div 
            className={`hidden md:flex items-center justify-center w-5 h-10 bg-white border border-slate-200 shadow-sm rounded text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100 ${isResizing ? 'bg-slate-100 ring-2 ring-orange-500/20 text-orange-600 !opacity-100' : ''}`}
            title="Drag to resize sidebar"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 11l-3-3 3-3M11 11l3-3-3-3M8 2v12"/>
            </svg>
          </div>
        </div>

          <div className={`flex-1 overflow-visible ${isSidebarOpen ? 'p-6' : 'py-5 px-0'} flex flex-col items-center`}>
            {isSidebarOpen && <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-2 w-full">Main Menu</div>}
            
            <nav className={`space-y-2.5 ${isSidebarOpen ? 'w-full' : 'w-full flex flex-col items-center'}`}>
              <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/dashboard" icon={LayoutDashboard} label="Dashboard" />
              
              {isGov && (
                <>
                  {/* Dept Admin: Role Governance and Challenge Approvals */}
                  {isDeptAdmin && (
                    <>
                      <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/roles" icon={UserCog} label="Manage Roles" />
                      <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/studio" icon={ShieldCheck} label="PS Approvals" />
                      <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/dashboard/activity" icon={BarChart2} label="Activity Log" />
                    </>
                  )}

                  {/* Procurement Officer: Tasks & Activity Log */}
                  {!isDeptAdmin && isProcurementOfficer && (
                    <>
                      <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/roles/po" icon={ListTodo} label="Procurement Tasks" />
                      <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/dashboard/activity" icon={BarChart2} label="Activity Log" />
                    </>
                  )}

                  {/* Challenge Owner items: only when CO and NOT a Pilot Manager and NOT a Procurement Officer */}
                  {!isDeptAdmin && !isPilotManager && !isProcurementOfficer && (
                    <>
                      <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/tasks" icon={ListTodo} label="Tasks" />
                      <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/studio" icon={Flag} label="Challenge Studio" />
                      <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/applications" icon={FileText} label="Applications" />
                      <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/evaluations" icon={CheckCircle} label="Evaluations" />
                    </>
                  )}

                  {/* Pilot Manager: Tasks from Admin */}
                  {!isDeptAdmin && isPilotManager && (
                    <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/tasks" icon={ListTodo} label="Tasks" />
                  )}
                </>
              )}

              {isStartup && (
                <>
                  <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/discovery" icon={Flag} label="Challenges" />
                  <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/applications" icon={FileText} label="My Applications" />
                </>
              )}

              {/* Pilots: Visible for Admin, Startups, PM. Hidden for pure Challenge Owner and Procurement Officer */}
              {!isProcurementOfficer && !user.role?.toLowerCase().includes("procurement") && (isDeptAdmin || isPilotManager || !isGov || !(isChallengeOwner || user.role?.toLowerCase().includes("challenge owner") || user.role?.includes("(CO)"))) && (
                <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/pilots" icon={Rocket} label="Pilots" />
              )}

              {/* Solutions: Visible for Admin, Startups, PM, PO. Hidden ONLY for pure Challenge Owner (CO without PM) */}
              {(isDeptAdmin || isPilotManager || !isGov || !(isChallengeOwner || user.role?.toLowerCase().includes("challenge owner") || user.role?.includes("(CO)"))) && (
                <NavLink isSidebarOpen={isSidebarOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} href="/solutions" icon={Globe} label="Solutions" />
              )}
            </nav>
          </div>

          <div className="relative z-50 mt-auto" ref={profileMenuRef}>
            <div 
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className={`bg-white border-t border-slate-200 shrink-0 flex items-center cursor-pointer hover:bg-slate-50 transition-colors ${isSidebarOpen ? 'p-6 justify-start' : 'py-4 justify-center'}`}
            >
              {isSidebarOpen ? (
                <div className="flex items-center space-x-3 w-full min-w-0">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center font-bold text-orange-700 shrink-0 shadow-sm border border-orange-200">
                    {user.initial}
                  </div>
                  <div className="overflow-hidden min-w-0 flex-1 group relative">
                    <div className="text-sm font-bold text-[#10334A] truncate" title={profileDetails.name}>{profileDetails.name}</div>
                    <div className="text-xs font-semibold text-slate-500 truncate" title={user.role}>{user.role}</div>
                  </div>
                </div>
              ) : (
                <div className="group relative flex items-center justify-center cursor-pointer">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center font-bold text-orange-700 shadow-sm border border-orange-200">
                    {user.initial}
                  </div>
                  <div className="absolute left-full ml-4 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity bg-zinc-900 text-white text-sm font-medium px-3 py-1.5 rounded-full whitespace-nowrap shadow-md z-50">
                    {profileDetails.name}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown Menu */}
            {isProfileMenuOpen && (
              <>
                <div className="absolute bottom-full left-4 mb-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className="px-4 py-2 border-b border-slate-100 mb-1">
                    <p className="text-sm font-bold text-slate-900 truncate">{profileDetails.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.role}</p>
                  </div>
                  <button onClick={() => { setIsProfileMenuOpen(false); setIsProfileModalOpen(true); }} className="w-full flex items-center px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer">
                    <User size={16} className="mr-2 text-slate-400" />
                    My Profile
                  </button>
                  <Link onClick={() => setIsProfileMenuOpen(false)} href="/settings" className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors">
                    <Settings size={16} className="mr-2 text-slate-400" />
                    Settings
                  </Link>
                  <Link onClick={() => setIsProfileMenuOpen(false)} href="/help" className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors">
                    <HelpCircle size={16} className="mr-2 text-slate-400" />
                    Help & Support
                  </Link>
                  <div className="h-px bg-slate-100 my-1"></div>
                  <div onClick={() => setIsProfileMenuOpen(false)}>
                    <LogoutButton className="w-full flex items-center px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer" />
                  </div>
                </div>
              </>
            )}
          </div>

      </aside>

      {isProfileModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-[#10334A]">Edit Profile</h3>
              <button 
                onClick={() => setIsProfileModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                setIsProfileModalOpen(false);
              }} 
              className="p-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Full Name</label>
                <input 
                  type="text" 
                  value={profileDetails.name}
                  onChange={(e) => setProfileDetails({...profileDetails, name: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  value={profileDetails.email}
                  onChange={(e) => setProfileDetails({...profileDetails, email: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Phone Number</label>
                <input 
                  type="text" 
                  value={profileDetails.phone}
                  onChange={(e) => setProfileDetails({...profileDetails, phone: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-orange-600 text-white font-bold hover:bg-orange-700 transition-colors shadow-sm text-sm cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col h-screen ${isDashboardTabLoading ? 'overflow-hidden' : 'overflow-y-auto'} w-full min-w-0 relative`}>
        <header className="h-16 border-b bg-white flex items-center px-4 sm:px-8 sticky top-0 z-10 shadow-sm shrink-0">
          <div className="flex items-center w-full">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-1 mr-3 rounded-xl text-slate-600 hover:bg-slate-100 md:hidden shrink-0 border border-slate-200 shadow-2xs"
              aria-label="Open mobile menu"
            >
              <Menu size={20} />
            </button>
            
            {pathname !== "/dashboard" && (
              <button
                onClick={() => router.back()}
                className="flex items-center gap-1.5 px-3 py-1.5 mr-4 text-sm font-bold text-slate-600 hover:text-orange-600 bg-white hover:bg-orange-50 border border-slate-200 hover:border-orange-200 rounded-lg transition-colors cursor-pointer shadow-sm"
              >
                <ArrowLeft size={16} />
                <span className="hidden sm:inline">Back</span>
              </button>
            )}

            <div className="flex-1 min-w-0">
              {pathname === "/dashboard" && header}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full bg-slate-50 overflow-x-hidden relative min-h-[calc(100vh-4rem)] flex flex-col">
          {isDashboardTabLoading && (
            <div 
              aria-label="Loading dashboard content"
              className="absolute inset-0 z-30 flex items-center justify-center bg-slate-50/85 backdrop-blur-xs transition-opacity duration-150"
            >
              <UdyamPipelineLoader
                fullScreen={false}
                showText={false}
                loop={true}
                duration={1.25}
                transparent={true}
              />
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
