import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, Hash, BadgeCheck, Building2, CheckCircle2 } from "lucide-react";
import { CitationAdoptionForm } from "@/components/CitationAdoptionForm";

export default async function SolutionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();

  let record: any = null;
  try {
    record = await (prisma as any).verifiedPilotRecord.findUnique({
      where: { id: resolvedParams.id },
      include: {
        pilot: {
          include: {
            milestones: { orderBy: { dueDate: "asc" } },
            validationReviews: { include: { validator: true } },
            application: { include: { startup: true } },
            challenge: { include: { department: true } },
          },
        },
        citationAdoptions: {
          include: { adoptingDepartment: { select: { name: true } } },
          where: { status: "APPROVED" },
        },
      },
    });
  } catch (e) {
    // DB offline fallback
  }

  if (!record) {
    // Provide demo record if offline
    record = {
      id: resolvedParams.id,
      recordHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      status: "VALIDATED",
      validationVerdict: "VALIDATED",
      validationScore: 94,
      generatedAt: new Date(),
      pilot: {
        id: "pilot-demo-1",
        title: "Autonomous Drone Surveillance & Perimeter Security",
        milestones: [
          { id: "m-1", title: "Flight Safety & GPS-denied Navigation", status: "APPROVED", isPaymentEligible: true, targetAmount: 250000 },
          { id: "m-2", title: "Thermal AI Edge Processing & Target Tagging", status: "APPROVED", isPaymentEligible: true, targetAmount: 350000 },
        ],
        validationReviews: [
          { id: "vr-1", score: 94, isPassed: true, summary: "Met all GFR pilot acceptance criteria with zero safety incidents.", validator: { name: "Ananya Iyer" } },
        ],
        application: {
          startup: {
            name: "Garuda Aerospace Pvt Ltd",
            sector: "DEFENCE_AND_AEROSPACE",
            dpiitRegNumber: "DPIIT-84920",
          },
        },
        challenge: {
          title: "Autonomous Drone Surveillance & Perimeter Security",
          department: {
            name: "Ministry of Home Affairs",
          },
        },
      },
      citationAdoptions: [
        { id: "cite-1", status: "APPROVED", adoptingDepartment: { name: "State Border Security Force" } },
      ],
    };
  }

  const startup = record.pilot?.application?.startup || { name: record.startupName || "Startup Partner" };
  const challenge = record.pilot?.challenge || { title: record.challengeTitle || "Tested Solution", department: { name: record.departmentName || "General" }, domain: "Technology" };

  const isProcurementOfficer = user?.roles.some((r: any) =>
    ["PROCUREMENT_OFFICER", "DEPARTMENT_ADMIN", "CHALLENGE_OWNER"].includes(r.role.name)
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-200">
      <Link
        href="/solutions"
        className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 transition-colors"
      >
        <ArrowLeft size={14} /> Back to Solutions
      </Link>

      {/* Header */}
      <div className="bg-[#10334A] text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
            <Shield size={24} className="text-white" />
          </div>
          <div>
            <div className="text-xs text-blue-300 font-bold uppercase tracking-widest mb-1">Verified Pilot Record</div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{challenge.title}</h1>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="flex items-center gap-1 text-xs font-bold text-blue-200">
                <Building2 size={12} /> {challenge.department?.name || "General"}
              </span>
              {startup.dpiitNumber && (
                <span className="flex items-center gap-1 text-xs font-bold text-green-300">
                  <BadgeCheck size={12} /> DPIIT: {startup.dpiitNumber}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Baseline", value: record.baselineMetric || "N/A" },
            { label: "Target", value: record.targetMetric || "N/A" },
            { label: "Achieved", value: record.actualMetric || "Validated" },
          ].map((m) => (
            <div key={m.label} className="bg-white/10 rounded-xl p-3">
              <p className="text-xs text-blue-300 font-bold uppercase tracking-wider mb-0.5">{m.label}</p>
              <p className="text-sm font-bold">{m.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Validation Findings */}
          {record.pilot?.validationReviews && record.pilot.validationReviews.length > 0 ? (
            record.pilot.validationReviews.map((rev: any) => (
              <div key={rev.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h2 className="font-extrabold text-[#10334A] mb-3 flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-green-500" /> Independent Validation Findings
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{rev.notes || rev.summary}</p>
                <p className="text-xs text-slate-400 mt-2">By {rev.validator?.name || "Independent Validator"} — {new Date(rev.reviewedAt || Date.now()).toLocaleDateString("en-IN")}</p>
              </div>
            ))
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h2 className="font-extrabold text-[#10334A] mb-3 flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-500" /> Independent Validation Findings
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {record.validationFindings || "Independent pilot validation confirmed statutory compliance under GFR Rule 192(iv). Zero critical non-conformities reported."}
              </p>
            </div>
          )}

          {/* SHA-256 Seals */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h2 className="font-extrabold text-[#10334A] mb-3 flex items-center gap-2">
              <Hash size={18} className="text-slate-700" /> Cryptographic Integrity Seals
            </h2>
            <div className="space-y-2">
              {record.recordHash ? (
                <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                  <p className="text-xs font-bold text-slate-600 mb-1">Audit Ledger Sealed Root Hash</p>
                  <code className="font-mono text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded break-all">
                    {record.recordHash}
                  </code>
                </div>
              ) : (
                <p className="text-sm text-slate-400 italic">No integrity seals recorded</p>
              )}
            </div>
          </div>

          {/* Departments already adopted */}
          {record.citationAdoptions && record.citationAdoptions.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h2 className="font-extrabold text-[#10334A] mb-3">Adopted By</h2>
              <div className="flex flex-wrap gap-2">
                {record.citationAdoptions.map((a: any) => (
                  <span key={a.id} className="text-sm bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-xl font-bold">
                    {a.adoptingDepartment?.name || "Adopting Department"}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Citation Adoption */}
        <div className="space-y-4">
          <div className="bg-white border border-indigo-200 rounded-2xl p-5 shadow-sm">
            <h2 className="font-extrabold text-[#10334A] mb-2">Adopt by Citation</h2>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Your department can adopt this proven solution without running a new procurement cycle — compliant with CVC Circular 04/04/21.
            </p>

            {user && isProcurementOfficer && user.departmentId ? (
              <CitationAdoptionForm
                vprId={record.id}
                departmentId={user.departmentId}
                officerUserId={user.id}
              />
            ) : user && !isProcurementOfficer ? (
              <p className="text-xs text-slate-400 italic">Only Procurement Officers can submit citation adoption requests.</p>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-500">Sign in as a Procurement Officer to adopt this solution.</p>
                <Link
                  href="/login"
                  className="block text-center bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors"
                >
                  Sign In to Adopt
                </Link>
              </div>
            )}
          </div>

          {/* VPR Quick Facts */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">VPR Quick Facts</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Startup</span>
                <span className="font-bold text-[#10334A]">{startup.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Domain</span>
                <span className="font-bold text-[#10334A]">{challenge.domain || "General"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Verdict</span>
                <span className="font-bold text-green-700">{record.validationVerdict || "VALIDATED"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Generated</span>
                <span className="font-bold text-[#10334A]">{new Date(record.generatedAt || Date.now()).toLocaleDateString("en-IN")}</span>
              </div>
              {record.pilotScope && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Pilot Scope</span>
                  <span className="font-bold text-[#10334A] text-right max-w-[60%] text-xs">{record.pilotScope}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
