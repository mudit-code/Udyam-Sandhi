import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { PublicChallengesClient } from "./PublicChallengesClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PublicChallengesPage() {
  const challenges = await prisma.challenge.findMany({
    where: {
      status: { in: ["PUBLISHED", "published", "Published"] }
    },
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

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full flex flex-col space-y-6">
        {/* Top-Left Back Button */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-slate-200/80 bg-white/80 hover:bg-white text-slate-600 hover:text-orange-600 text-sm font-bold shadow-2xs hover:shadow-xs hover:border-orange-300 transition-all group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform text-slate-500 group-hover:text-orange-600" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Page Title & Overview */}
        <div className="text-center sm:text-left flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 pb-2 border-b border-slate-200/60">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10334A] tracking-tight flex items-center gap-3">
              <span>Innovation Challenges</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 shadow-2xs font-mono">
                {challenges.length}
              </span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-1">
              Discover active government problem statements and submit your startup&apos;s solution.
            </p>
          </div>
        </div>

        {/* Tabular Challenge List View */}
        <PublicChallengesClient challenges={challenges} />
      </main>
    </div>
  );
}
