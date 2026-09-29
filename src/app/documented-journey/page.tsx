import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";

export const metadata = {
  title: "Documented Journey from Choosing Problem to Right Now and What's Next | Udyam Sandhi",
  description: "Documented journey from choosing problem to right now and what's next.",
};

export default function DocumentedJourneyPage() {
  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#1C1B18] font-sans flex flex-col">
      {/* Responsive Header: On small screens, just the logo */}
      <header className="border-b border-black/[0.06] bg-white/70 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <Link 
            href="/" 
            className="hidden sm:inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft size={15} />
            <span>Back to Platform</span>
          </Link>

          <div className="flex items-center justify-center sm:justify-end w-full sm:w-auto">
            <Link href="/" className="hover:opacity-90 transition-opacity">
              <Logo withText={true} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12">
        <article className="prose prose-slate max-w-none">
          {/* Document Title */}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#10334A] tracking-tight mb-8 border-b border-slate-200 pb-4">
            Documented Journey from Choosing Problem to Right Now and What&apos;s Next
          </h1>

          {/* Empty Content Canvas (Ready for your text) */}
          <div className="min-h-[500px] rounded-2xl border border-dashed border-slate-200 bg-white/50 p-8">
            {/* Intentionally left blank for upcoming documentation */}
          </div>
        </article>
      </main>
    </div>
  );
}
