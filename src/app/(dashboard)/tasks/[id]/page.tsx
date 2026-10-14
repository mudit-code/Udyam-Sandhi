import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";

export default async function TaskActionPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  const { id } = await params;
  
  const task = await prisma.task.findUnique({
    where: { id }
  });

  if (!task) redirect("/tasks");

  const challenge = await prisma.challenge.findFirst({
    where: { title: task.topic }
  });

  const rawStatus = (challenge ? challenge.status : task.status).toUpperCase();

  // DRAFT / JUST ASSIGNED -> /studio/[id] or /studio/new
  if (rawStatus === 'DRAFT' || rawStatus === 'JUST ASSIGNED') {
    if (challenge) redirect(`/studio/${challenge.id}`);
    redirect(`/studio/new?task=${task.id}&title=${encodeURIComponent(task.topic)}`);
  }

  // NEEDS REVISION / RECEIVED_FOR_REVISION -> /studio/[id] or /studio/new
  if (rawStatus.includes('REVISION') || (challenge && challenge.returnRemarks)) {
    if (challenge) redirect(`/studio/${challenge.id}`);
    redirect(`/studio/new?task=${task.id}&title=${encodeURIComponent(task.topic)}`);
  }

  // PUBLISHED -> open applications (Stage 1) or evaluations (Stage 2)
  if (rawStatus === 'PUBLISHED') {
    let hasStageOneCompleted = false;
    if (challenge) {
      const isForwarded = await prisma.auditEvent.findFirst({
        where: {
          objectType: "Challenge",
          objectId: challenge.id,
          action: { in: ["FORWARDED_TO_STAGE2", "FORWARDED_TO_STAGE2_EVALUATIONS"] },
        },
      });

      const stage2Apps = await prisma.application.count({
        where: {
          challengeId: challenge.id,
          status: { in: ["STAGE2_SUBMITTED", "EVALUATION_COMPLETED", "SHORTLISTED_FOR_PILOT"] },
        },
      });

      hasStageOneCompleted = Boolean(isForwarded) || stage2Apps > 0;
    }

    if (hasStageOneCompleted) {
      redirect(challenge ? `/evaluations?challengeId=${challenge.id}` : `/evaluations`);
    } else {
      redirect(challenge ? `/applications?challengeId=${challenge.id}` : `/applications`);
    }
  }

  // UNDER_REVIEW / SENT FOR APPROVAL -> clean tab with status & View in Detail button
  return (
    <div className="max-w-4xl mx-auto p-8 animate-in fade-in duration-300">

      <div className="bg-white border border-slate-200 rounded-2xl p-12 shadow-sm text-center flex flex-col items-center">
        <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mb-6">
          <Clock size={40} />
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 mb-3">
          <Clock size={12} />
          Sent for Approval
        </div>
        <h1 className="text-3xl font-extrabold text-[#10334A] mb-3">Under Administrative Review</h1>
        <p className="text-slate-500 font-medium mb-10 max-w-lg">
          Your challenge definition has been submitted and is currently being reviewed by the Department Admin. You will be notified once it is approved or if revisions are required.
        </p>
        <Link 
          href={`/studio/${challenge?.id}`} 
          className="px-6 py-3 bg-white border border-slate-200 hover:border-amber-300 hover:text-amber-700 text-slate-700 font-bold rounded-xl shadow-sm transition-all flex items-center gap-2"
        >
          View in Detail <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
