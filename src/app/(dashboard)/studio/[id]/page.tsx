import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ChallengeDetailView } from "@/components/ChallengeDetailView";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function ChallengeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  const { id } = await params;

  const challenge = await prisma.challenge.findUnique({
    where: { id },
    include: {
      evaluationCriteria: true,
      milestoneTemplates: true,
      owner: true,
      department: true
    }
  });

  if (!challenge) {
    redirect("/studio");
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-6">
        <Link href="/studio" className="inline-flex items-center text-slate-500 hover:text-[#10334A] font-bold text-sm transition-colors">
          <ArrowLeft size={16} className="mr-2" />
          Back to Studio
        </Link>
      </div>

      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Challenge Details</h1>
          <p className="text-slate-500 mt-2 font-medium">
            Detailed view of the innovation challenge.
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-bold border border-slate-200 bg-white text-slate-700 shadow-sm`}>
          {challenge.status.replace(/_/g, ' ')}
        </span>
      </div>

      <ChallengeDetailView challenge={challenge} />
    </div>
  );
}
