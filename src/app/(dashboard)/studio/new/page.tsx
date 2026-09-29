import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ChallengeWizard } from "@/components/ChallengeWizard";

export default async function NewChallengePage() {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'CHALLENGE_OWNER')) {
    redirect("/studio");
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Challenge Studio</h1>
        <p className="text-muted-foreground mt-2">
          Convert an operational problem into a structured innovation challenge.
        </p>
      </div>
      
      <ChallengeWizard userId={user.id} departmentId={user.departmentId!} />
    </div>
  );
}
