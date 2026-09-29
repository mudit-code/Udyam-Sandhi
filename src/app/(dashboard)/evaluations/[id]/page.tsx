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
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-6 sm:space-y-8">
      <Link href="/evaluations" className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1">
        &larr; Back to Evaluations
      </Link>

      <div className="bg-card border rounded-xl p-4 sm:p-6 shadow-sm">
        <h1 className="text-xl sm:text-2xl font-bold mb-4">Evaluate Application</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm mb-6 bg-muted/30 p-4 rounded-lg">
          <div><strong className="block text-muted-foreground">Challenge</strong> {assignment.application.challenge.title}</div>
          <div><strong className="block text-muted-foreground">Startup</strong> {assignment.application.startup.name}</div>
          <div className="sm:col-span-2">
            <strong className="block text-muted-foreground">Proposed Approach</strong>
            {assignment.application.proposedApproach}
          </div>
        </div>

        {assignment.conflictDeclared ? (
          <div className="bg-red-50 text-red-800 p-4 rounded border border-red-200">
            <h3 className="font-bold">Conflict of Interest Declared</h3>
            <p className="mt-1">{assignment.conflictNotes}</p>
          </div>
        ) : assignment.submitted ? (
          <div className="space-y-6">
            <div className="bg-green-50 text-green-800 p-4 rounded border border-green-200">
              Evaluation Submitted Successfully on {assignment.submittedAt?.toLocaleDateString()}
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-lg border-b pb-2">Scores</h3>
              {assignment.application.challenge.evaluationCriteria.map(crit => {
                const s = assignment.scores.find(x => x.criterionId === crit.id);
                return (
                  <div key={crit.id} className="bg-muted/30 p-4 rounded">
                    <div className="flex justify-between font-semibold mb-2">
                      <span>{crit.name} (Weight: {crit.weight}%)</span>
                      <span>Score: {s?.score || 0}/100</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{s?.notes}</p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <form action={async (formData) => {
              "use server";
              const notes = formData.get("notes") as string;
              await declareConflict(assignment.id, notes);
            }} className="p-4 border border-red-200 bg-red-50 rounded-lg space-y-3">
              <h3 className="font-bold text-red-800">Declare Conflict of Interest</h3>
              <p className="text-sm text-red-700">If you have any conflict of interest regarding this startup, declare it here to recuse yourself.</p>
              <input type="text" name="notes" required placeholder="Reason for conflict..." className="w-full border rounded p-2 text-sm" />
              <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 font-medium">
                Declare Conflict
              </button>
            </form>

            <EvaluationForm 
              assignmentId={assignment.id} 
              criteria={assignment.application.challenge.evaluationCriteria} 
            />
          </div>
        )}
      </div>
    </div>
  );
}
