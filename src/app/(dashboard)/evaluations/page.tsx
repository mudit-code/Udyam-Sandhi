import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle, AlertTriangle, Clock, ChevronRight, FileCheck, CheckCircle2, ArrowRight } from "lucide-react";
import { FastTrackLonglistButton } from "@/components/demo/FastTrackLonglistButton";
import { CompareSelectionUI } from "./CompareSelectionUI";

export default async function EvaluationsPage({
  searchParams,
}: {
  searchParams?: Promise<{ challengeId?: string; task?: string }>;
}) {
  const user = (await getSimulationUser()) as any;
  if (!user) redirect("/login");

  // PART 1 GUARD: Server-side rejection of DEPARTMENT_ADMIN
  const isDeptAdmin = user.roles.some((r: any) => r.role.name === "DEPARTMENT_ADMIN");
  if (isDeptAdmin) {
    redirect("/dashboard");
  }

  const isChallengeOwner = user.roles.some((r: any) => r.role.name === "CHALLENGE_OWNER");
  if (!isChallengeOwner) {
    redirect("/dashboard");
  }

  const resolvedParams = searchParams ? await searchParams : {};
  let challengeId = resolvedParams?.challengeId;

  if (!challengeId && resolvedParams?.task) {
    const task = await prisma.task.findUnique({
      where: { id: resolvedParams.task },
    });
    if (task) {
      const matched = await prisma.challenge.findFirst({
        where: { title: task.topic },
      });
      if (matched) challengeId = matched.id;
    }
  }

  // Auto-ensure evaluation assignments exist for LONGLISTED applications
  // for challenges owned by this user
  const unassignedLonglisted = await prisma.application.findMany({
    where: {
      status: { in: ["LONGLISTED", "EVALUATION", "EVALUATION_COMPLETED"] },
      challenge: { ownerUserId: user.id },
      evaluations: {
        none: { evaluatorId: user.id },
      },
    },
  });

  for (const app of unassignedLonglisted) {
    await prisma.evaluationAssignment.create({
      data: {
        applicationId: app.id,
        evaluatorId: user.id,
      },
    });
  }

  // Fetch assignments strictly for this Challenge Owner's LONGLISTED applications
  const assignments = await prisma.evaluationAssignment.findMany({
    where: {
      evaluatorId: user.id,
      application: {
        challenge: { ownerUserId: user.id },
        status: { in: ["LONGLISTED", "EVALUATION", "EVALUATION_COMPLETED", "SHORTLISTED_FOR_PILOT", "NOT_SHORTLISTED"] },
      },
    },
    include: {
      application: {
        include: { challenge: true, startup: true },
      },
    },
    orderBy: { id: "desc" },
  });

  const filteredAssignments = challengeId
    ? assignments.filter((a: any) => a.application?.challengeId === challengeId)
    : assignments;

  // Check if there are applications in intake awaiting eligibility / longlist
  const pendingIntakeApps = await prisma.application.findMany({
    where: {
      challenge: { ownerUserId: user.id },
      ...(challengeId ? { challengeId } : {}),
      status: { in: ["APPLICATION_SUBMITTED", "ELIGIBLE", "NEEDS_CORRECTION"] },
    },
    include: { challenge: true },
    orderBy: { id: "desc" },
  });

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#10334A] flex items-center space-x-3">
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 border border-orange-100">
              <FileCheck size={24} />
            </div>
            <span>Evaluation Desk</span>
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1.5 ml-15">
            Score longlisted proposals across published technical, team, and security criteria.
          </p>
        </div>
      </div>

      {/* Note about Stage 1 Scoring */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-800 flex items-center gap-3">
        <CheckCircle2 size={18} className="text-orange-600 shrink-0" />
        <div>
          <strong>Stage 1 Interim Scoring:</strong> Evaluations are scored from Stage 1 proposal content until Stage 2 commercial bids and detailed pilot execution proposals are formally collected.
        </div>
      </div>

      {/* Compare widget — only shown when multiple startups on same challenge */}
      <CompareSelectionUI assignments={filteredAssignments as any} />

      {/* Assignments List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredAssignments.length === 0 ? (
          pendingIntakeApps.length > 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-xs space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center shrink-0">
                  <Clock size={24} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-[#10334A]">
                    {pendingIntakeApps.length} Application{pendingIntakeApps.length > 1 ? "s" : ""} Received (Awaiting Stage 1 Eligibility & Longlist)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                    For challenge <strong>{pendingIntakeApps[0].challenge.title}</strong>: In public GovTech procurement, submissions first arrive at the <strong>Applications Desk</strong>. Once the Challenge Owner reviews eligibility and confirms the <strong>Top-N Longlist cut-off</strong>, the advancing proposals automatically populate this <strong>Evaluation Desk</strong> for scoring.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-700">
                  <span className="font-bold">Next Action:</span> Review candidate submissions on the Applications Desk, or fast-track the longlist in demo mode.
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/applications?challengeId=${pendingIntakeApps[0].challengeId}`}
                    className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <span>Go to Applications Desk</span>
                    <ArrowRight size={14} />
                  </Link>
                  <FastTrackLonglistButton challengeId={pendingIntakeApps[0].challengeId} />
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 flex flex-col items-center justify-center text-slate-400">
              <FileCheck size={48} className="mb-4 opacity-40 text-slate-400" />
              <p className="text-base font-bold text-slate-700">No proposals currently awaiting evaluation</p>
              <p className="text-xs text-slate-400 mt-1">
                Applications appear here after the Challenge Owner confirms the Top-N longlist cut-off.
              </p>
            </div>
          )
        ) : (
          filteredAssignments.map((a: any) => (
            <div
              key={a.id}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                      a.conflictDeclared
                        ? "bg-red-50 text-red-700 border-red-200"
                        : a.submitted
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {a.conflictDeclared ? (
                      <AlertTriangle size={13} className="text-red-500" />
                    ) : a.submitted ? (
                      <CheckCircle2 size={13} className="text-emerald-500" />
                    ) : (
                      <Clock size={13} className="text-slate-500" />
                    )}
                    <span>
                      {a.conflictDeclared
                        ? "Conflict Declared"
                        : a.submitted
                        ? "Evaluation Completed"
                        : "Pending Scoring"}
                    </span>
                  </span>

                  <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200">
                    {a.application.startup.name}
                  </span>

                  {a.application.isDemo && (
                    <span className="text-[10px] uppercase font-black bg-orange-100 text-orange-900 border border-orange-200 px-2 py-0.5 rounded font-mono">
                      DEMO
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-black text-[#10334A] truncate">
                  {a.application.challenge.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {a.application.challenge.department?.name || "Department"}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Link
                  href={`/evaluations/${a.id}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#10334A] hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-all shadow-xs"
                >
                  <span>{a.submitted ? "View Scorecard" : "Evaluate Application"}</span>
                  <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
