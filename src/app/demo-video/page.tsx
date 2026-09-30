import Link from "next/link";
import { ArrowLeft, Play, Film, Layers, Sparkles, ShieldCheck, ExternalLink } from "lucide-react";
import { Logo } from "@/components/Logo";

export const metadata = {
  title: "Platform Demonstration Video | Udyam Sandhi",
  description: "End-to-end platform demonstration and architecture walkthrough for Udyam Sandhi (SIH 2026 - Problem Statement SIH_26136).",
};

export default function DemoVideoPage() {
  // Toggle this flag or set videoSrc when you upload your video file (e.g. '/demo-video.mp4' or YouTube embed)
  const videoSrc = (process.env.NEXT_PUBLIC_DEMO_VIDEO_URL || null) as string | null; 

  return (
    <div className="min-h-screen bg-[#FBF8F5] text-[#10334A] font-sans flex flex-col selection:bg-orange-500 selection:text-white">
      {/* Responsive Header: On small screens, just the logo */}
      <header className="border-b border-black/[0.06] bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <Link 
            href="/" 
            className="hidden sm:inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-500 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Back to Platform</span>
          </Link>

          <div className="flex items-center justify-center sm:justify-end w-full sm:w-auto">
            <Link href="/" className="hover:opacity-90 transition-opacity">
              <Logo withText={true} className="w-8 h-8 sm:w-10 sm:h-10" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Presentation Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        
        {/* Title & Metadata Header */}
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

        {/* Video Player Canvas (16:9 Aspect Ratio) */}
        <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#184561] bg-[#10334A] shadow-2xl">
          {/* Ambient Glow */}
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-orange-500/15 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none"></div>

          {videoSrc ? (
            /* Render actual video when videoSrc is provided */
            <div className="aspect-video w-full">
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
          ) : (
            /* Video Placeholder Container (Ready for upload) */
            <div className="aspect-video w-full flex flex-col items-center justify-center p-6 sm:p-12 text-center relative z-10">
              
              {/* Play Button Icon Graphic */}
              <div className="relative group mb-6 cursor-pointer">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-orange-500 to-orange-600 flex items-center justify-center text-white shadow-xl shadow-orange-600/30 group-hover:scale-105 transition-transform duration-300">
                  <Play size={36} className="ml-1 fill-white" />
                </div>
                <div className="absolute inset-0 rounded-full border-2 border-orange-400/40 animate-ping pointer-events-none"></div>
              </div>

              {/* Status Notice */}
              <div className="space-y-2 max-w-md">
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-wide">
                  Demonstration Video Upload Slot
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                  This permanent link is configured for your PPT pitch presentation. The video player will render seamlessly as soon as your recording is linked.
                </p>
              </div>

              {/* Upload Instruction Helper */}
              <div className="mt-6 inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 text-[11px] sm:text-xs text-orange-200">
                <Film size={14} />
                <span>Upload path: Place video in <code className="font-mono text-white bg-black/30 px-1 py-0.5 rounded">public/demo-video.mp4</code> or add YouTube link</span>
              </div>
            </div>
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

        {/* Quick Resource Links for Evaluators & Jury */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200 text-xs sm:text-sm">
          <span className="text-slate-500 font-medium">Supporting Presentation Materials:</span>
          <div className="flex flex-wrap items-center gap-3">
            <Link 
              href="/architecture.html" 
              className="inline-flex items-center gap-1.5 font-bold text-[#10334A] hover:text-orange-600 bg-white border border-slate-200 px-3.5 py-1.5 rounded-full shadow-2xs hover:border-orange-300 transition-colors"
            >
              <Layers size={14} className="text-orange-500" />
              <span>System Architecture</span>
            </Link>
            <Link 
              href="/documented-journey" 
              className="inline-flex items-center gap-1.5 font-bold text-[#10334A] hover:text-orange-600 bg-white border border-slate-200 px-3.5 py-1.5 rounded-full shadow-2xs hover:border-orange-300 transition-colors"
            >
              <ExternalLink size={14} className="text-orange-500" />
              <span>Documented Journey</span>
            </Link>
          </div>
        </div>

      </main>
    </div>
  );
}
