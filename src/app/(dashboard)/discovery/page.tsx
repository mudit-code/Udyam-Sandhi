import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { IndianRupee, Tag, Compass, CheckCircle2, FileEdit, CircleDot } from "lucide-react";

export default async function DiscoveryPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const challenges = await prisma.challenge.findMany({
    where: { status: 'PUBLISHED' },
    include: { department: true }
  });

  let userApplications: any[] = [];
  if (user.startupId) {
    userApplications = await prisma.application.findMany({
      where: { startupId: user.startupId },
      select: { challengeId: true, status: true }
    });
  }

  const appStatusMap = new Map(userApplications.map(a => [a.challengeId, a.status]));

  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

  const getApplicationBadge = (challenge: any) => {
    const status = appStatusMap.get(challenge.id);
    const isClosed = challenge.applicationsCloseAt && new Date(challenge.applicationsCloseAt) < new Date();

    if (!status) {
      if (isClosed && !isDemo) {
        return {
          label: "Closed",
          className: "bg-slate-100 text-slate-500 border-slate-200",
          icon: <CircleDot size={12} className="text-slate-400" />
        };
      }
      return {
        label: "Not Applied",
        className: "bg-slate-100 text-slate-600 border-slate-200",
        icon: <CircleDot size={12} className="text-slate-400" />
      };
    }

    if (status === "DRAFT") {
      return {
        label: "Draft",
        className: "bg-amber-50 text-amber-700 border-amber-200",
        icon: <FileEdit size={12} className="text-amber-600" />
      };
    }

    return {
      label: "Applied",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: <CheckCircle2 size={12} className="text-emerald-600" />
    };
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-indigo-900 to-indigo-700 p-8 rounded-3xl shadow-lg text-white">
        <div className="mb-4 md:mb-0">
          <h1 className="text-3xl font-bold flex items-center space-x-3">
            <Compass size={28} className="text-indigo-300" />
            <span>Challenge Discovery</span>
          </h1>
          <p className="text-indigo-200 mt-2 ml-10 text-lg">Discover and apply to published government problem statements.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {challenges.length === 0 && (
          <div className="col-span-full p-12 text-center text-slate-400 bg-white border border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center">
            <Compass size={48} className="mb-4 opacity-50 text-indigo-400" />
            <p className="text-lg font-medium text-slate-600">No active challenges</p>
            <p className="text-sm">There are no published challenges available at the moment. Please check back later.</p>
          </div>
        )}

        {challenges.map((challenge) => {
          const badge = getApplicationBadge(challenge);

          return (
            <Link key={challenge.id} href={`/discovery/${challenge.id}`} className="group block h-full">
              <div className="border border-slate-200 rounded-2xl p-6 bg-white hover:shadow-xl hover:border-indigo-300 transition-all h-full flex flex-col relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-blue-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
                
                {/* Header row with Department name and Application Status Badge */}
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center space-x-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0"></span>
                    <span className="truncate">{challenge.department.name}</span>
                  </div>

                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border shrink-0 ${badge.className}`}>
                    {badge.icon}
                    <span>{badge.label}</span>
                  </span>
                </div>
                
                <h2 className="text-xl font-bold mb-3 text-slate-900 group-hover:text-indigo-700 transition-colors leading-tight">{challenge.title}</h2>
                <p className="text-sm text-slate-500 mb-6 line-clamp-3 leading-relaxed flex-1">
                  {challenge.problemDescription || challenge.problemBackground}
                </p>
                
                <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap gap-2 text-xs font-medium">
                  <span className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg flex items-center space-x-1 font-semibold">
                    <IndianRupee size={14} className="text-slate-500" />
                    <span>{challenge.budgetCeiling ? challenge.budgetCeiling.toLocaleString('en-IN') : 'TBD'}</span>
                  </span>
                  {(challenge.areaTags && challenge.areaTags.length > 0 ? challenge.areaTags : [challenge.domain || 'General']).map((tag: any, i: number) => (
                    <span key={i} className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg flex items-center space-x-1">
                      <Tag size={12} className="text-indigo-500" />
                      <span>{String(tag)}</span>
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
