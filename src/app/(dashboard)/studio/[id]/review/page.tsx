import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { publishChallengeAction } from "@/app/actions/challenge";
import { ChallengeDetailView } from "@/components/ChallengeDetailView";

export default async function ChallengeReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'DEPARTMENT_ADMIN')) {
    redirect("/studio");
  }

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

  if (!challenge || challenge.departmentId !== user.departmentId) {
    redirect("/studio");
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Review Challenge Brief</h1>
          <p className="text-muted-foreground mt-2">
            Review the drafted innovation challenge before publishing to the registry.
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800`}>
          {challenge.status}
        </span>
      </div>

      <ChallengeDetailView challenge={challenge} />
      
      {challenge.exemptionSuggested && (
        <div className="bg-blue-50 p-4 rounded-md border border-blue-100 text-sm mt-4">
          <h4 className="font-semibold text-blue-900">Rule 1: Exemption Action Required</h4>
          <p className="text-blue-800 mt-1">
            The Challenge Owner targeted recognized startups. GFR Rule 173(i) exemption (relaxing turnover/experience) is suggested. By publishing, you confirm this exemption.
          </p>
        </div>
      )}

      {challenge.status === 'UNDER_REVIEW' && (
        <form action={publishChallengeAction.bind(null, challenge.id)} className="mt-8 flex justify-end">
          <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700">
            Confirm & Publish Challenge
          </button>
        </form>
      )}
    </div>
  );
}
