import { User, Palette, Globe, Shield, Bell, ChevronRight, LogOut } from "lucide-react";
import { getSimulationUser } from "@/lib/auth";
import { PlatformDataCleanseCard } from "@/components/settings/PlatformDataCleanseCard";
import { LogoutButton } from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getSimulationUser();
  const isDeptAdmin = user?.roles?.some((r: any) => 
    ["DEPARTMENT_ADMIN", "ADMIN"].includes(r.role?.name)
  ) ?? false;

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10334A] tracking-tight mb-2">Account Settings</h1>
        <p className="text-slate-500 text-sm sm:text-base font-medium">Manage your account preferences and settings.</p>
      </div>

      <div className="flex flex-col gap-3">
        <SettingCard 
          icon={<User className="text-blue-600" size={20} />} 
          title="Edit Profile" 
          description="Manage your contact details and address" 
          iconBg="bg-blue-50"
        />
        <SettingCard 
          icon={<Palette className="text-indigo-600" size={20} />} 
          title="Appearance" 
          description="Customize the look and feel of your portal" 
          iconBg="bg-indigo-50"
        />
        <SettingCard 
          icon={<Globe className="text-sky-600" size={20} />} 
          title="Language Settings" 
          description="Change the display language of the portal" 
          iconBg="bg-sky-50"
        />
        <SettingCard 
          icon={<Shield className="text-slate-700" size={20} />} 
          title="Security & Password" 
          description="Update your password and secure your account" 
          iconBg="bg-slate-100"
        />
        <SettingCard 
          icon={<Bell className="text-teal-600" size={20} />} 
          title="Notifications" 
          description="Manage alerts and email preferences" 
          iconBg="bg-teal-50"
        />
      </div>

      {/* Account Session / Log Out Card aligned with other setting cards */}
      <div className="pt-4 border-t border-slate-200/80 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#10334A] tracking-tight">
            Account Session
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Manage your active authentication session and security.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs hover:shadow-xs transition-all">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-red-50 text-red-600 border border-red-100 shrink-0">
              <LogOut size={22} />
            </div>
            <div>
              <h3 className="font-bold text-[#10334A] text-sm sm:text-base">
                Sign Out of Account
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Safely terminate your current session on this device
              </p>
            </div>
          </div>
          <LogoutButton 
            buttonText="Sign Out"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-xs hover:shadow transition-all shrink-0 cursor-pointer" 
          />
        </div>
      </div>

      {/* Department Admin: Platform Governance & Data Reset */}
      {isDeptAdmin && (
        <div className="pt-4 border-t border-slate-200/80 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#10334A] tracking-tight">
              Platform Governance & Data Control
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Administrative tools for clearing demo data and maintaining a clean system.
            </p>
          </div>

          <PlatformDataCleanseCard />
        </div>
      )}
    </div>
  );
}

function SettingCard({ icon, title, description, iconBg }: { icon: React.ReactNode, title: string, description: string, iconBg: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex items-center justify-between shadow-xs hover:shadow-sm hover:border-slate-300 transition-all cursor-pointer group">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
        <div>
          <h3 className="font-bold text-[#10334A] text-sm sm:text-base group-hover:text-blue-600 transition-colors">{title}</h3>
          <p className="text-xs sm:text-sm text-slate-500">{description}</p>
        </div>
      </div>
      <div className="text-slate-400 group-hover:text-slate-600 transition-colors">
        <ChevronRight size={20} />
      </div>
    </div>
  );
}
