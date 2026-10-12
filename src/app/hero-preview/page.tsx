import UdyamSandhiHero from "@/components/UdyamSandhiHero";
import Link from "next/link";
import { ArrowLeft, Sparkles, RefreshCw } from "lucide-react";

export const metadata = {
  title: "Hero Animation Preview | Udyam Sandhi",
  description: "Preview of Udyam Sandhi procurement pipeline hero animation built with Framer Motion",
};

export default function HeroPreviewPage() {
  return (
    <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-start p-6 md:p-12">
      <div className="w-full max-w-5xl space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-4 rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors px-3 py-1.5 rounded-lg hover:bg-stone-100"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
            <span className="text-stone-300">|</span>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h1 className="text-lg font-semibold text-stone-900">
                Udyam Sandhi Hero Animation Preview
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Framer Motion Active</span>
          </div>
        </div>

        {/* Hero Component Display */}
        <div className="overflow-hidden rounded-2xl shadow-xl border border-stone-200 bg-[#F7F6F1]">
          <UdyamSandhiHero />
        </div>

        {/* Animation Legend & Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[#4A6B74]" />
              <h3 className="font-semibold text-stone-800 text-sm">Government Demand</h3>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Teal circle anchored on the left represents government requirements and procurement problem statements moving into alignment.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[#F49D4F]" />
              <h3 className="font-semibold text-stone-800 text-sm">Startup Solutions</h3>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Orange particles representing competing startup innovations flow through the pipeline, where rigorous testing selects the top pilot.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[#395259]" />
              <h3 className="font-semibold text-stone-800 text-sm">Sandhi / Convergence</h3>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Winning solution intersects with government demand in the center, forging the Udyam Sandhi emblem & successful procurement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
