import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTasksAction } from "@/app/actions/task";
import { TasksClient } from "@/components/tasks/TasksClient";

export default async function ChallengeOwnerTasksPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const tasks = await getTasksAction();

  return <TasksClient initialTasks={tasks} />;
}
