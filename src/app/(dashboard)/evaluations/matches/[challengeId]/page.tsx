import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Zap, BadgeCheck, Shield, TrendingUp } from "lucide-react";
import { computeMatchScore } from "@/lib/match-engine";

export default async function SmartShortlistPage({
  params,
}: {
  params: Promise<{ challengeId: string }>;
}) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  const isAllowed = user.roles.some((r: any) =>
    ["CHALLENGE_OWNER", "DEPARTMENT_ADMIN"].includes(r.role.name)
  );
  if (!isAllowed) redirect("/dashboard");

  let challenge: any = null;
  let applications: any[] = [];

  try {
    challenge = await prisma.challenge.findUnique({
      where: { id: resolvedParams.challengeId },
      include: { department: true },
    });
    if (challenge) {
      applications = await prisma.application.findMany({
        where: { challengeId: resolvedParams.challengeId },
        include: {
          startup: true,
          pilots: { include: { verifiedRecord: true } },
        },
      });
    }
  } catch (e) {
    // DB offline fallback
  }

  if (!challenge) {
    challenge = {
      id: resolvedParams.challengeId,
      title: "Autonomous Drone Surveillance & Perimeter Security",
      domain: "Defence & Aerospace",
      targetTrl: 7,
      keywords: ["drone", "robotics", "surveillance", "edge ai"],
      department: { name: "Ministry of Home Affairs" },
    };
    applications = [
      {
        id: "app-1",
        startup: {
          id: "s-1",
          name: "Garuda Aerospace Pvt Ltd",
          sector: "DEFENCE_AND_AEROSPACE",
          trlLevel: 7,
          dpiitRecognized: true,
          technologyTags: ["Drone", "Computer Vision", "Surveillance"],
        },
        pilots: [{ verifiedRecord: { validationScore: 94 } }],
      },
      {
        id: "app-2",
        startup: {
          id: "s-2",
          name: "UrbanMobility AI Pvt Ltd",
          sector: "SMART_CITIES_URBAN_INFRASTRUCTURE",
          trlLevel: 6,
          dpiitRecognized: true,
          technologyTags: ["Edge AI", "Computer Vision"],
        },
        pilots: [],
      },
    ];
  }

  // Compute match scores for each startup
  const results = applications.map((app) => {
    const vprCount = app.pilots.filter((p: any) => p.verifiedRecord).length;
    return {
      application: app,
      match: computeMatchScore(challenge, app.startup, vprCount),
    };
  });

  // Sort by score descending
  results.sort((a, b) => b.match.totalScore - a.match.totalScore);

  function scoreBarColor(score: number) {
    if (score >= 75) return "bg-green-500";
    if (score >= 50) return "bg-yellow-500";
    if (score >= 25) return "bg-orange-400";
    return "bg-red-400";
  }

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      <Link
        href="/evaluations"
        className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 transition-colors"
      >
        <ArrowLeft size={14} /> Back to Evaluations
      </Link>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
          <Zap size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-[#10334A]">AI Smart Shortlist</h1>
          <p className="text-sm text-slate-500">{challenge.title} — {challenge.department.name}</p>
        </div>
      </div>

      {/* Scoring Legend */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-wrap gap-4 text-xs font-bold">
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500 inline-block" /> 75+ : Strong Match</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-yellow-500 inline-block" /> 50-74 : Good Match</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-orange-400 inline-block" /> 25-49 : Partial Match</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-400 inline-block" /> &lt;25 : Weak Match</div>
        <div className="ml-auto text-slate-400 font-normal">Score = Domain(30) + TRL(25) + GFR(20) + Tags(15) + VPR(10)</div>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Zap size={40} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No applications received for this challenge yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {results.map(({ application, match }, idx) => (
            <div
              key={application.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Header */}
              <div className="p-5 flex items-start gap-4">
                {/* Rank badge */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-white shrink-0 ${
                  idx === 0 ? "bg-yellow-500" : idx === 1 ? "bg-slate-400" : idx === 2 ? "bg-amber-700" : "bg-slate-300"
                }`}>
                  #{idx + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h2 className="font-extrabold text-[#10334A] text-lg">{match.startupName}</h2>
                    {match.dpiitVerified && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                        <BadgeCheck size={12} /> DPIIT Verified
                      </span>
                    )}
                    {application.startup.trlLevel && (
                      <span className="text-xs font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">
                        TRL {application.startup.trlLevel}
                      </span>
                    )}
                  </div>

                  {/* Score bar */}
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-3 rounded-full transition-all ${scoreBarColor(match.totalScore)}`}
                        style={{ width: `${match.totalScore}%` }}
                      />
                    </div>
                    <span className={`text-xl font-extrabold w-14 text-right ${
                      match.totalScore >= 75 ? "text-green-700" :
                      match.totalScore >= 50 ? "text-yellow-700" :
                      match.totalScore >= 25 ? "text-orange-600" : "text-red-600"
                    }`}>
                      {match.totalScore}%
                    </span>
                  </div>

                  {/* Score breakdown chips */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">Domain {match.breakdown.domainMatch}/30</span>
                    <span className="text-xs bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full">TRL {match.breakdown.trlFit}/25</span>
                    <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">GFR {match.breakdown.gfrFit}/20</span>
                    <span className="text-xs bg-slate-50 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full">Tags {match.breakdown.tagOverlap}/15</span>
                    <span className="text-xs bg-teal-50 text-teal-700 border border-teal-200 px-2 py-0.5 rounded-full">VPR {match.breakdown.experienceBonus}/10</span>
                  </div>
                </div>
              </div>

              {/* Explanation bullets */}
              <div className="px-5 pb-5 border-t border-slate-100 pt-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Explainable AI Reasoning</p>
                <ul className="space-y-1">
                  {match.explanation.map((exp, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                      <TrendingUp size={14} className="shrink-0 mt-0.5 text-indigo-400" />
                      {exp}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
