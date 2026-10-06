import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import EvaluationForm from "./EvaluationForm";
import { declareConflict } from "@/app/actions/evaluation";

export default async function EvaluationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const assignment = await prisma.evaluationAssignment.findUnique({
    where: { id: resolvedParams.id },
    include: {
      application: {
        include: { challenge: { include: { evaluationCriteria: true } }, startup: true }
      },
      scores: true,
    }
  });

  if (!assignment) notFound();
  if (assignment.evaluatorId !== user.id) notFound();

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      <Link href="/evaluations" className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 transition-colors">
        &larr; Back to Evaluations
      </Link>

      <div className="bg-[#F6F5F2] border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10334A] mb-8">Evaluate Application</h1>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10 bg-slate-50 border border-slate-200 p-6 rounded-2xl shadow-sm text-sm">
          <div><strong className="block text-slate-500 mb-1">Challenge</strong><span className="font-bold text-[#10334A] text-base">{assignment.application.challenge.title}</span></div>
          <div><strong className="block text-slate-500 mb-1">Startup</strong><span className="font-bold text-[#10334A] text-base">{assignment.application.startup.name}</span></div>
          <div className="sm:col-span-2">
            <strong className="block text-slate-500 mb-2">Proposed Approach</strong>
            <p className="text-[#10334A] leading-relaxed bg-white p-4 rounded-xl border border-slate-100">{assignment.application.proposedApproach}</p>
          </div>
        </div>

        {assignment.conflictDeclared ? (
          <div className="bg-red-50 text-red-800 p-6 rounded-2xl border border-red-200 shadow-sm">
            <h3 className="font-bold text-lg mb-2">Conflict of Interest Declared</h3>
            <p className="text-sm text-red-700/80 leading-relaxed">{assignment.conflictNotes}</p>
          </div>
        ) : assignment.submitted ? (
          <div className="space-y-8">
            <div className="bg-emerald-50 text-emerald-800 p-6 rounded-2xl border border-emerald-200 shadow-sm font-medium">
              Evaluation Submitted Successfully on {assignment.submittedAt?.toLocaleDateString()}
            </div>
            <div className="space-y-5">
              <h3 className="text-2xl font-extrabold text-[#10334A] border-b border-slate-200 pb-3">Scores</h3>
              {assignment.application.challenge.evaluationCriteria.map(crit => {
                const s = assignment.scores.find(x => x.criterionId === crit.id);
                return (
                  <div key={crit.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-bold text-[#10334A]">{crit.name} <span className="text-slate-400 font-medium text-sm ml-2">(Weight: {crit.weight}%)</span></span>
                      <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg font-bold text-sm">Score: {s?.score || 0}/100</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl">{s?.notes}</p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            <form action={async (formData) => {
              "use server";
              const notes = formData.get("notes") as string;
              await declareConflict(assignment.id, notes);
            }} className="p-6 border border-red-200 bg-red-50/50 rounded-2xl space-y-4 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500 rounded-l-2xl"></div>
              <div>
                <h3 className="font-extrabold text-red-900 text-lg mb-1">Declare Conflict of Interest</h3>
                <p className="text-sm text-red-700 font-medium">If you have any conflict of interest regarding this startup, declare it here to recuse yourself.</p>
              </div>
              <input 
                type="text" 
                name="notes" 
                required 
                placeholder="Reason for conflict..." 
                className="w-full px-4 py-2.5 rounded-xl border border-red-200 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm bg-white" 
              />
              <button 
                type="submit" 
                className="bg-red-600 text-white px-5 py-2.5 rounded-xl text-sm hover:bg-red-700 font-bold transition-colors shadow-sm cursor-pointer"
              >
                Declare Conflict
              </button>
            </form>

            <EvaluationForm 
              assignmentId={assignment.id} 
              criteria={assignment.application.challenge.evaluationCriteria} 
              application={assignment.application}
            />
          </div>
        )}
      </div>
    </div>
  );
}
