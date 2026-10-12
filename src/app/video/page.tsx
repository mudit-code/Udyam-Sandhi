import Link from "next/link";
import { ArrowLeft, Play, Video } from "lucide-react";
import { Logo } from "@/components/Logo";

export const metadata = {
  title: "Demo Video | Udyam Sandhi",
  description: "Platform demonstration video announcement for Udyam Sandhi.",
};

export default function VideoPage() {
  return (
    <div className="min-h-screen bg-[#FBF8F5] text-[#10334A] flex flex-col">
      {/* Header matching dashboard top bar */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-orange-600"
          >
            <ArrowLeft size={16} />
            <span>Back to Platform</span>
          </Link>

          <Link href="/">
            <Logo withText={true} className="w-8 h-8" />
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-8 space-y-6">
        
        {/* Main Card styled like current forms and cards */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Platform Demonstration
              </h3>
              <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] mt-1">
                Udyam Sandhi Walkthrough
              </h1>
            </div>

            <span className="self-start sm:self-center px-3 py-1 bg-orange-50 text-orange-700 text-xs rounded-lg font-bold border border-orange-100">
              Announcement
            </span>
          </div>

          {/* Minimal Video Placeholder Card */}
          <div className="w-full aspect-video rounded-xl bg-[#10334A] border border-[#184561] flex flex-col justify-between p-4 sm:p-6 text-white">
            
            {/* Top file indicator */}
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1.5">
                <Video size={14} className="text-orange-400" />
                <span>demo-walkthrough.mp4</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-white/10 text-slate-300 text-[11px]">
                00:00
              </span>
            </div>

            {/* Static Center Play Icon & Announcement */}
            <div className="flex flex-col items-center justify-center text-center my-auto space-y-3 px-4">
              <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white">
                <Play size={22} className="ml-0.5 fill-white text-white" />
              </div>
              <div className="space-y-1">
                <div className="text-base sm:text-lg font-bold text-white">
                  Demo Video Will Be Available Shortly
                </div>
                <div className="text-xs sm:text-sm text-slate-300">
                  Thank you for your time.
                </div>
              </div>
            </div>

            {/* Static Minimal Video Timeline / Bar */}
            <div className="space-y-1.5">
              <div className="w-full bg-white/15 h-1.5 rounded-full overflow-hidden">
                <div className="bg-orange-500 h-full w-0"></div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>00:00</span>
                <span>--:--</span>
              </div>
            </div>

          </div>

          {/* Card Footer / Form Action Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <span className="text-xs text-slate-500 font-medium">
              Smart India Hackathon 2026 · Problem Statement SIH_26136
            </span>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <Link
                href="/"
                className="w-full sm:w-auto text-center px-4 py-2 bg-white text-slate-700 text-xs font-bold rounded-lg border border-slate-200 hover:bg-slate-50"
              >
                Back to Home
              </Link>
              <Link
                href="/dashboard"
                className="w-full sm:w-auto text-center px-4 py-2 bg-[#10334A] text-white text-xs font-bold rounded-lg hover:bg-[#184561]"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
