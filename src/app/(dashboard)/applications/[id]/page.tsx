import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { 
  Building, 
  ExternalLink, 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Paperclip, 
  Download, 
  Sparkles, 
  AlertTriangle, 
  ShieldCheck, 
  Flag, 
  Award, 
  Eye 
} from "lucide-react";
import { ReviewChecklistClient } from "./ReviewChecklistClient";

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  // PART 1 GUARD: Reject DEPARTMENT_ADMIN
  const isDeptAdmin = user.roles.some((r: any) => r.role.name === "DEPARTMENT_ADMIN");
  if (isDeptAdmin) {
    redirect("/dashboard");
  }

  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      challenge: {
        include: {
          department: true,
          evaluationCriteria: true,
          guardrails: true,
        },
      },
      startup: true,
      eligibilityLog: { orderBy: { reviewedAt: "desc" } },
      evaluations: {
        include: { evaluator: true, scores: true },
      },
    },
  });

  if (!application) notFound();

  const isStartup = user.roles.some((r: any) => r.role.name === "STARTUP");
  const isChallengeOwner = application.challenge.ownerUserId === user.id;

  // Authorization check
  if (isStartup && application.startupId !== user.startupId) {
    notFound();
  }

  // System checks for checklist
  const isSubmittedOnTime = application.challenge.applicationsCloseAt
    ? new Date(application.firstSubmittedAt || new Date()) <=
      new Date(application.challenge.applicationsCloseAt)
    : true;

  const dpiitNumber = application.startup.dpiitNumber || "";
  const isFormatPlausible =
    dpiitNumber.length >= 5 &&
    /^[A-Za-z0-9-]+$/.test(dpiitNumber) &&
    (dpiitNumber.toUpperCase().startsWith("DIPP") || dpiitNumber.toUpperCase().startsWith("DEMO"));

  const sectorOverlap = (application.startup.sectorTags || []).filter((tag: string) =>
    (application.challenge.areaTags || []).some((area: string) =>
      area.toLowerCase().includes(tag.toLowerCase()) || tag.toLowerCase().includes(area.toLowerCase())
    )
  );

  const formatIST = (dateStr?: string | Date | null) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    return (
      d.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }) + " IST"
    );
  };

  const isWindowClosed = application.challenge.applicationsCloseAt
    ? new Date(application.challenge.applicationsCloseAt) <= new Date()
    : false;

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/applications"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Applications</span>
        </Link>

        <div className="flex items-center gap-2">
          {application.isDemo && (
            <span className="text-[10px] uppercase font-black bg-orange-100 text-orange-900 border border-orange-200 px-2 py-0.5 rounded font-mono">
              DEMO APPLICATION
            </span>
          )}
          <span className="text-xs text-slate-500 font-mono">ID: {application.id.slice(-8)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Application Content & Attachment Viewer (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Header Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-orange-100 text-orange-800 px-2 py-0.5 rounded border border-orange-200">
                  Stage 1 Submission Dossier
                </span>
                <h1 className="text-2xl font-black text-[#10334A] mt-1.5">
                  {application.startup.name}
                </h1>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-400 block font-medium">Submitted on</span>
                <span className="text-xs font-bold text-slate-700">
                  {formatIST(application.firstSubmittedAt || application.reviewedAt || new Date())}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block mb-1">DPIIT Recognition Number</span>
                <span className="font-bold text-slate-900 font-mono">
                  {application.startup.dpiitNumber || "Pending"}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block mb-1">Operating Sectors</span>
                <span className="font-bold text-slate-900">
                  {application.startup.sectorTags?.join(", ") || "General Innovation"}
                </span>
              </div>
            </div>
          </div>

          {/* Section 1: Proposed Technical Approach */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-black text-[#10334A] uppercase tracking-wider">
                Proposed Technical Approach
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                {application.proposedApproach?.length || 0} characters
              </span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-normal">
              {application.proposedApproach || "No proposed approach provided."}
            </p>
          </div>

          {/* Section 2: Team and Delivery Capability */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-black text-[#10334A] uppercase tracking-wider">
                Team and Delivery Capability
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                {application.relevantExperience?.length || 0} characters
              </span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-normal">
              {application.relevantExperience || "No capability statement provided."}
            </p>
          </div>

          {/* Section 3: Pilot Deployment Readiness */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
            <h2 className="text-sm font-black text-[#10334A] uppercase tracking-wider border-b border-slate-100 pb-3">
              Pilot Deployment Readiness
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block mb-1 font-medium">Deployment Latency</span>
                <span className="font-bold text-slate-900 text-sm">
                  Ready within {application.startWithinDays || 14} days of authorization
                </span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block mb-1 font-medium">Readiness Notes</span>
                <span className="font-medium text-slate-700 text-xs">
                  {application.pilotReadiness || "Standard operational readiness."}
                </span>
              </div>

              <div className="sm:col-span-2 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block mb-1.5 font-medium">Required Department Dependencies</span>
                <div className="flex flex-wrap gap-1.5">
                  {application.needsFromDepartment && application.needsFromDepartment.length > 0 ? (
                    application.needsFromDepartment.map((need: string) => (
                      <span
                        key={need}
                        className="text-[11px] font-bold bg-white text-orange-950 border border-orange-200 px-2.5 py-1 rounded-lg"
                      >
                        {need}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500 italic">None specified</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Attachment Viewer & Demo Document Generator */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
            <h2 className="text-sm font-black text-[#10334A] uppercase tracking-wider border-b border-slate-100 pb-3">
              Submitted Attachments
            </h2>

            {/* DPIIT Certificate */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Required DPIIT Recognition Certificate
              </span>

              {application.isDemo ? (
                // Generated Preview for Demo Applications
                <div className="p-4 bg-orange-50/70 border border-orange-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-orange-950 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-orange-600" />
                      <span>Demo Document Preview</span>
                    </span>
                    <span className="text-[10px] font-mono bg-orange-200 text-orange-900 px-2 py-0.5 rounded font-black">
                      SYNTHETIC
                    </span>
                  </div>
                  <p className="text-xs text-orange-900 font-medium">
                    Demo document: DPIIT certificate, number <strong>{application.startup.dpiitNumber}</strong>, startup <strong>{application.startup.name}</strong>.
                  </p>
                  <p className="text-[11px] text-orange-700/80">
                    File: <code>{application.dpiitCertificatePath || "DEMO_CERT.pdf"}</code>
                  </p>
                </div>
              ) : application.dpiitCertificatePath ? (
                // Real File Link
                <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText size={16} className="text-orange-600 shrink-0" />
                    <span className="text-xs font-bold text-slate-800 truncate">
                      {application.dpiitCertificatePath}
                    </span>
                  </div>
                  <a
                    href={`/api/applications/${application.id}/attachments/${encodeURIComponent(application.dpiitCertificatePath)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-50 px-3 py-1.5 rounded-lg border border-orange-200"
                  >
                    <Download size={13} />
                    <span>Download</span>
                  </a>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No DPIIT certificate attached.</p>
              )}
            </div>

            {/* Optional Supporting Files */}
            {application.attachmentPaths && application.attachmentPaths.length > 0 && (
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Additional Supporting Files ({application.attachmentPaths.length})
                </span>
                <div className="space-y-2">
                  {application.attachmentPaths.map((path: string, i: number) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Paperclip size={14} className="text-slate-400 shrink-0" />
                        <span className="font-bold text-slate-700 truncate">{path}</span>
                      </div>
                      {!application.isDemo && (
                        <a
                          href={`/api/applications/${application.id}/attachments/${encodeURIComponent(path)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-slate-600 hover:text-slate-900 px-2 py-1"
                        >
                          View
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Review Checklist & History (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Challenge Reference Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-extrabold text-[#10334A] flex items-center gap-2">
                <Flag size={16} className="text-orange-600" />
                <span>Challenge Reference</span>
              </h2>
              <span className="text-[10px] font-bold uppercase bg-slate-100 text-[#10334A] border border-slate-200 px-2 py-0.5 rounded">
                Active
              </span>
            </div>

            <div>
              <Link
                href={`/discovery/${application.challengeId}`}
                target="_blank"
                className="text-sm font-bold text-[#10334A] hover:text-orange-600 transition-colors flex items-center gap-1 group"
              >
                <span className="group-hover:underline">{application.challenge.title}</span>
                <ExternalLink size={13} className="text-slate-400 group-hover:text-orange-600" />
              </Link>
              <p className="text-xs text-slate-500 mt-0.5">
                {application.challenge.department.name}
              </p>
            </div>

            <div className="space-y-2 text-xs pt-2 border-t border-slate-100 text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Target Measure</span>
                <span className="font-bold text-slate-800">{application.challenge.measureName || "KPI"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Baseline &rarr; Target</span>
                <span className="font-bold text-slate-800">
                  {application.challenge.baselineValue ?? "N/A"} &rarr; {application.challenge.targetValue ?? "N/A"}{" "}
                  {application.challenge.measureUnit}
                </span>
              </div>
            </div>
          </div>

          {/* Review Checklist (For Challenge Owner) */}
          {isChallengeOwner && (
            <ReviewChecklistClient
              applicationId={application.id}
              isOwner={isChallengeOwner}
              isWindowClosed={isWindowClosed}
              status={application.status}
              submittedOnTime={isSubmittedOnTime}
              isFormatPlausible={isFormatPlausible}
              sectorOverlap={sectorOverlap}
              initialData={{
                conflictDeclared: application.evaluations?.[0]?.conflictDeclared,
                conflictNotes: application.evaluations?.[0]?.conflictNotes,
                recognitionChecked: application.recognitionChecked,
                areaFitConfirmed: application.areaFitConfirmed,
                eligibilityReasonCodes: application.eligibilityReasonCodes,
                eligibilityRemark: application.eligibilityRemark,
              }}
            />
          )}

          {/* Review History / Status Timeline */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-extrabold text-[#10334A] flex items-center gap-2 border-b border-slate-100 pb-3">
              <Clock size={16} className="text-orange-600" />
              <span>Review Log & Timeline</span>
            </h2>

            {application.eligibilityLog.length === 0 ? (
              <div className="py-6 text-center space-y-1 text-slate-400">
                <Clock size={20} className="mx-auto text-slate-300" />
                <p className="text-xs font-bold text-slate-600">Review Pending</p>
                <p className="text-[11px] text-slate-400">Queued for statutory verification.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {application.eligibilityLog.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-bold ${
                          log.passed ? "text-emerald-700" : "text-red-700"
                        }`}
                      >
                        {log.passed ? "Eligible Decision" : "Ineligible / Correction Decision"}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {formatIST(log.reviewedAt)}
                      </span>
                    </div>

                    {log.reasonCodes.length > 0 && (
                      <div className="text-[11px] text-red-700 font-medium bg-red-50 p-2 rounded-lg border border-red-200">
                        Reasons: {log.reasonCodes.join(", ")}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
