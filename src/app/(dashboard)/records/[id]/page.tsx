import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { submitProcurementReview } from "@/app/actions/pilot";
import { ProcurementDossierClient } from "./ProcurementDossierClient";

export default async function RecordDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const record = await prisma.verifiedPilotRecord.findUnique({
    where: { id: resolvedParams.id },
    include: {
      procurementReview: { include: { verifiedPilotRecord: true } },
      pilot: { include: { milestones: true, validationReviews: true } }
    }
  });

  if (!record) notFound();

  const isProcurementOfficer = user.roles.some(r => r.role.name === 'PROCUREMENT_OFFICER' || r.role.name === 'DEPARTMENT_ADMIN');

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-6 sm:space-y-8">
      <Link href="/records" className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1">
        &larr; Back to Records
      </Link>

      <div className="bg-card border rounded-xl p-4 sm:p-8 shadow-sm space-y-6 sm:space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Verified Pilot Record</h1>
          <div className="text-muted-foreground text-xs sm:text-sm mb-4 sm:mb-6">Generated on {record.generatedAt.toLocaleDateString()}</div>
          <div className="flex flex-wrap gap-2">
            <span className="bg-blue-100 text-blue-800 px-3 py-1 text-xs sm:text-sm rounded-full font-medium">Outcome: {record.status}</span>
            <span className={`px-3 py-1 text-xs sm:text-sm rounded-full font-medium ${record.validationVerdict === 'VALIDATED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              Validation: {record.validationVerdict}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-muted/30 p-4 sm:p-6 rounded-lg">
          <div><strong className="block text-muted-foreground mb-1">Challenge</strong> {record.challengeTitle}</div>
          <div><strong className="block text-muted-foreground mb-1">Department</strong> {record.departmentName}</div>
          <div><strong className="block text-muted-foreground mb-1">Startup</strong> {record.startupName}</div>
          <div><strong className="block text-muted-foreground mb-1">Scope</strong> {record.pilotScope}</div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg sm:text-xl font-bold border-b pb-2">Metrics & Results</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="p-4 bg-muted/20 rounded border">
              <strong className="block mb-2">Baseline Metric</strong>
              {record.baselineMetric}
            </div>
            <div className="p-4 bg-muted/20 rounded border">
              <strong className="block mb-2">Target Metric</strong>
              {record.targetMetric}
            </div>
            <div className="p-4 bg-muted/20 rounded border border-blue-200">
              <strong className="block mb-2">Actual Verified Metric</strong>
              {record.actualMetric || 'N/A'}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg sm:text-xl font-bold border-b pb-2">Validation Summary</h2>
          <p className="text-sm whitespace-pre-wrap bg-muted/30 p-4 rounded">{record.validationFindings}</p>
        </div>

        {record.procurementReview ? (
          <div className="space-y-4 pt-4">
            <h2 className="text-lg sm:text-xl font-bold border-b pb-2">Procurement Decision</h2>
            <div className="bg-gray-800 text-white p-4 sm:p-6 rounded-lg space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><span className="block text-gray-400 text-sm">Decision</span><span className="font-bold">{record.procurementReview.status}</span></div>
                <div><span className="block text-gray-400 text-sm">Procurement Route</span><span className="font-bold">{record.procurementReview.routeIdentified || 'N/A'}</span></div>
                <div className="sm:col-span-2"><span className="block text-gray-400 text-sm">Notes</span><p className="text-sm">{record.procurementReview.notes}</p></div>
              </div>
            </div>
          </div>
        ) : (
          isProcurementOfficer && record.validationVerdict === 'VALIDATED' && (
            <div className="space-y-4 pt-4 border-t">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Procurement Transition Review</h2>
              <p className="text-sm text-gray-600 mb-6">Review the verified record and determine the next steps for procurement or scale-up.</p>
              
              <form action={async (formData) => {
                "use server";
                const decision = formData.get("decision") as string;
                const route = formData.get("route") as string;
                const notes = formData.get("notes") as string;
                await submitProcurementReview(record.id, decision, notes, route);
              }} className="bg-gray-50 border p-4 sm:p-6 rounded-lg space-y-4">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Decision / Final Outcome</label>
                    <select name="decision" required className="w-full border rounded p-2 text-sm bg-white">
                      <option value="">Select decision...</option>
                      <option value="PROCUREMENT_INITIATED">Procurement Initiated</option>
                      <option value="SCALE">Scale</option>
                      <option value="EXTEND">Extend Pilot</option>
                      <option value="CLOSED">Closed (No Procurement)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Procurement Route Identified</label>
                    <input type="text" name="route" className="w-full border rounded p-2 text-sm bg-white" placeholder="E.g. GeM PAC, Direct RFP..." />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Procurement Notes / Next Steps</label>
                  <textarea name="notes" required className="w-full border rounded p-2 text-sm bg-white h-24" placeholder="Required documentation, legal checks, etc." />
                </div>

                <button type="submit" className="w-full bg-gray-900 text-white py-2 rounded font-medium hover:bg-black">
                  Record Procurement Decision
                </button>
              </form>
            </div>
          )
        )}

        {record.validationVerdict === 'VALIDATED' && (
          <div className="pt-4 border-t flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <ProcurementDossierClient record={record} />
            <Link
              href={`/records/${resolvedParams.id}/dossier`}
              className="inline-flex items-center gap-2 bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-900 transition-colors shadow-sm"
            >
              Download Full Audit Dossier (PDF)
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
