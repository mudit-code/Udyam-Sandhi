import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { Logo } from "@/components/Logo";

export default async function PublicChallengesPage() {
  const challenges = await prisma.challenge.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
    include: { department: true }
  });

  return (
    <div className="min-h-screen bg-[#F6EFE9] font-sans flex flex-col">
      <header className="border-b border-black/[0.04] bg-[#F6EFE9]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <Logo withText={true} className="w-8 h-8 sm:w-10 sm:h-10" />
          </Link>
          <nav className="flex items-center space-x-2 sm:space-x-4">
            <Link href="/challenges" className="text-sm font-bold text-orange-600 px-2 py-1.5 border-b-2 border-orange-600">
              Challenges
            </Link>
            <Link href="/login" className="text-sm font-bold text-slate-600 hover:text-orange-600 transition-colors px-2 py-1.5">
              Log In
            </Link>
            <Link href="/register" className="text-sm font-bold bg-orange-600 text-white px-6 py-2.5 rounded-full hover:bg-orange-700 transition-all shadow-xs">
              Sign Up
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
        {/* Top-Left Back Button */}
        <div className="mb-6 sm:mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-slate-200/80 bg-white/80 hover:bg-white text-slate-600 hover:text-orange-600 text-sm font-bold shadow-2xs hover:shadow-xs hover:border-orange-300 transition-all group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform text-slate-500 group-hover:text-orange-600" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-[#10334A] mb-4">Innovation Challenges</h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-lg">
            Discover active government problem statements and submit your startup's solution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((challenge) => (
            <Link key={challenge.id} href={`/challenges/${challenge.id}`} className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:border-orange-300 transition-all flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                  <Search size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">{challenge.domain}</div>
                  <div className="text-sm font-semibold text-[#10334A]">{challenge.department?.name || 'Government Department'}</div>
                </div>
              </div>
              <h2 className="text-xl font-bold text-[#10334A] group-hover:text-orange-600 transition-colors mb-3 line-clamp-2">
                {challenge.title}
              </h2>
              <p className="text-slate-500 text-sm line-clamp-3 mb-6 flex-1">
                {challenge.problemDescription || challenge.problemBackground}
              </p>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                <div className="text-sm font-bold text-[#10334A]">
                  {challenge.budgetCeiling ? `₹${challenge.budgetCeiling.toLocaleString('en-IN')}` : 'Open Budget'}
                </div>
                <div className="flex items-center text-orange-600 text-sm font-bold group-hover:translate-x-1 transition-transform">
                  View Details <ArrowRight size={16} className="ml-1" />
                </div>
              </div>
            </Link>
          ))}
          {challenges.length === 0 && (
            <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-200">
              <div className="text-slate-400 mb-2">No active challenges available right now.</div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
