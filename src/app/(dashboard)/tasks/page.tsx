import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTasksAction } from "@/app/actions/task";
import { TasksClient } from "@/components/tasks/TasksClient";
import PilotManagerDashboard from "@/app/(dashboard)/roles/pm/page";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const user = (await getSimulationUser()) as any;
  if (!user) redirect("/");

  const isDeptAdmin = user.roles?.some((r: any) => r.role?.name === "DEPARTMENT_ADMIN");
  if (isDeptAdmin) {
    redirect("/roles");
  }

  const isPilotManager = user.roles?.some((r: any) => r.role?.name === "PILOT_MANAGER");
  const isChallengeOwner = user.roles?.some((r: any) => r.role?.name === "CHALLENGE_OWNER");
  const isProcurementOfficer = user.roles?.some((r: any) => r.role?.name === "PROCUREMENT_OFFICER");

  if (isProcurementOfficer && !isChallengeOwner && !isPilotManager) {
    redirect("/roles/po");
  }

  // Pilot Manager: render PM tasks received from admin
  if (isPilotManager && !isChallengeOwner) {
    return (
      <PilotManagerDashboard 
        title="My Tasks" 
        subtitle="Review shortlisted startups and initiate sandbox workspaces." 
        isDeptAdmin={false}
      />
    );
  }

  // Challenge Owner: problem statement formulating tasks
  const tasks = await getTasksAction();
  return <TasksClient initialTasks={tasks} />;
}

