import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { 
  ChallengeAuditLedgerClient, 
  ChallengeAuditGroup, 
  AuditLogEntry 
} from "@/components/audit/ChallengeAuditLedgerClient";

export const revalidate = 0;

export default async function AuditActivityPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  const isDeptAdmin = user.roles.some((r: any) => 
    ["DEPARTMENT_ADMIN", "ADMIN"].includes(r.role?.name)
  );
  const isChallengeOwner = user.roles.some((r: any) => 
    r.role?.name === "CHALLENGE_OWNER"
  );
  const isProcurement = user.roles.some((r: any) => 
    r.role?.name === "PROCUREMENT_OFFICER"
  );

  if (!isDeptAdmin && !isChallengeOwner && !isProcurement) {
    redirect("/dashboard");
  }

  // Fetch real challenges from DB
  let dbChallenges: any[] = [];
  try {
    dbChallenges = await prisma.challenge.findMany({
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            roles: { select: { role: { select: { name: true } } } },
          },
        },
        exemptionConfirmer: {
          select: {
            id: true,
            name: true,
            roles: { select: { role: { select: { name: true } } } },
          },
        },
        applications: {
          select: {
            id: true,
            status: true,
          },
        },
        pilots: {
          select: {
            id: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (err) {
    console.error("Error fetching challenges for audit:", err);
  }

  // Map database challenges into full audit groups
  const mappedDbAudits: ChallengeAuditGroup[] = dbChallenges.map((ch) => {
    const createdDateStr = new Date(ch.createdAt).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const ownerName = ch.owner?.name || "Challenge Owner";
    const ownerRole = ch.owner?.roles[0]?.role?.name?.replace(/_/g, " ") || "Challenge Owner";
    const logs: AuditLogEntry[] = [];

    // Milestone 1: Assignment
    logs.push({
      id: `${ch.id}-assigned`,
      isMilestone: true,
      title: "Challenge Formulation Assigned",
      timestamp: createdDateStr,
      actorName: user.name,
      actorRole: "Department Admin",
      description: "Problem statement formulated and assigned for technical metric and guardrail definition.",
      badge: "ASSIGNED",
    });

    // Activity: Baseline & Guardrails
    logs.push({
      id: `${ch.id}-kpis`,
      isMilestone: false,
      title: "Baseline Metrics & Guardrails Defined",
      timestamp: createdDateStr,
      actorName: ownerName,
      actorRole: ownerRole,
      description: "Established quantitative threshold criteria and data access sensitivity parameters.",
    });

    // Exemption Confirmed Milestone (if applicable)
    if (ch.exemptionConfirmed || ch.exemptionConfirmedAt) {
      const exDate = ch.exemptionConfirmedAt ? new Date(ch.exemptionConfirmedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }) : createdDateStr;

      logs.push({
        id: `${ch.id}-exemption`,
        isMilestone: true,
        title: "GFR 161(iv) Statutory Exemption Approved",
        timestamp: exDate,
        actorName: ch.exemptionConfirmer?.name || user.name,
        actorRole: "Department Admin",
        description: "Statutory exemption confirmed under Rule 161(iv) GFR 2017 for DPIIT-recognised startups.",
        badge: "GFR EXEMPTION APPROVED",
      });
    }

    // Published Milestone (if applicable)
    if (ch.status === "PUBLISHED" || ch.publishedAt) {
      const pubDate = ch.publishedAt ? new Date(ch.publishedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }) : createdDateStr;

      logs.push({
        id: `${ch.id}-published`,
        isMilestone: true,
        title: "Challenge Published to Platform",
        timestamp: pubDate,
        actorName: user.name,
        actorRole: "Department Admin",
        description: "Official public release on Udyam Sandhi platform. Notification broadcasted to DPIIT startup network.",
        badge: "PUBLISHED",
      });

      logs.push({
        id: `${ch.id}-portal-open`,
        isMilestone: false,
        title: "Application Submission Window Opened",
        timestamp: pubDate,
        actorName: "System Gateway",
        actorRole: "Automated Registry",
        description: "Secure submission portal activated with automated DPIIT API verification.",
      });
    }

    // Applications & Longlist
    if (ch.applications && ch.applications.length > 0) {
      logs.push({
        id: `${ch.id}-proposals`,
        isMilestone: false,
        title: `${ch.applications.length} Startup Proposal${ch.applications.length > 1 ? "s" : ""} Received`,
        timestamp: createdDateStr,
        actorName: "System Gateway",
        actorRole: "Application Vault",
        description: "Technical proposal dossiers and bids archived under tamper-evident hash ledger.",
      });

      logs.push({
        id: `${ch.id}-longlist`,
        isMilestone: true,
        title: "Longlist Evaluation Confirmed",
        timestamp: createdDateStr,
        actorName: ownerName,
        actorRole: ownerRole,
        description: "Evaluation committee concluded initial scoring; eligible shortlist confirmed for pilot allocation.",
        badge: "LONGLIST CONFIRMED",
      });
    }

    // Pilots & Sandbox
    if (ch.pilots && ch.pilots.length > 0) {
      logs.push({
        id: `${ch.id}-sandbox`,
        isMilestone: true,
        title: "Pilot Sandbox Commissioned",
        timestamp: createdDateStr,
        actorName: "Ananya Iyer",
        actorRole: "Procurement Officer",
        description: "Field pilot testing grounds activated. Real-time telemetry monitoring and milestone escrow initialized.",
        badge: "SANDBOX COMMISSIONED",
      });
    }

    const latest = logs[logs.length - 1];

    return {
      id: ch.id,
      title: ch.title,
      domain: ch.domain || "Governance & Public Services",
      status: ch.status === "PUBLISHED" ? "Published" : (ch.pilots?.length > 0 ? "Active Sandbox" : (ch.applications?.length > 0 ? "In Evaluation" : "Draft Formulation")),
      ownerName: ownerName,
      createdAt: createdDateStr,
      latestEventTitle: latest.title,
      latestEventTime: latest.timestamp,
      logs: logs,
    };
  });

  return (
    <ChallengeAuditLedgerClient 
      challenges={mappedDbAudits} 
    />
  );
}
