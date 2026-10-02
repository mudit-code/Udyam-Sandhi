import Link from "next/link";
import { ArrowLeft, Play, Layers, ExternalLink, Video, Compass, Sparkles, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";

export const metadata = {
  title: "Platform Demonstration | SIH 2026 Evaluator Desk",
  description: "End-to-end platform demonstration and architecture walkthrough for Udyam Sandhi (SIH 2026 - Problem Statement SIH_26136).",
};

export default function DemoVideoPage() {
  // Toggle this flag or set videoSrc when you upload your video file (e.g. '/demo-video.mp4' or YouTube embed)
  const videoSrc = (process.env.NEXT_PUBLIC_DEMO_VIDEO_URL || null) as string | null; 

  return (
    <div className="min-h-screen bg-[#FBF8F5] text-[#10334A] font-sans flex flex-col selection:bg-orange-500 selection:text-white">
      {/* Responsive Header */}
      <header className="border-b border-black/[0.06] bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-500 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Explore the Platform</span>
          </Link>

          <div className="flex items-center justify-end">
            <Link href="/" className="hover:opacity-90 transition-opacity">
              <Logo withText={true} className="w-8 h-8 sm:w-10 sm:h-10" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Presentation Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 flex flex-col justify-center">
        
        {videoSrc ? (
          <>
            {/* Title & Metadata Header when video is live */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-orange-100 text-[#C75A00] text-[10px] sm:text-xs font-extrabold uppercase px-3 py-1 rounded-full border border-orange-200">
                  <span className="w-2 h-2 rounded-full bg-orange-600 animate-pulse"></span>
                  SIH 2026 · Problem Statement SIH_26136
                </span>
                <span className="bg-slate-100 text-slate-600 text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full">
                  Full Architecture & Lifecycle Demo
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#10334A] tracking-tight">
                Udyam Sandhi — Platform Demonstration & Walkthrough
              </h1>
              <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
                A comprehensive, end-to-end walkthrough demonstrating the 5-role governance lifecycle: from Challenge formulation and DPIIT-exempt Stage A proposals to milestone verification with SHA-256 seals and direct procurement transition.
              </p>
            </div>

            {/* Video Player Canvas */}
            <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#184561] bg-[#10334A] shadow-2xl aspect-video">
              {videoSrc.includes("youtube.com") || videoSrc.includes("youtu.be") ? (
                <iframe
                  src={videoSrc}
                  title="Udyam Sandhi Demo Video"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <video
                  controls
                  className="w-full h-full object-cover"
                  src={videoSrc}
                >
                  Your browser does not support the video tag.
                </video>
              )}
            </div>

            {/* Video Chapters / Walkthrough Segments Breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg sm:text-xl font-extrabold text-[#10334A] flex items-center gap-2">
                  <Sparkles size={18} className="text-orange-500" />
                  <span>Key Video Chapters & Presentation Highlights</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Follow along with the statutory stages covered in this demonstration:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    time: "00:00 - 01:15",
                    stage: "Stage 1: Problem Formulation",
                    role: "Challenge Owner & Dept Admin",
                    desc: "8-Step wizard defining baseline metrics, 100% criteria weighting, and milestone schedules."
                  },
                  {
                    time: "01:16 - 02:45",
                    stage: "Stage 2: Discovery & Proposals",
                    role: "Startup Persona",
                    desc: "Public catalog discovery, DPIIT statutory turnover waivers, and lean Stage A proposal submission."
                  },
                  {
                    time: "02:46 - 04:10",
                    stage: "Stage 3: Review & Evaluation",
                    role: "Challenge Owner / Evaluator",
                    desc: "Statutory conflict-of-interest firewall locking and criteria-by-criteria numerical scoring."
                  },
                  {
                    time: "04:11 - 05:30",
                    stage: "Stage 4: Milestone Execution",
                    role: "Pilot Manager",
                    desc: "Deliverable evidence verification and cryptographic SHA-256 tamper-evident integrity sealing."
                  },
                  {
                    time: "05:31 - 06:45",
                    stage: "Stage 5: Segregated Disbursal",
                    role: "Procurement Officer",
                    desc: "Financial payout execution with strict segregation of duties (approver cannot disburse)."
                  },
                  {
                    time: "06:46 - End",
                    stage: "Stage 6: Procurement Transition",
                    role: "Procurement Officer",
                    desc: "Immutable Verified Pilot Record creation and direct tender specification drafting."
                  }
                ].map((chapter, i) => (
                  <div 
                    key={i} 
                    className="p-4 rounded-xl bg-slate-50 hover:bg-orange-50/50 border border-slate-100 hover:border-orange-200 transition-all space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-orange-600 bg-orange-100/70 px-2 py-0.5 rounded">
                        {chapter.time}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {chapter.role}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#10334A]">{chapter.stage}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{chapter.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* DEDICATED EVALUATOR PLACEHOLDER */
          <div className="space-y-6">
            
            {/* Header Badges */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 bg-orange-100 text-[#C75A00] text-[10px] sm:text-xs font-extrabold uppercase px-3 py-1 rounded-full border border-orange-200">
                <span className="w-2 h-2 rounded-full bg-orange-600 animate-pulse"></span>
                Smart India Hackathon 2026 · Problem Statement SIH_26136
              </span>
              <span className="bg-slate-100 text-slate-600 text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full">
                Evaluation Desk
              </span>
            </div>

            {/* Video Canvas Container */}
            <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#184561] bg-gradient-to-b from-[#10334A] via-[#0E2C40] to-[#0A2232] shadow-2xl p-6 sm:p-12 md:p-16 flex flex-col items-center justify-center text-center">
              {/* Ambient Glows */}
              <div className="absolute -top-32 -right-32 w-80 h-80 bg-orange-500/15 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none"></div>

              {/* Pulsing Video Icon Graphic */}
              <div className="relative group mb-6">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-orange-500 to-orange-600 flex items-center justify-center text-white shadow-xl shadow-orange-600/30">
                  <Video size={36} className="text-white" />
                </div>
                <div className="absolute inset-0 rounded-full border-2 border-orange-400/40 animate-ping pointer-events-none"></div>
              </div>

              {/* Notice to SIH Evaluator */}
              <div className="space-y-4 max-w-2xl relative z-10">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  Demonstration Video Coming Soon
                </h1>
                
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
                  If you are an evaluator from <strong className="text-orange-300 font-semibold">Smart India Hackathon (SIH 2026)</strong>, our official platform video demonstration will be available here shortly. <br className="hidden sm:inline" />
                  Could you please visit again soon?
                </p>

                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed pt-1">
                  In the meantime, the complete platform is live and operational. We invite you to inspect the full system architecture and explore the working prototype directly:
                </p>
              </div>

              {/* Primary Call-to-Action Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 w-full sm:w-auto relative z-10">
                <Link
                  href="/architecture.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#E07A1F] hover:bg-[#C75A00] text-white px-7 py-3.5 rounded-full font-bold text-sm transition-all shadow-lg hover:shadow-orange-600/30 hover:scale-[1.02]"
                >
                  <Layers size={18} />
                  <span>Open Full Architecture</span>
                  <ExternalLink size={14} className="opacity-80" />
                </Link>

                <Link
                  href="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/40 px-7 py-3.5 rounded-full font-bold text-sm backdrop-blur-md transition-all hover:scale-[1.02]"
                >
                  <Compass size={18} />
                  <span>Explore the Platform</span>
                </Link>
              </div>

              {/* Essential Evaluator Specs */}
              <div className="mt-10 pt-6 border-t border-white/10 w-full max-w-xl flex flex-wrap items-center justify-center gap-4 text-[11px] sm:text-xs text-slate-400 relative z-10">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <ShieldCheck size={14} className="text-orange-400" />
                  <span>5 Segregated Roles</span>
                </span>
                <span className="text-slate-600">•</span>
                <span>GFR 192(iv) QCBS Scoring</span>
                <span className="text-slate-600">•</span>
                <span>SHA-256 Tamper-Proof Seals</span>
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}
