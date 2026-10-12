import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import { 
  Flag, 
  PlusCircle, 
  CheckCircle2, 
  Clock, 
  CheckSquare, 
  FileEdit, 
  ShieldCheck, 
  RotateCcw, 
  UserCog, 
  ExternalLink,
  Eye,
  AlertCircle
} from "lucide-react";

export default async function StudioDashboard({
  searchParams
}: {
  searchParams?: Promise<{ notice?: string }>;
}) {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const { notice } = (await searchParams) || {};

  const challenges = await prisma.challenge.findMany({
    where: { departmentId: user.departmentId || undefined },
    select: {
      id: true,
      title: true,
      domain: true,
      status: true,
      returnRemarks: true,
      createdAt: true,
      owner: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' }
  });

  const isDeptAdmin = user.roles.some((r: any) => ['DEPARTMENT_ADMIN', 'ADMIN'].includes(r.role?.name));
  const isOwner = !isDeptAdmin && user.roles.some((r: any) => r.role?.name === 'CHALLENGE_OWNER');
  const isApprover = isDeptAdmin;

  const getStatusConfig = (status: string, returnRemarks?: string | null) => {
    const s = (status || "").toUpperCase();
    if (s === 'RECEIVED_FOR_REVISION' || s.includes('REVISION') || (s === 'DRAFT' && returnRemarks)) {
      return { 
        label: 'RECEIVED FOR REVISION',
        color: 'bg-amber-50 text-amber-700 border-amber-200', 
        icon: <Clock size={14} className="text-amber-500" /> 
      };
    }
    if (s === 'PUBLISHED') {
      return { 
        label: 'PUBLISHED',
        color: 'bg-emerald-50 text-emerald-700 border-emerald-200', 
        icon: <CheckCircle2 size={14} className="text-emerald-500" /> 
      };
    }
    if (s === 'UNDER_REVIEW') {
      return { 
        label: 'UNDER REVIEW',
        color: 'bg-blue-50 text-blue-700 border-blue-200', 
        icon: <Clock size={14} className="text-blue-500" /> 
      };
    }
    return { 
      label: 'DRAFT',
      color: 'bg-slate-50 text-slate-700 border-slate-200', 
      icon: <FileEdit size={14} className="text-slate-500" /> 
    };
  };

  // =========================================================================
  // VIEW FOR DEPARTMENT ADMIN (Approver / Statutory Oversight)
  // =========================================================================
  if (isDeptAdmin) {
    const underReviewCount = challenges.filter(c => c.status === 'UNDER_REVIEW').length;
    const revisionCount = challenges.filter(c => 
      c.status === 'RECEIVED_FOR_REVISION' || c.status.includes('REVISION') || (c.status === 'DRAFT' && c.returnRemarks)
    ).length;
    const publishedCount = challenges.filter(c => c.status === 'PUBLISHED').length;

    return (
      <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in">
        
        {/* Dynamic Action Confirmation Notices */}
        {notice === 'returned' && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <RotateCcw size={20} />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-amber-900 text-base">Challenge Successfully Returned for Revision</h4>
              <p className="text-sm text-amber-800 mt-1 leading-relaxed">
                Your written guidance has been recorded and the Challenge Owner has been notified. The author is currently updating the problem statement. Once revised and resubmitted, it will automatically reappear in your pending approval queue.
              </p>
            </div>
          </div>
        )}

        {notice === 'published' && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex items-start gap-4 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <CheckCircle2 size={20} />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-emerald-900 text-base">Challenge Approved & Published to Registry</h4>
              <p className="text-sm text-emerald-800 mt-1 leading-relaxed">
                Statutory GFR compliance and exemption confirmations have been recorded. The challenge is now live in the registry for startup discovery and Stage A applications.
              </p>
            </div>
          </div>
        )}

        {/* Department Admin Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-xs gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-[#10334A]/10 rounded-xl flex items-center justify-center text-[#10334A] shrink-0">
              <ShieldCheck size={26} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#10334A]">
                Challenge Approvals & Oversight
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Statutory review queue and administrative governance for problem statements across your department.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <Link 
              href="/roles/co" 
              className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 text-[#10334A] px-4 py-2.5 rounded-xl font-bold text-xs transition-colors border border-slate-200"
            >
              <UserCog size={16} />
              <span>Assigned Tasks (/roles/co)</span>
            </Link>
          </div>
        </div>

        {/* Status Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Review</div>
              <div className="text-2xl font-bold text-[#10334A] mt-1">{underReviewCount}</div>
            </div>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${underReviewCount > 0 ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'}`}>
              <CheckSquare size={18} />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">With Author (Revision)</div>
              <div className="text-2xl font-bold text-amber-700 mt-1">{revisionCount}</div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <RotateCcw size={18} />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Published to Registry</div>
              <div className="text-2xl font-bold text-emerald-700 mt-1">{publishedCount}</div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 size={18} />
            </div>
          </div>
        </div>

        {/* Challenges List */}
        <div className="grid gap-4">
          {challenges.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 flex flex-col items-center justify-center text-slate-400 text-center">
              <ShieldCheck size={48} className="mb-4 opacity-40 text-slate-400" />
              <p className="text-lg font-bold text-slate-700">No department challenges found</p>
              <p className="text-sm text-slate-500 mt-1">There are currently no problem statements submitted for review in your department.</p>
              <Link 
                href="/roles/co" 
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700"
              >
                Go to Role Tasks to assign problem formulations &rarr;
              </Link>
            </div>
          ) : (
            challenges.map((challenge) => {
              const s = (challenge.status || "").toUpperCase();
              const isUnderReview = s === 'UNDER_REVIEW';
              const isRevision = s === 'RECEIVED_FOR_REVISION' || s.includes('REVISION') || (s === 'DRAFT' && challenge.returnRemarks);
              const isPublished = s === 'PUBLISHED';
              const statusConfig = getStatusConfig(challenge.status, challenge.returnRemarks);

              return (
                <div 
                  key={challenge.id} 
                  className={`bg-white border rounded-2xl p-6 shadow-xs transition-all ${
                    isUnderReview 
                      ? 'border-orange-300 bg-orange-50/20' 
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        {challenge.domain && (
                          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                            {challenge.domain}
                          </span>
                        )}
                        <span className={`inline-flex items-center space-x-1.5 px-3 py-0.5 rounded-full text-xs font-bold border ${statusConfig.color}`}>
                          {statusConfig.icon}
                          <span>{statusConfig.label}</span>
                        </span>
                      </div>

                      <h2 className="text-xl font-bold text-[#10334A]">
                        {challenge.title}
                      </h2>

                      <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                        <span>Created on {new Date(challenge.createdAt).toLocaleDateString()}</span>
                        {challenge.owner?.name && (
                          <>
                            <span className="text-slate-300">&bull;</span>
                            <span>Assigned Author: <strong className="text-slate-700">{challenge.owner.name}</strong></span>
                          </>
                        )}
                      </div>

                      {/* Revision Feedback Display */}
                      {isRevision && challenge.returnRemarks && (
                        <div className="mt-3 p-3.5 bg-amber-50/90 border border-amber-200/90 rounded-xl text-xs text-amber-900">
                          <div className="font-bold text-amber-800 flex items-center gap-1.5 mb-1">
                            <RotateCcw size={13} />
                            <span>Your Revision Guidance Dispatched to Challenge Owner:</span>
                          </div>
                          <p className="italic text-amber-950 font-medium leading-relaxed">&ldquo;{challenge.returnRemarks}&rdquo;</p>
                          <p className="mt-2 text-[11px] font-semibold text-amber-700">
                            Status: Awaiting revision updates from the author. Once submitted, it will move to &ldquo;Under Review&rdquo;.
                          </p>
                        </div>
                      )}

                      {/* Published details */}
                      {isPublished && (
                        <div className="mt-2 text-xs text-emerald-800 flex items-center gap-2">
                          <CheckCircle2 size={13} className="text-emerald-600" />
                          <span>GFR Rule 173(i) statutory compliance attested &bull; Live for startup Stage A applications</span>
                        </div>
                      )}
                    </div>

                    {/* Department Admin Action Buttons */}
                    <div className="flex items-center gap-2.5 shrink-0 pt-2 md:pt-0">
                      {isUnderReview ? (
                        <Link 
                          href={`/studio/${challenge.id}/review`} 
                          className="flex items-center space-x-1.5 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-xs"
                        >
                          <CheckSquare size={14} />
                          <span>Review & Decide</span>
                        </Link>
                      ) : isRevision ? (
                        <Link 
                          href={`/studio/${challenge.id}`} 
                          className="flex items-center space-x-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold transition-colors border border-slate-200"
                        >
                          <Eye size={14} />
                          <span>View Submitted Brief</span>
                        </Link>
                      ) : isPublished ? (
                        <div className="flex items-center gap-2">
                          <Link 
                            href={`/studio/${challenge.id}`} 
                            className="flex items-center space-x-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors border border-slate-200"
                          >
                            <Eye size={14} />
                            <span>View Brief</span>
                          </Link>
                          <Link 
                            href="/discovery" 
                            className="flex items-center space-x-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors border border-emerald-200"
                          >
                            <ExternalLink size={14} />
                            <span>Registry</span>
                          </Link>
                        </div>
                      ) : (
                        <Link 
                          href={`/studio/${challenge.id}`} 
                          className="flex items-center space-x-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold transition-colors border border-slate-200"
                        >
                          <Eye size={14} />
                          <span>Preview Draft</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW FOR CHALLENGE OWNER (Authoring Studio)
  // =========================================================================
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="mb-4 md:mb-0">
          <h1 className="text-3xl font-bold text-slate-900 flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <Flag size={24} />
            </div>
            <span>Challenge Studio</span>
          </h1>
          <p className="text-slate-500 mt-2 ml-15">Draft, review, and publish government problem statements.</p>
        </div>
        {isOwner && (
          <Link href="/studio/new" className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm transition-colors">
            <PlusCircle size={18} />
            <span>Draft New Challenge</span>
          </Link>
        )}
      </div>

      <div className="grid gap-4">
        {challenges.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 flex flex-col items-center justify-center text-slate-400">
            <Flag size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium text-slate-600">No challenges found</p>
            <p className="text-sm">There are currently no challenges in your department's studio.</p>
          </div>
        ) : (
          challenges.map((challenge) => {
            const statusConfig = getStatusConfig(challenge.status, challenge.returnRemarks);
            return (
              <div key={challenge.id} className="relative group bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all">
                <Link href={`/studio/${challenge.id}`} className="absolute inset-0 z-0 rounded-2xl"></Link>
                
                <div className="flex items-start justify-between gap-4 relative z-10 pointer-events-none">
                  <div className="min-w-0 flex-1">
                    {challenge.domain && (
                      <div className="mb-2">
                        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/60">
                          {challenge.domain}
                        </span>
                      </div>
                    )}
                    <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                      {challenge.title}
                    </h2>
                    <div className="text-sm text-slate-500 mt-1">
                      Created on {new Date(challenge.createdAt).toLocaleDateString()}
                    </div>
                    {challenge.returnRemarks && (
                      <div className="mt-3 text-xs text-amber-800 bg-amber-50/90 border border-amber-200/80 px-3 py-1.5 rounded-lg inline-block">
                        <span className="font-bold">Approver feedback: </span>
                        &ldquo;{challenge.returnRemarks}&rdquo;
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2.5 pointer-events-auto shrink-0">
                    <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusConfig.color}`}>
                      {statusConfig.icon}
                      <span>{statusConfig.label}</span>
                    </span>

                    {isApprover && challenge.status === 'UNDER_REVIEW' && (
                      <Link href={`/studio/${challenge.id}/review`} className="flex items-center space-x-2 bg-amber-100 hover:bg-amber-200 text-amber-800 px-4 py-1.5 rounded-xl text-xs font-bold transition-colors border border-amber-200">
                        <CheckSquare size={14} />
                        <span>Review & Approve</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
