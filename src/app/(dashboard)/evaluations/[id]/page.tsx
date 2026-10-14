import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import EvaluationForm from "./EvaluationForm";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, AlertTriangle, FileCheck } from "lucide-react";
import { PilotShortlistCard } from "@/components/PilotShortlistCard";

export default async function EvaluationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  // PART 1 GUARD: Server-side rejection of DEPARTMENT_ADMIN
  const isDeptAdmin = user.roles.some((r: any) => r.role.name === "DEPARTMENT_ADMIN");
  if (isDeptAdmin) {
    notFound();
  }

  const assignment = await prisma.evaluationAssignment.findUnique({
    where: { id },
    include: {
      application: {
        include: {
          challenge: {
            include: {
              evaluationCriteria: true,
              department: true,
            },
          },
          startup: true,
          pilots: true,
        },
      },
      scores: true,
    },
  });

  if (!assignment) notFound();

  // Allowed strictly for the Challenge Owner of this challenge
  if (assignment.evaluatorId !== user.id || assignment.application.challenge.ownerUserId !== user.id) {
    notFound();
  }

  // Guard: proposals must have submitted Stage 2 before they can be scored
  if (["LONGLISTED", "APPLICATION_SUBMITTED", "ELIGIBLE", "NEEDS_CORRECTION", "INELIGIBLE"].includes(assignment.application.status)) {
    redirect("/evaluations");
  }

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      
      {/* Top Back Link */}
      <div>
        <Link
          href="/evaluations"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-700 transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Evaluation Desk</span>
        </Link>
      </div>

      <div className="bg-[#F6F5F2] border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-[#10334A] px-2 py-0.5 rounded border border-slate-200">
              QCBS Scorecard
            </span>
            <h1 className="text-2xl font-black text-[#10334A] mt-1">
              Evaluate Longlisted Proposal
            </h1>
          </div>
          {assignment.application.isDemo && (
            <span className="text-[10px] uppercase font-black bg-orange-100 text-orange-900 border border-orange-200 px-2 py-0.5 rounded font-mono">
              DEMO
            </span>
          )}
        </div>

        {/* Interim Notice */}
        <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl text-xs text-[#10334A] leading-relaxed font-medium">
          Scoring Stage 1 submission content for longlisted applicant &ldquo;{assignment.application.startup.name}&rdquo; prior to Stage 2 bid opening.
        </div>

        {/* Already Submitted View */}
        {assignment.submitted ? (
          <div className="space-y-6">
            <div className="bg-emerald-50 text-emerald-800 p-5 rounded-2xl border border-emerald-200 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span>Evaluation Submitted Successfully on {assignment.submittedAt?.toLocaleDateString()}</span>
            </div>

            {/* Shortlist Decision Card */}
            <PilotShortlistCard
              applicationId={assignment.application.id}
              status={assignment.application.status}
              pilotId={assignment.application.pilots?.[0]?.id}
              isPilotManager={user.roles.some((r: any) => (r.role?.name || (r as any).name) === "PILOT_MANAGER")}
            />

            <div className="space-y-4">
              <h3 className="text-lg font-black text-[#10334A] border-b border-slate-200 pb-2">
                Recorded Criteria Scores
              </h3>
              {assignment.application.challenge.evaluationCriteria.map((crit) => {
                const s = assignment.scores.find((x) => x.criterionId === crit.id);
                return (
                  <div key={crit.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-2xs space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-[#10334A] text-sm">
                        {crit.name} <span className="text-slate-400 font-normal text-xs ml-1">(Weight: {crit.weight}%)</span>
                      </span>
                      <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg font-bold text-xs">
                        Score: {s?.score ?? 0} / 100
                      </span>
                    </div>
                    {s?.notes && (
                      <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                        {s.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <EvaluationForm
            assignmentId={assignment.id}
            criteria={assignment.application.challenge.evaluationCriteria}
            application={assignment.application}
            challenge={assignment.application.challenge}
            initialConflictDeclared={assignment.conflictDeclared}
            initialConflictNotes={assignment.conflictNotes || ""}
          />
        )}

      </div>
    </div>
  );
}
