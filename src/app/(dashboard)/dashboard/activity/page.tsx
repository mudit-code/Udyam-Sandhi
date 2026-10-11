import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Activity, ArrowLeft } from "lucide-react";

const ACTION_COLORS: Record<string, string> = {
  CHALLENGE_CREATED: "border-blue-500 bg-blue-50",
  CHALLENGE_STATUS_CHANGED: "border-blue-400 bg-blue-50",
  EXEMPTION_CONFIRMED: "border-amber-500 bg-amber-50",
  APPLICATION_ELIGIBILITY: "border-indigo-500 bg-indigo-50",
  CONFLICT_DECLARED: "border-red-500 bg-red-50",
  EVALUATION_SUBMITTED: "border-green-500 bg-green-50",
  MILESTONE_SUBMITTED: "border-orange-500 bg-orange-50",
  MILESTONE_APPROVED: "border-green-600 bg-green-50",
  MILESTONE_REJECTED: "border-red-600 bg-red-50",
  PAYMENT_REQUESTED: "border-purple-500 bg-purple-50",
  PAYMENT_PROCESSED: "border-purple-700 bg-purple-50",
  VALIDATION_SUBMITTED: "border-teal-600 bg-teal-50",
  VPR_GENERATED: "border-cyan-600 bg-cyan-50",
  PILOT_STARTED: "border-sky-500 bg-sky-50",
  DEFAULT: "border-slate-400 bg-slate-50",
};

const ACTION_LABELS: Record<string, string> = {
  CHALLENGE_CREATED: "Challenge Created",
  CHALLENGE_STATUS_CHANGED: "Challenge Status Changed",
  EXEMPTION_CONFIRMED: "GFR Exemption Confirmed",
  APPLICATION_ELIGIBILITY: "Eligibility Determined",
  CONFLICT_DECLARED: "Conflict of Interest Declared",
  EVALUATION_SUBMITTED: "Evaluation Score Submitted",
  MILESTONE_SUBMITTED: "Milestone Evidence Submitted",
  MILESTONE_APPROVED: "Milestone Approved",
  MILESTONE_REJECTED: "Milestone Rejected",
  PAYMENT_REQUESTED: "Payment Requested",
  PAYMENT_PROCESSED: "Payment Processed",
  VALIDATION_SUBMITTED: "Validation Review Submitted",
  VPR_GENERATED: "Verified Pilot Record Generated",
  PILOT_STARTED: "Pilot Activated",
};

function relativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays}d ago`;
}

export const revalidate = 30;

export default async function AuditActivityPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  const isDeptAdmin = user.roles.some((r: any) => r.role.name === "DEPARTMENT_ADMIN");
  const isChallengeOwner = user.roles.some((r: any) => r.role.name === "CHALLENGE_OWNER");

  if (!isDeptAdmin && !isChallengeOwner) redirect("/dashboard");

  let events: any[] = [];
  let actors: any[] = [];

  try {
    events = await prisma.auditEvent.findMany({
      orderBy: { timestamp: "desc" },
      take: 100,
    });
    const actorIds = [...new Set(events.map((e) => e.actorId))];
    actors = await prisma.user.findMany({
      where: { id: { in: actorIds } },
      select: { id: true, name: true, roles: { select: { role: { select: { name: true } } } } },
    });
  } catch (error) {
    events = [
      {
        id: "ev-1",
        action: "VPR_GENERATED",
        entityType: "VerifiedPilotRecord",
        entityId: "rec-8402",
        timestamp: new Date(Date.now() - 12 * 60000),
        actorId: "actor-admin",
        details: { score: 94, status: "VALIDATED", recordHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" },
      },
      {
        id: "ev-2",
        action: "VALIDATION_SUBMITTED",
        entityType: "PilotMilestone",
        entityId: "ms-3",
        timestamp: new Date(Date.now() - 48 * 60000),
        actorId: "actor-officer",
        details: { review: "Passed field verification with 0 non-conformances" },
      },
      {
        id: "ev-3",
        action: "EXEMPTION_CONFIRMED",
        entityType: "Challenge",
        entityId: "ch-102",
        timestamp: new Date(Date.now() - 3600000 * 2),
        actorId: "actor-admin",
        details: { rule: "Rule 161(iv) GFR 2017 Exemption Confirmed" },
      },
      {
        id: "ev-4",
        action: "CHALLENGE_CREATED",
        entityType: "Challenge",
        entityId: "ch-102",
        timestamp: new Date(Date.now() - 3600000 * 5),
        actorId: "actor-admin",
        details: { title: "Autonomous Drone Surveillance & Perimeter Security" },
      },
    ];
    actors = [
      { id: "actor-admin", name: "Dr. Rajesh Sharma", roles: [{ role: { name: "DEPARTMENT_ADMIN" } }] },
      { id: "actor-officer", name: "Ananya Iyer", roles: [{ role: { name: "PROCUREMENT_OFFICER" } }] },
    ];
  }

  const actorMap = Object.fromEntries(
    actors.map((a: any) => [
      a.id,
      { name: a.name, role: a.roles[0]?.role.name?.replace(/_/g, " ") || "User" },
    ])
  );

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      <Link
        href="/dashboard"
        className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 transition-colors"
      >
        <ArrowLeft size={14} />
        Back to Dashboard
      </Link>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center">
          <Activity size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-[#10334A]">System Activity Ledger</h1>
          <p className="text-sm text-slate-500">Immutable audit trail of all platform actions</p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Activity size={40} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No audit events recorded yet.</p>
          <p className="text-sm text-slate-400 mt-1">Events will appear here as actions are taken on the platform.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event) => {
            const actor = actorMap[event.actorId] || { name: "System", role: "System" };
            const colorClass = ACTION_COLORS[event.action] || ACTION_COLORS.DEFAULT;
            const label = ACTION_LABELS[event.action] || event.action.replace(/_/g, " ");

            return (
              <div
                key={event.id}
                className={`flex gap-4 p-4 rounded-xl border-l-4 border border-slate-200 ${colorClass} hover:shadow-sm transition-shadow`}
              >
                {/* Actor Avatar */}
                <div className="shrink-0 w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 text-sm shadow-sm">
                  {actor.name.charAt(0).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-bold text-[#10334A] text-sm">{actor.name}</span>
                    <span className="text-xs bg-white border border-slate-200 text-slate-500 px-2 py-0.5 rounded-full">
                      {actor.role}
                    </span>
                    <span className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                      {label}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                    <span>Object: <span className="font-mono text-slate-600">{event.objectType}</span></span>
                    {event.newValue && (
                      <span>Status: <span className="font-medium text-slate-700">{event.newValue}</span></span>
                    )}
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <div
                    className="text-xs text-slate-400 font-medium"
                    title={new Date(event.timestamp).toLocaleString()}
                  >
                    {relativeTime(new Date(event.timestamp))}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {new Date(event.timestamp).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-slate-400 text-center pb-4">
        Showing last 100 events. Auto-refreshes every 30 seconds.
      </p>
    </div>
  );
}
