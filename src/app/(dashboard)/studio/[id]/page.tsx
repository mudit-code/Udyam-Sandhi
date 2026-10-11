import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChallengeDetailView } from "@/components/ChallengeDetailView";
import { ChallengeWizard } from "@/components/ChallengeWizard";
import { ReviewActions } from "@/components/ReviewActions";

export default async function ChallengeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  const isDeptAdmin = user.roles.some((r: any) => ['DEPARTMENT_ADMIN', 'ADMIN'].includes(r.role?.name));
  const isOwner = user.roles.some((r: any) => r.role?.name === 'CHALLENGE_OWNER');

  const { id } = await params;

  const challenge = await prisma.challenge.findUnique({
    where: { id },
    include: {
      evaluationCriteria: true,
      milestoneTemplates: true,
      guardrails: true,
      owner: true,
      department: true
    }
  });

  if (!challenge) {
    redirect(isDeptAdmin ? "/roles/co" : "/studio");
  }

  const isRevision = challenge.status === 'RECEIVED_FOR_REVISION' || challenge.status.includes('REVISION') || (challenge.status === 'DRAFT' && challenge.returnRemarks);

  // If status is DRAFT or RECEIVED_FOR_REVISION, only Challenge Owner (and NOT Department Admin) can edit with the wizard
  // For Department Admin, show the read-only Challenge Details view
  if ((challenge.status === 'DRAFT' || isRevision) && isOwner && !isDeptAdmin) {
    return (
      <div className="h-[calc(100vh-4rem)] p-2 sm:p-4 flex flex-col max-w-6xl mx-auto">
        <ChallengeWizard
          userId={user.id}
          departmentId={challenge.departmentId}
          departmentName={challenge.department?.name}
          initialData={challenge}
        />
      </div>
    );
  }

  const badgeStyle = isRevision 
    ? 'bg-amber-50 text-amber-700 border-amber-200' 
    : challenge.status === 'PUBLISHED' 
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
    : challenge.status === 'UNDER_REVIEW' 
    ? 'bg-blue-50 text-blue-700 border-blue-200' 
    : 'bg-slate-50 text-slate-700 border-slate-200';
  const badgeLabel = isRevision ? 'RECEIVED FOR REVISION' : challenge.status.replace(/_/g, ' ');

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-4 flex items-center gap-3">
        <Link 
          href={isDeptAdmin ? "/studio" : "/tasks"}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#10334A] transition-colors"
        >
          &larr; Back to {isDeptAdmin ? "Challenge Approvals" : "Tasks"}
        </Link>
        {isDeptAdmin && (
          <>
            <span className="text-slate-300">&bull;</span>
            <Link 
              href="/roles/co"
              className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-[#10334A] transition-colors"
            >
              Assigned Tasks (/roles/co)
            </Link>
          </>
        )}
      </div>

      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Challenge Details</h1>
          <p className="text-slate-500 mt-2 font-medium">
            Detailed view of the innovation challenge.
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold border shadow-xs ${badgeStyle}`}>
          {badgeLabel}
        </span>
      </div>

      {isRevision && challenge.returnRemarks && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900">
          <h4 className="font-bold text-sm mb-1 text-amber-800">Revision Guidance / Return Remarks:</h4>
          <p className="text-sm font-medium leading-relaxed">&ldquo;{challenge.returnRemarks}&rdquo;</p>
        </div>
      )}

      <ChallengeDetailView challenge={challenge} user={user} />

      {challenge.exemptionSuggested && isDeptAdmin && challenge.status === 'UNDER_REVIEW' && (
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm mt-6">
          <h4 className="font-semibold text-blue-900">Rule 1: Exemption Action Required</h4>
          <p className="text-blue-800 mt-1">
            The Challenge Owner targeted recognized startups. GFR Rule 173(i) exemption (relaxing turnover/experience) is suggested. By publishing, you confirm this exemption.
          </p>
        </div>
      )}

      {challenge.status === 'UNDER_REVIEW' && isDeptAdmin && (
        <ReviewActions challengeId={challenge.id} />
      )}
    </div>
  );
}
