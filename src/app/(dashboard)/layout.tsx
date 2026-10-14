import { getSimulationUser } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";


import { DashboardLayoutClient } from "@/components/dashboard/DashboardLayoutClient";

const ROLE_NAMES: Record<string, string> = {
  DEPARTMENT_ADMIN: "Department Admin",
  CHALLENGE_OWNER: "Challenge Owner (CO)",
  PILOT_MANAGER: "Pilot Manager (PM)",
  PROCUREMENT_OFFICER: "Procurement Officer (PO)",
  STARTUP: "Startup Admin"
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = (await getSimulationUser()) as any;
  if (!user) redirect("/login");

  const isGov = user.roles.some((r: any) => ['CHALLENGE_OWNER', 'DEPARTMENT_ADMIN', 'PILOT_MANAGER', 'PROCUREMENT_OFFICER'].includes(r.role.name));
  const isStartup = user.roles.some((r: any) => ['STARTUP'].includes(r.role.name));
  const isDeptAdmin = user.roles.some((r: any) => r.role.name === 'DEPARTMENT_ADMIN');
  const isChallengeOwner = !isDeptAdmin && user.roles.some((r: any) => r.role.name === 'CHALLENGE_OWNER');
  const isPilotManager = !isDeptAdmin && user.roles.some((r: any) => r.role.name === 'PILOT_MANAGER');
  const isProcurementOfficer = !isDeptAdmin && user.roles.some((r: any) => r.role.name === 'PROCUREMENT_OFFICER');

  const header = (
    <div className="flex items-center justify-between w-full">
      <h1 className="text-xl font-bold text-slate-800">Welcome, {user.name.split(' ')[0]}</h1>
    </div>
  );

  return (
    <DashboardLayoutClient 
      user={{
        name: user.name,
        initial: user.name.charAt(0),
        role: (() => {
          const ROLE_PRIORITY = ['DEPARTMENT_ADMIN', 'PILOT_MANAGER', 'PROCUREMENT_OFFICER', 'CHALLENGE_OWNER', 'STARTUP'];
          const roleNames = user.roles.map((r: any) => r.role.name);
          const primary = ROLE_PRIORITY.find(rp => roleNames.includes(rp)) || roleNames[0];
          return ROLE_NAMES[primary] || primary?.replace(/_/g, ' ') || 'User';
        })()
      }}
      isGov={isGov}
      isStartup={isStartup}
      isDeptAdmin={isDeptAdmin}
      isChallengeOwner={isChallengeOwner}
      isPilotManager={isPilotManager}
      isProcurementOfficer={isProcurementOfficer}
      header={header}
    >
      {children}
    </DashboardLayoutClient>
  );
}

