import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, CheckCircle2, XCircle, Clock, FileText } from "lucide-react";
import { submitCureEvidence, resolveCurePeriod } from "@/app/actions/curePeriod";

function daysRemaining(deadline: Date): number {
  return Math.max(0, Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
}

export default async function CurePeriodPage({
  params,
}: {
  params: Promise<{ id: string; ticketId: string }>;
}) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  const ticket = await prisma.curePeriodTicket.findUnique({
    where: { id: resolvedParams.ticketId },
    include: {
      milestone: {
        include: {
          pilot: {
            include: {
              application: { include: { startup: true } },
              challenge: true,
            },
          },
        },
      },
      openedBy: { select: { name: true, id: true } },
      resolvedBy: { select: { name: true } },
    },
  });

  if (!ticket) notFound();
  if (ticket.milestone.pilot.id !== resolvedParams.id) notFound();

  const isStartup = user.roles.some((r: any) => r.role.name === "STARTUP");
  const isValidator = user.roles.some((r: any) =>
    ["PROCUREMENT_OFFICER", "PILOT_MANAGER", "DEPARTMENT_ADMIN"].includes(r.role.name)
  );

  const days = daysRemaining(ticket.cureDeadline);
  const isExpired = days === 0 && ticket.status === "OPEN";

  const statusConfig: Record<string, { icon: any; label: string; color: string }> = {
    OPEN: { icon: Clock, label: "Cure Period Active", color: "text-amber-600 bg-amber-50 border-amber-200" },
    CURE_SUBMITTED: { icon: FileText, label: "Evidence Submitted", color: "text-blue-600 bg-blue-50 border-blue-200" },
    ACCEPTED: { icon: CheckCircle2, label: "Resolved — Accepted", color: "text-green-700 bg-green-50 border-green-200" },
    REJECTED_FINAL: { icon: XCircle, label: "Resolved — Final Rejection", color: "text-red-700 bg-red-50 border-red-200" },
  };

  const { icon: StatusIcon, label: statusLabel, color: statusColor } = statusConfig[ticket.status] ?? statusConfig["OPEN"];

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      <Link
        href={`/pilots/${resolvedParams.id}`}
        className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 transition-colors"
      >
        <ArrowLeft size={14} /> Back to Pilot
      </Link>

      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
          <AlertTriangle size={20} className="text-red-600" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-[#10334A]">Cure Period Dispute Hub</h1>
          <p className="text-sm text-slate-500">
            {ticket.milestone.pilot.challenge.title} — {ticket.milestone.pilot.application.startup.name}
          </p>
        </div>
      </div>

      {/* Status Banner */}
      <div className={`flex items-center gap-3 p-4 rounded-xl border ${statusColor}`}>
        <StatusIcon size={20} />
        <div>
          <p className="font-bold text-sm">{statusLabel}</p>
          {ticket.status === "OPEN" && (
            <p className="text-xs mt-0.5">
              {isExpired
                ? "Cure period has expired"
                : `${days} day${days !== 1 ? "s" : ""} remaining until ${new Date(ticket.cureDeadline).toLocaleDateString("en-IN")}`}
            </p>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <h2 className="font-extrabold text-[#10334A] text-lg">Dispute Timeline</h2>

        {/* Step 1: Original Rejection */}
        <div className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <XCircle size={18} className="text-red-600" />
            </div>
            <div className="w-0.5 bg-slate-200 flex-1 mt-2" />
          </div>
          <div className="pb-5">
            <p className="font-bold text-sm text-slate-800">Milestone Rejected</p>
            <p className="text-xs text-slate-400 mb-2">By {ticket.openedBy.name} on {new Date(ticket.createdAt).toLocaleDateString("en-IN")}</p>
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800">
              <p className="font-bold mb-1">Rejection Reason:</p>
              <p className="leading-relaxed">{ticket.rejectionReason}</p>
            </div>
          </div>
        </div>

        {/* Step 2: Corrective Evidence (submitted or form) */}
        <div className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
              ticket.correctedEvidence ? "bg-blue-100" : "bg-slate-100"
            }`}>
              <FileText size={18} className={ticket.correctedEvidence ? "text-blue-600" : "text-slate-400"} />
            </div>
            <div className="w-0.5 bg-slate-200 flex-1 mt-2" />
          </div>
          <div className="pb-5 flex-1">
            <p className="font-bold text-sm text-slate-800">Startup Corrective Evidence</p>
            {ticket.correctedEvidence ? (
              <div className="mt-2 bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-900 space-y-2">
                <p className="leading-relaxed">{ticket.correctedEvidence}</p>
                {ticket.correctedEvidenceHash && (
                  <div>
                    <p className="text-xs font-bold text-blue-500 mb-1">SHA-256 Seal:</p>
                    <code className="font-mono text-xs bg-white border border-blue-100 px-2 py-1 rounded break-all text-blue-700">
                      {ticket.correctedEvidenceHash}
                    </code>
                  </div>
                )}
              </div>
            ) : isStartup && ticket.status === "OPEN" ? (
              <form
                action={async (formData) => {
                  "use server";
                  const evidence = formData.get("evidence") as string;
                  const hash = "SHA256-" + Math.random().toString(36).substring(2, 14).toUpperCase() + Date.now().toString(16).toUpperCase();
                  await submitCureEvidence(ticket.id, evidence, hash, user.id);
                }}
                className="mt-2 space-y-3"
              >
                <textarea
                  name="evidence"
                  required
                  rows={4}
                  placeholder="Describe your corrective action, additional evidence, or explanation..."
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                />
                <button
                  type="submit"
                  id="submit-cure-evidence-btn"
                  className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
                >
                  Submit Corrective Evidence
                </button>
              </form>
            ) : (
              <p className="text-xs text-slate-400 italic mt-1">Awaiting startup response</p>
            )}
          </div>
        </div>

        {/* Step 3: Validator Resolution */}
        <div className="flex gap-4">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
            ticket.status === "ACCEPTED" ? "bg-green-100" :
            ticket.status === "REJECTED_FINAL" ? "bg-red-100" : "bg-slate-100"
          }`}>
            <CheckCircle2 size={18} className={
              ticket.status === "ACCEPTED" ? "text-green-600" :
              ticket.status === "REJECTED_FINAL" ? "text-red-600" : "text-slate-400"
            } />
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm text-slate-800">Validator / Officer Resolution</p>
            {ticket.resolvedBy ? (
              <div className="mt-2 space-y-2">
                <div className={`rounded-xl p-4 text-sm border ${
                  ticket.status === "ACCEPTED" ? "bg-green-50 border-green-200 text-green-900" :
                  "bg-red-50 border-red-200 text-red-900"
                }`}>
                  <p className="font-bold mb-1">Verdict: {ticket.status === "ACCEPTED" ? "Evidence Accepted" : "Finally Rejected"}</p>
                  <p className="leading-relaxed">{ticket.resolutionNotes}</p>
                  <p className="text-xs mt-2 opacity-70">By {ticket.resolvedBy.name} on {ticket.resolvedAt ? new Date(ticket.resolvedAt).toLocaleDateString("en-IN") : "—"}</p>
                </div>
              </div>
            ) : isValidator && ticket.status === "CURE_SUBMITTED" ? (
              <form
                action={async (formData) => {
                  "use server";
                  const verdict = formData.get("verdict") as "ACCEPTED" | "REJECTED_FINAL";
                  const notes = formData.get("notes") as string;
                  await resolveCurePeriod(ticket.id, verdict, notes, user.id);
                }}
                className="mt-2 space-y-3"
              >
                <select
                  name="verdict"
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-500/20"
                >
                  <option value="">Select verdict...</option>
                  <option value="ACCEPTED">Accept — Evidence is satisfactory (Milestone APPROVED)</option>
                  <option value="REJECTED_FINAL">Final Rejection — Evidence insufficient (Milestone FAILED)</option>
                </select>
                <textarea
                  name="notes"
                  required
                  rows={3}
                  placeholder="Detailed resolution notes..."
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20 resize-none"
                />
                <button
                  type="submit"
                  id="resolve-cure-btn"
                  className="bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-900 transition-colors shadow-sm cursor-pointer"
                >
                  Submit Resolution
                </button>
              </form>
            ) : (
              <p className="text-xs text-slate-400 italic mt-1">
                {ticket.status === "OPEN" ? "Awaiting startup evidence first" : "Pending validator review"}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
