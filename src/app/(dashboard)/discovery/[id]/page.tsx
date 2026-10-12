import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { startApplication, reapplyToChallenge } from "@/app/actions/application";
import { FileEdit, ArrowRight, Eye, Clock } from "lucide-react";
import { ChallengeDetailView } from "@/components/ChallengeDetailView";
import { sanitizeChallengeForViewer } from "@/lib/challengeValidation";

export default async function ChallengeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const rawChallenge = await prisma.challenge.findUnique({
    where: { id: resolvedParams.id, status: 'PUBLISHED' },
    include: {
      department: true,
      evaluationCriteria: true,
      milestoneTemplates: { orderBy: { sequence: 'asc' } },
      guardrails: true,
    }
  });

  if (!rawChallenge) notFound();

  // Strip A-visibility fields for non-approvers / startups
  const challenge = sanitizeChallengeForViewer(rawChallenge, user);

  // Check if startup has already applied
  let existingApplication: any = null;
  if (user.startupId) {
    existingApplication = await prisma.application.findUnique({
      where: {
        challengeId_startupId: {
          challengeId: challenge.id,
          startupId: user.startupId,
        }
      }
    });
  }

  const isStartup = user.roles.some(r => r.role.name === 'STARTUP');

  const isDraft = existingApplication?.status === 'DRAFT';
  const isRevision = existingApplication?.status === 'NEEDS_REVISION' || existingApplication?.status === 'INELIGIBLE';
  const isApplied = !!existingApplication && !isDraft && !isRevision;
  const isNotApplied = !existingApplication;

  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
  const isWindowClosed = challenge.applicationsCloseAt
    ? new Date(challenge.applicationsCloseAt) < new Date()
    : false;

  let currentStatusText = "NOT APPLIED";
  if (isDraft) currentStatusText = "DRAFT";
  else if (isRevision) currentStatusText = "RECEIVED FOR REVISION";
  else if (isApplied) currentStatusText = "APPLIED";
  else if (isWindowClosed && !isDemo) currentStatusText = "APPLICATIONS CLOSED";

  return (
    <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-in fade-in duration-200">
      <div className="bg-white border rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">{challenge.department.name}</div>
        <h1 className="text-3xl font-extrabold text-[#10334A] mb-4">{challenge.title}</h1>
        <div className="flex flex-wrap gap-2 mb-8">
          <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-700">Domain: {challenge.domain}</span>
          <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-700">Ceiling: ₹{challenge.budgetCeiling?.toLocaleString('en-IN') || 'TBD'}</span>
        </div>

        {isStartup && (
          <div className="mb-8 p-6 bg-blue-50 border border-blue-200 rounded-2xl shadow-xs">
            <h3 className="font-bold text-[#10334A] text-lg mb-2">Apply to this Challenge</h3>
            <p className="text-blue-900 font-semibold mb-4 text-sm">
              Current Status: <span className="font-extrabold text-[#10334A]">{currentStatusText}</span>
            </p>

            <div className="flex items-center gap-3">
              {/* Draft or Received for Revision -> "Edit" button */}
              {existingApplication && (isDraft || isRevision) && (
                isRevision ? (
                  <form action={async () => {
                    "use server";
                    if (!existingApplication) return;
                    await reapplyToChallenge(existingApplication.id);
                    redirect(`/applications/${existingApplication.id}/edit`);
                  }}>
                    <button 
                      type="submit" 
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-sm inline-flex items-center gap-2 cursor-pointer text-sm"
                    >
                      <FileEdit size={16} />
                      Edit
                    </button>
                  </form>
                ) : (
                  <Link 
                    href={`/applications/${existingApplication.id}/edit`}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-sm inline-flex items-center gap-2 cursor-pointer text-sm"
                  >
                    <FileEdit size={16} />
                    Edit
                  </Link>
                )
              )}

              {/* Not Applied -> "Apply" button or "Closed" alert */}
              {isNotApplied && (
                isWindowClosed && !isDemo ? (
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm border border-slate-200">
                    <Clock size={16} className="text-slate-400" />
                    <span>Applications Closed</span>
                  </div>
                ) : (
                  <form action={async () => {
                    "use server";
                    const appId = await startApplication(challenge.id);
                    redirect(`/applications/${appId}/edit`);
                  }}>
                    <button 
                      type="submit" 
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-sm inline-flex items-center gap-2 cursor-pointer text-sm"
                    >
                      <ArrowRight size={16} />
                      Apply
                    </button>
                  </form>
                )
              )}

              {/* Applied -> "View" button */}
              {existingApplication && isApplied && (
                <Link 
                  href={`/applications/${existingApplication.id}`}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-sm inline-flex items-center gap-2 cursor-pointer text-sm"
                >
                  <Eye size={16} />
                  View
                </Link>
              )}
            </div>
          </div>
        )}

        <ChallengeDetailView challenge={challenge} user={user} />
      </div>
    </div>
  );
}
