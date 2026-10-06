import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ChallengeWizard } from "@/components/ChallengeWizard";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function NewChallengePage() {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'CHALLENGE_OWNER')) {
    redirect("/studio");
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8 animate-in fade-in duration-300">
      <Link href="/dashboard" className="inline-flex items-center text-slate-500 hover:text-[#10334A] font-bold text-sm transition-colors mb-6">
        <ArrowLeft size={16} className="mr-2" />
        Back to Dashboard
      </Link>
      
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#10334A]">Challenge Studio</h1>
        <p className="text-slate-500 font-medium mt-2">
          Convert an operational problem into a structured innovation challenge.
        </p>
      </div>
      
      <ChallengeWizard userId={user.id} departmentId={user.departmentId!} />
    </div>
  );
}
