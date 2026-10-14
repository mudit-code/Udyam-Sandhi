import { getSimulationUser } from "@/lib/auth";
import ChallengeOwnerDashboard from "./ChallengeOwnerClient";
import { getTasksAction } from "@/app/actions/task";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export { ChallengeOwnerDashboard };

export default async function ChallengeOwnerPage() {
  const user = await getSimulationUser();
  const initialRoles = user?.roles?.map((r: any) => r.role?.name || r.role) || [];
  const initialTasks = await getTasksAction();

  return <ChallengeOwnerDashboard initialRoles={initialRoles} initialTasks={initialTasks} />;
}

