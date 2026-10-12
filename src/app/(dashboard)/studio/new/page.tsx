import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ChallengeWizard } from "@/components/ChallengeWizard";
export default async function NewChallengePage() {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'CHALLENGE_OWNER')) {
    redirect("/studio");
  }

  return (
    <div className="w-full h-[calc(100vh-4rem)] p-2 sm:p-4 flex flex-col max-w-6xl mx-auto">
      <ChallengeWizard userId={user.id} departmentId={user.departmentId!} />
    </div>
  );
}
