import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, GitCompare, BadgeCheck, Shield } from "lucide-react";
import { TableRefreshButton } from "@/components/TableRefreshButton";

export const dynamic = "force-dynamic";

export default async function CompareStartupsPage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const resolvedSearch = await searchParams;
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  const isAllowed = user.roles.some((r: any) =>
    ["CHALLENGE_OWNER", "DEPARTMENT_ADMIN", "PILOT_MANAGER"].includes(r.role.name)
  );
  if (!isAllowed) redirect("/evaluations");

  const rawIds = resolvedSearch.ids || "";
  const startupIds = rawIds
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (startupIds.length < 2) redirect("/evaluations");

  let startups: any[] = [];
  try {
    startups = await prisma.startup.findMany({
      where: { id: { in: startupIds } },
      include: {
        applications: {
          include: {
            evaluations: {
              include: {
                scores: { include: { criterion: true } },
              },
            },
            challenge: { include: { evaluationCriteria: true } },
            pilots: { include: { verifiedRecord: true } },
          },
        },
      },
    });
  } catch (error) {
    startups = [
      {
        id: "demo-startup-1",
        name: "UrbanMobility AI Pvt Ltd",
        sector: "SMART_CITIES_URBAN_INFRASTRUCTURE",
        trlLevel: 7,
        dpiitRegNumber: "DPIIT-87612",
        dpiitRecognized: true,
        womenLed: false,
        scStLed: false,
        incorporationDate: new Date("2021-04-15"),
        applications: [
          {
            challenge: { title: "Smart City Traffic AI Optimization", evaluationCriteria: [] },
            evaluations: [{ submitted: true, conflictDeclared: false, scores: [] }],
            pilots: [{ verifiedRecord: { validationScore: 91 } }],
          },
        ],
      },
      {
        id: "demo-startup-2",
        name: "TrafficPulse Analytics",
        sector: "SMART_CITIES_URBAN_INFRASTRUCTURE",
        trlLevel: 8,
        dpiitRegNumber: "DPIIT-54210",
        dpiitRecognized: true,
        womenLed: true,
        scStLed: false,
        incorporationDate: new Date("2020-08-20"),
        applications: [
          {
            challenge: { title: "Smart City Traffic AI Optimization", evaluationCriteria: [] },
            evaluations: [{ submitted: true, conflictDeclared: false, scores: [] }],
            pilots: [],
          },
        ],
      },
    ];
  }

  // Helper: compute aggregate tech score for a startup across its evaluations
  function aggregateScore(startup: typeof startups[0]): number {
    const allScores: number[] = [];
    for (const app of startup.applications) {
      for (const evalAssn of app.evaluations) {
        if (!evalAssn.submitted || evalAssn.conflictDeclared) continue;
        let totalWeight = 0;
        let weightedScore = 0;
        for (const s of evalAssn.scores) {
          weightedScore += (s.score / 100) * s.criterion.weight;
          totalWeight += s.criterion.weight;
        }
        if (totalWeight > 0) allScores.push((weightedScore / totalWeight) * 100);
      }
    }
    if (allScores.length === 0) return 0;
    return Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length);
  }

  function getVprCount(startup: typeof startups[0]): number {
    return startup.applications.filter((a: any) =>
      a.pilots.some((p: any) => p.verifiedRecord)
    ).length;
  }

  const scoreColorClass = (score: number) =>
    score >= 75 ? "text-green-700 bg-green-50 border-green-200" :
    score >= 50 ? "text-yellow-700 bg-yellow-50 border-yellow-200" :
    score > 0 ? "text-red-700 bg-red-50 border-red-200" :
    "text-slate-500 bg-slate-50 border-slate-200";

  // Collect all unique criterion names across all startups
  const allCriteriaNames = new Set<string>();
  for (const s of startups) {
    for (const app of s.applications) {
      for (const evalAssn of app.evaluations) {
        for (const score of evalAssn.scores) {
          allCriteriaNames.add(score.criterion.name);
        }
      }
    }
  }

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      <Link
        href="/evaluations"
        className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 transition-colors"
      >
        <ArrowLeft size={14} /> Back to Evaluations
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
            <GitCompare size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#10334A]">Startup Proposal Comparison</h1>
            <p className="text-sm text-slate-500">Side-by-side evaluation of {startups.length} competing startups</p>
          </div>
        </div>
        <TableRefreshButton title="Fetch latest comparison data" />
      </div>

      {startups.length < 2 ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center">
          <p className="text-amber-700 font-medium">Not enough startup data found for comparison.</p>
          <Link href="/evaluations" className="text-sm text-blue-600 underline mt-2 block">Go back to Evaluations</Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse">
            <thead>
              <tr>
                <th className="p-4 text-left text-sm font-bold text-slate-500 bg-slate-100 rounded-tl-xl w-48">
                  Parameter
                </th>
                {startups.map((s) => (
                  <th key={s.id} className="p-4 text-center bg-indigo-50 border-b-2 border-indigo-300">
                    <div className="font-extrabold text-[#10334A] text-base">{s.name}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {s.dpiitNumber ? (
                        <span className="inline-flex items-center gap-1 text-green-600 font-bold">
                          <BadgeCheck size={12} /> DPIIT Verified
                        </span>
                      ) : (
                        <span className="text-slate-400">No DPIIT Number</span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Domain & Sector */}
              <tr className="border-t border-slate-100">
                <td className="p-4 text-sm font-bold text-slate-600 bg-slate-50">Domain / Sector Tags</td>
                {startups.map((s: any) => {
                  const tags: string[] = s.sectorTags || [];
                  return (
                    <td key={s.id} className="p-4 text-center">
                      <div className="flex flex-wrap justify-center gap-1">
                        {tags.slice(0, 3).map((tag: string) => (
                          <span key={tag} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-medium">
                            {tag}
                          </span>
                        ))}
                        {tags.length === 0 && <span className="text-xs text-slate-400 italic">Not specified</span>}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Technology Tags */}
              <tr className="border-t border-slate-100 bg-slate-50/50">
                <td className="p-4 text-sm font-bold text-slate-600 bg-slate-50">Technology Stack</td>
                {startups.map((s: any) => {
                  const tech: string[] = s.technologyTags || [];
                  return (
                    <td key={s.id} className="p-4 text-center">
                      <div className="flex flex-wrap justify-center gap-1">
                        {tech.slice(0, 4).map((tag: string) => (
                          <span key={tag} className="text-xs bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full font-medium">
                            {tag}
                          </span>
                        ))}
                        {tech.length === 0 && <span className="text-xs text-slate-400 italic">Not specified</span>}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Aggregate Tech Score */}
              <tr className="border-t border-slate-100">
                <td className="p-4 text-sm font-bold text-slate-600 bg-slate-50">Aggregate Tech Score</td>
                {startups.map((s) => {
                  const score = aggregateScore(s);
                  return (
                    <td key={s.id} className="p-4 text-center">
                      <span className={`px-4 py-1.5 rounded-xl text-xl font-extrabold border ${scoreColorClass(score)}`}>
                        {score > 0 ? `${score}/100` : "Not Scored"}
                      </span>
                    </td>
                  );
                })}
              </tr>

              {/* DPIIT */}
              <tr className="border-t border-slate-100 bg-slate-50/50">
                <td className="p-4 text-sm font-bold text-slate-600 bg-slate-50">GFR 170/173 Eligibility</td>
                {startups.map((s) => (
                  <td key={s.id} className="p-4 text-center">
                    {s.dpiitNumber ? (
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-green-700 bg-green-50 border border-green-200 px-3 py-1 rounded-xl">
                        <Shield size={14} /> Eligible
                      </span>
                    ) : (
                      <span className="text-sm font-bold text-slate-400 bg-slate-50 border border-slate-200 px-3 py-1 rounded-xl">
                        Check Required
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Past VPRs */}
              <tr className="border-t border-slate-100">
                <td className="p-4 text-sm font-bold text-slate-600 bg-slate-50">Past Verified Pilots (VPRs)</td>
                {startups.map((s) => {
                  const vprCount = getVprCount(s);
                  return (
                    <td key={s.id} className="p-4 text-center">
                      <span className={`text-xl font-extrabold ${vprCount > 0 ? "text-teal-700" : "text-slate-400"}`}>
                        {vprCount}
                      </span>
                      <div className="text-xs text-slate-500 mt-0.5">verified pilot{vprCount !== 1 ? "s" : ""}</div>
                    </td>
                  );
                })}
              </tr>

              {/* Relevant Experience */}
              <tr className="border-t border-slate-100 bg-slate-50/50">
                <td className="p-4 text-sm font-bold text-slate-600 bg-slate-50">Relevant Experience</td>
                {startups.map((s) => (
                  <td key={s.id} className="p-4 text-sm text-slate-600 text-center">
                    {s.relevantExperience ? (
                      <p className="text-xs leading-relaxed line-clamp-3 text-left">
                        {s.relevantExperience}
                      </p>
                    ) : (
                      <span className="text-xs italic text-slate-400">Not provided</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Per-Criterion Breakdown */}
              {[...allCriteriaNames].map((critName) => (
                <tr key={critName} className="border-t border-slate-100">
                  <td className="p-4 text-sm font-bold text-slate-600 bg-slate-50">{critName}</td>
                  {startups.map((s) => {
                    let critScore: number | null = null;
                    for (const app of s.applications) {
                      for (const evalAssn of app.evaluations) {
                        if (!evalAssn.submitted) continue;
                        const found = evalAssn.scores.find((sc: any) => sc.criterion.name === critName);
                        if (found) { critScore = found.score; break; }
                      }
                      if (critScore !== null) break;
                    }
                    return (
                      <td key={s.id} className="p-4 text-center">
                        {critScore !== null ? (
                          <span className={`font-extrabold text-lg ${scoreColorClass(critScore)} px-3 py-1 rounded-xl border`}>
                            {critScore}/100
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400 italic">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
