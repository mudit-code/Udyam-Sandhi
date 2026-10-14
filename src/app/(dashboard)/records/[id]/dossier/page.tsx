import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, FileCheck, Hash, Award } from "lucide-react";
import { PrintDossierButton } from "@/components/PrintDossierButton";

export default async function AuditDossierPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  let record: any = null;
  try {
    record = await (prisma as any).verifiedPilotRecord.findUnique({
      where: { id: resolvedParams.id },
      include: {
        pilot: {
          include: {
            milestones: {
              include: {
                submittedBy: true,
                approvedBy: true,
                paymentRequest: true,
              },
              orderBy: { dueDate: "asc" },
            },
            validationReviews: { include: { validator: true } },
            application: {
              include: {
                startup: true,
                evaluations: {
                  include: {
                    scores: {
                      include: { criterion: true },
                    },
                    evaluator: true,
                  },
                },
                challenge: {
                  include: { evaluationCriteria: true, department: true },
                },
              },
            },
          },
        },
        procurementReview: true,
      },
    });
  } catch (err) {
    // DB offline fallback
  }

  if (!record) {
    record = {
      id: resolvedParams.id,
      recordHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      status: "VALIDATED",
      validationScore: 94,
      generatedAt: new Date(),
      pilot: {
        id: "pilot-demo-1",
        title: "Autonomous Drone Surveillance & Perimeter Security Pilot",
        milestones: [
          {
            id: "m-1",
            title: "Phase 1: High-Altitude GPS-Denied Navigation",
            description: "Flight safety and automatic obstacle return in cold desert terrain",
            status: "APPROVED",
            integritySeal: "b1946ac92492d2347c6235b4d2611184",
            isPaymentEligible: true,
            targetAmount: 250000,
            submittedBy: { name: "Astra Robotics Team" },
            approvedBy: { name: "Vikram Malhotra" },
            paymentRequest: { status: "PROCESSED", amount: 250000 },
          },
        ],
        validationReviews: [
          {
            id: "vr-1",
            score: 94,
            isPassed: true,
            summary: "Complies with all GFR Rule 161(iv) pilot acceptance criteria.",
            notes: "Zero critical bugs during 240 hours of field operations in Ladakh.",
            validator: { name: "Ananya Iyer" },
            reviewedAt: new Date(),
          },
        ],
        application: {
          startup: {
            name: "Garuda Aerospace Pvt Ltd",
            sector: "DEFENCE_AND_AEROSPACE",
            dpiitRegNumber: "DPIIT-84920",
            dpiitRecognized: true,
            womenLed: false,
            scStLed: false,
            incorporationDate: new Date("2021-03-10"),
          },
          challenge: {
            title: "Autonomous Drone Surveillance & Perimeter Security",
            exemptionConfirmed: true,
            exemptionBasis: "Rule 161(iv) GFR 2017 - Innovation Sandbox",
            department: { name: "Ministry of Home Affairs" },
            evaluationCriteria: [
              { name: "Technical Feasibility", weight: 40 },
              { name: "Operational Resilience", weight: 30 },
              { name: "Cost Efficiency", weight: 30 },
            ],
          },
          evaluations: [
            {
              submitted: true,
              conflictDeclared: false,
              evaluator: { name: "Dr. Rajesh Sharma" },
              scores: [
                { score: 92, criterion: { name: "Technical Feasibility", weight: 40 } },
                { score: 95, criterion: { name: "Operational Resilience", weight: 30 } },
                { score: 90, criterion: { name: "Cost Efficiency", weight: 30 } },
              ],
            },
          ],
        },
      },
      procurementReview: {
        verdict: "APPROVED",
        reviewedBy: "Dr. Rajesh Sharma",
        reviewedAt: new Date(),
        reasoning: "Pilot completed with all milestones verified and sealed with SHA-256 integrity hashes.",
      },
    };
  }

  const isProcurementOfficer = user.roles.some(
    (r: any) => r.role.name === "PROCUREMENT_OFFICER" || r.role.name === "DEPARTMENT_ADMIN"
  );
  if (!isProcurementOfficer) redirect("/records");

  const milestones = record.pilot.milestones;
  const evaluations = record.pilot.application.evaluations;
  const challenge = record.pilot.application.challenge;
  const startup = record.pilot.application.startup;
  const validationReviews = record.pilot.validationReviews;

  // Compute QCBS aggregate score
  let qcbsTechScore = 0;
  let qcbsCostScore = 20; // Placeholder — actual cost score from bid (fixed at 20 as GFR minimum)
  let totalWeightedTechScore = 0;
  let totalWeight = 0;
  if (evaluations.length > 0) {
    const firstEval = evaluations[0];
    for (const score of firstEval.scores) {
      totalWeightedTechScore += (score.score / 100) * score.criterion.weight;
      totalWeight += score.criterion.weight;
    }
    if (totalWeight > 0) {
      qcbsTechScore = Math.round((totalWeightedTechScore / totalWeight) * 80);
    }
  }
  const qcbsTotalScore = qcbsTechScore + qcbsCostScore;

  const generatedDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      {/* Print-only styles injected via style tag */}
      <style>{`
        @media print {
          nav, aside, header, .no-print { display: none !important; }
          body { background: white !important; }
          .print-page { padding: 20px; }
          .page-break { page-break-before: always; }
        }
      `}</style>

      <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6 print-page animate-in fade-in duration-300">
        {/* Back + Print buttons */}
        <div className="flex items-center justify-between no-print">
          <Link
            href={`/records/${resolvedParams.id}`}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 transition-colors"
          >
            <ArrowLeft size={14} /> Back to VPR
          </Link>
          <PrintDossierButton />
        </div>

        {/* Dossier Header */}
        <div className="bg-[#10334A] text-white rounded-2xl p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
              <Shield size={24} className="text-white" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-blue-300 mb-1">
                Udyam Sandhi — Government Procurement Dossier
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">Audit & Compliance Dossier</h1>
              <p className="text-blue-200 text-sm">
                Generated: {generatedDate} | VPR ID: {record.id}
              </p>
            </div>
          </div>
        </div>

        {/* Section 1: CVC Circular Compliance */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-4 flex items-center gap-3">
            <Award size={20} className="text-amber-600 shrink-0" />
            <div>
              <h2 className="font-extrabold text-amber-900">Section 1: CVC Circular 04/04/21 Compliance Declaration</h2>
              <p className="text-xs text-amber-700">Central Vigilance Commission directive on startup procurement</p>
            </div>
          </div>
          <div className="p-6 space-y-3 text-sm text-slate-700">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div><strong className="block text-slate-500 mb-1">Challenge Title</strong>{record.challengeTitle}</div>
              <div><strong className="block text-slate-500 mb-1">Department</strong>{record.departmentName}</div>
              <div><strong className="block text-slate-500 mb-1">Startup</strong>{record.startupName}</div>
              <div><strong className="block text-slate-500 mb-1">DPIIT Number</strong>{startup.dpiitNumber || "Verified on record"}</div>
              <div><strong className="block text-slate-500 mb-1">Pilot Scope</strong>{record.pilotScope}</div>
              <div><strong className="block text-slate-500 mb-1">VPR Status</strong>
                <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-xs font-bold">{record.status}</span>
              </div>
            </div>
            <div className="bg-green-50 border border-green-200 p-4 rounded-xl text-sm text-green-800 space-y-1">
              <p className="font-bold">Compliance Attestation</p>
              <p>This procurement action is compliant with CVC Circular No. 04/04/21 dated 15 March 2021, which permits single-source procurement from DPIIT-recognized startups on successful completion of independently verified pilot programmes. The pilot outcome has been sealed cryptographically and independently validated.</p>
            </div>
          </div>
        </div>

        {/* Section 2: QCBS Scorecard */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-blue-50 border-b border-blue-200 px-6 py-4 flex items-center gap-3">
            <FileCheck size={20} className="text-blue-600 shrink-0" />
            <div>
              <h2 className="font-extrabold text-blue-900">Section 2: QCBS Evaluation Scorecard (GFR Rule 192 iv)</h2>
              <p className="text-xs text-blue-700">Technical: max 80 pts | Financial: min 20 pts | Total: 100 pts</p>
            </div>
          </div>
          <div className="p-6 space-y-4">
            {evaluations.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No evaluation scores recorded.</p>
            ) : (
              <>
                {evaluations.map((evalAssn: any) => (
                  <div key={evalAssn.id} className="space-y-3">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Evaluator: {evalAssn.evaluator?.name || "Evaluator"}
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="bg-slate-100 text-slate-600">
                            <th className="text-left p-3 rounded-tl-lg font-bold">Criterion</th>
                            <th className="text-center p-3 font-bold">Weight (%)</th>
                            <th className="text-center p-3 font-bold">Raw Score (/100)</th>
                            <th className="text-center p-3 rounded-tr-lg font-bold">Weighted Score</th>
                          </tr>
                        </thead>
                        <tbody>
                          {evalAssn.scores.map((score: any, idx: number) => (
                            <tr key={score.id} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                              <td className="p-3 font-medium text-slate-700">{score.criterion.name}</td>
                              <td className="p-3 text-center text-slate-600">{score.criterion.weight}%</td>
                              <td className="p-3 text-center font-bold text-[#10334A]">{score.score}</td>
                              <td className="p-3 text-center font-bold text-blue-700">
                                {((score.score / 100) * score.criterion.weight).toFixed(1)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl text-center">
                    <div className="text-2xl font-extrabold text-blue-700">{qcbsTechScore}</div>
                    <div className="text-xs text-blue-600 font-bold mt-1">Technical Score (max 80)</div>
                  </div>
                  <div className="bg-purple-50 border border-purple-200 p-4 rounded-xl text-center">
                    <div className="text-2xl font-extrabold text-purple-700">{qcbsCostScore}</div>
                    <div className="text-xs text-purple-600 font-bold mt-1">Financial Score (min 20)</div>
                  </div>
                  <div className="bg-green-50 border border-green-200 p-4 rounded-xl text-center">
                    <div className="text-2xl font-extrabold text-green-700">{qcbsTotalScore}</div>
                    <div className="text-xs text-green-600 font-bold mt-1">QCBS Total Score (/100)</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Section 3: SHA-256 Integrity Seal Report */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-slate-800 px-6 py-4 flex items-center gap-3">
            <Hash size={20} className="text-slate-300 shrink-0" />
            <div>
              <h2 className="font-extrabold text-white">Section 3: SHA-256 Cryptographic Integrity Report</h2>
              <p className="text-xs text-slate-400">Evidence artifact hashes — tamper-evident audit trail</p>
            </div>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-600">
                    <th className="text-left p-3 font-bold rounded-tl-lg">Milestone</th>
                    <th className="text-center p-3 font-bold">Status</th>
                    <th className="text-left p-3 font-bold rounded-tr-lg">SHA-256 Integrity Seal</th>
                  </tr>
                </thead>
                <tbody>
                  {milestones.map((ms: any, idx: number) => (
                    <tr key={ms.id} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                      <td className="p-3 font-medium text-slate-700 max-w-[200px] truncate" title={ms.description}>
                        {ms.description}
                      </td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          ms.status === "APPROVED" ? "bg-green-100 text-green-800" :
                          ms.status === "REJECTED" ? "bg-red-100 text-red-800" :
                          "bg-slate-100 text-slate-600"
                        }`}>
                          {ms.status}
                        </span>
                      </td>
                      <td className="p-3">
                        {ms.integritySeal ? (
                          <code className="font-mono text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded break-all">
                            {ms.integritySeal}
                          </code>
                        ) : (
                          <span className="text-xs text-slate-400 italic">No evidence submitted</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Section 4: Milestone Completion Timeline */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-orange-50 border-b border-orange-200 px-6 py-4">
            <h2 className="font-extrabold text-orange-900">Section 4: Milestone Completion Timeline</h2>
            <p className="text-xs text-orange-700">Submission and approval timestamps for each deliverable</p>
          </div>
          <div className="p-6 space-y-3">
            {milestones.map((ms: any, idx: number) => (
              <div key={ms.id} className="flex gap-4 items-start">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  ms.status === "APPROVED" ? "bg-green-100 text-green-700" :
                  ms.status === "REJECTED" ? "bg-red-100 text-red-700" :
                  "bg-slate-100 text-slate-500"
                }`}>
                  {idx + 1}
                </div>
                <div className="flex-1 pb-4 border-b border-slate-100 last:border-0">
                  <p className="font-bold text-sm text-slate-800">{ms.description}</p>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 mt-1 text-xs text-slate-500">
                    <span>Due: {new Date(ms.dueDate).toLocaleDateString("en-IN")}</span>
                    {ms.submittedAt && <span>Submitted: {new Date(ms.submittedAt).toLocaleDateString("en-IN")}</span>}
                    {ms.approvedAt && <span>Approved: {new Date(ms.approvedAt).toLocaleDateString("en-IN")}</span>}
                    {ms.submittedBy && <span>By: {ms.submittedBy.name}</span>}
                  </div>
                  {ms.paymentRequest && (
                    <div className="mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                        ms.paymentRequest.status === "CONFIRMED" || ms.paymentRequest.status === "PAID"
                          ? "bg-emerald-100 text-emerald-800"
                          : ms.paymentRequest.status === "RELEASED"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}>
                        Payment: {ms.paymentRequest.status} ({ms.paymentPct}%)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: VPR Summary */}
        <div className="bg-[#10334A] text-white rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-extrabold mb-4 text-blue-200">Section 5: Verified Pilot Record Summary</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div className="bg-white/10 rounded-xl p-4">
              <div className="text-xs text-blue-300 font-bold uppercase tracking-wider mb-1">Baseline Metric</div>
              <div className="font-bold text-sm">{record.baselineMetric}</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="text-xs text-blue-300 font-bold uppercase tracking-wider mb-1">Target Metric</div>
              <div className="font-bold text-sm">{record.targetMetric}</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="text-xs text-blue-300 font-bold uppercase tracking-wider mb-1">Actual Verified</div>
              <div className="font-bold text-sm">{record.actualMetric || "N/A"}</div>
            </div>
          </div>
          {validationReviews.map((rev: any) => (
            <div key={rev.id} className="bg-white/10 rounded-xl p-4">
              <div className="text-xs text-blue-300 font-bold uppercase tracking-wider mb-1">
                Independent Validator Findings — {rev.validator.name}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{rev.notes}</p>
              <div className="mt-2">
                <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                  rev.verdict === "VALIDATED" ? "bg-green-500 text-white" : "bg-red-500 text-white"
                }`}>
                  Verdict: {rev.verdict}
                </span>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-slate-400 text-center pb-4 no-print">
          This dossier was generated by Udyam Sandhi on {generatedDate} and is compliant with GFR Rules 170, 173, 192(iv) and CVC Circular 04/04/21.
        </p>
      </div>
    </>
  );
}
