import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ChallengeDetailView } from "@/components/ChallengeDetailView";
import { sanitizeChallengeForViewer } from "@/lib/challengeValidation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PublicChallengeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const rawChallenge = await prisma.challenge.findUnique({
    where: { id, status: "PUBLISHED" },
    include: {
      evaluationCriteria: true,
      milestoneTemplates: true,
      guardrails: true,
      department: true
    }
  });

  if (!rawChallenge) {
    notFound();
  }

  // Strip R and A fields for anonymous public visitors
  const challenge = sanitizeChallengeForViewer(rawChallenge, null);

  return (
    <div className="min-h-screen bg-[#F6EFE9] font-sans flex flex-col">
      <header className="border-b border-black/[0.04] bg-[#F6EFE9]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <Logo withText={true} className="w-8 h-8 sm:w-10 sm:h-10" />
          </Link>
          <nav className="flex items-center space-x-2 sm:space-x-4">
            <Link href="/challenges" className="text-sm font-bold text-slate-600 hover:text-orange-600 transition-colors px-2 py-1.5">
              Challenges
            </Link>
            <Link href="/login" className="text-sm font-bold text-slate-600 hover:text-orange-600 transition-colors px-2 py-1.5">
              Log In
            </Link>
            <Link href="/register" className="text-sm font-bold bg-orange-600 text-white px-6 py-2.5 rounded-full hover:bg-orange-700 transition-all shadow-xs">
              Apply Now
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <Link href="/challenges" className="inline-flex items-center text-slate-500 hover:text-orange-600 font-bold text-sm transition-colors">
            <ArrowLeft size={16} className="mr-2" />
            Back to Challenges
          </Link>
        </div>

        <div className="mb-8 flex justify-between items-start">
          <div>
            <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">{challenge.domain}</div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#10334A]">{challenge.title}</h1>
            <p className="text-slate-500 mt-2 font-medium">
              By {challenge.department?.name || 'Government Department'}
            </p>
          </div>
        </div>

        <ChallengeDetailView challenge={challenge} />
        
        <div className="mt-12 text-center bg-white border border-slate-200 p-8 rounded-2xl shadow-sm">
          <h3 className="text-xl font-bold text-[#10334A] mb-3">Ready to solve this challenge?</h3>
          <p className="text-slate-600 mb-6">Register your startup on Udyam Sandhi to submit your application.</p>
          <Link href="/register" className="inline-flex items-center justify-center space-x-2 bg-orange-600 text-white px-8 py-3.5 rounded-full font-bold hover:bg-orange-700 transition-all shadow-lg hover:shadow-orange-600/30">
            <span>Apply for Pilot</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </main>
    </div>
  );
}
