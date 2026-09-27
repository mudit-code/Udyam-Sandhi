import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Rocket, IndianRupee, Tag, Compass } from "lucide-react";

export default async function DiscoveryPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  // Any authenticated user can potentially view discovery, but we target Startups
  const challenges = await prisma.challenge.findMany({
    where: { status: 'PUBLISHED' },
    include: { department: true }
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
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
        {challenges.map((challenge) => (
          <Link key={challenge.id} href={`/discovery/${challenge.id}`} className="group block h-full">
            <div className="border border-slate-200 rounded-2xl p-6 bg-white hover:shadow-xl hover:border-indigo-300 transition-all h-full flex flex-col relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-blue-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
              
              <div className="text-xs font-bold text-indigo-600 mb-3 uppercase tracking-wider flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                <span>{challenge.department.name}</span>
              </div>
              
              <h2 className="text-xl font-bold mb-3 text-slate-900 group-hover:text-indigo-700 transition-colors leading-tight">{challenge.title}</h2>
              <p className="text-sm text-slate-500 mb-6 line-clamp-3 leading-relaxed flex-1">
                {challenge.problemBackground}
              </p>
              
              <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap gap-2 text-xs font-medium">
                <span className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg flex items-center space-x-1">
                  <IndianRupee size={14} className="text-slate-500" />
                  <span>{challenge.budgetCeiling ? challenge.budgetCeiling.toLocaleString() : 'TBD'}</span>
                </span>
                <span className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg flex items-center space-x-1">
                  <Tag size={14} className="text-indigo-500" />
                  <span>{challenge.domain}</span>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
