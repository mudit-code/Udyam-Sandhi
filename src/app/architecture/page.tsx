"use client";

import { useState } from "react";
import Link from "next/link";
import { Layers, ExternalLink, Cpu, Terminal, ArrowLeft, Download, LayoutGrid, Image as ImageIcon, Smartphone, Monitor } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function ArchitecturePage() {
  const [activeTab, setActiveTab] = useState<"visual-vertical" | "visual-wide" | "grid">("visual-vertical");

  return (
    <div className="min-h-screen bg-[#141412] text-white flex flex-col font-sans relative overflow-x-hidden selection:bg-[#E07A1F]/30 selection:text-[#FFA048]">
      
      {/* Subtle Grid Background Pattern */}
      <div className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(to_right,#A0A0A0_1px,transparent_1px),linear-gradient(to_bottom,#A0A0A0_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>

      {/* Top Navbar */}
      <header className="border-b border-white/10 bg-[#141412]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full border border-white/10">
              <ArrowLeft size={14} />
              <span className="hidden xs:inline">Back to Platform</span>
              <span className="xs:hidden">Back</span>
            </Link>
            <div className="hidden sm:block">
              <Logo withText={true} lightText={true} className="w-8 h-8" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <a 
              href={activeTab === "visual-wide" ? "/system-architecture.svg" : "/system-architecture-vertical.svg"} 
              download={activeTab === "visual-wide" ? "udyam-sandhi-architecture-wide.svg" : "udyam-sandhi-architecture-vertical-ppt.svg"}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs font-semibold transition-all border border-white/10"
              title="Download vector SVG for PowerPoint / Google Slides"
            >
              <Download size={13} />
              <span className="hidden md:inline">Download {activeTab === "visual-wide" ? "Widescreen" : "Vertical"} SVG</span>
              <span className="md:hidden">SVG</span>
            </a>

            <Link 
              href="/architecture.html" 
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#E07A1F] hover:bg-[#F28832] text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-bold transition-all shadow-md shrink-0"
            >
              <Layers size={13} />
              <span className="hidden xs:inline">HTML Demo</span>
              <span className="xs:hidden">Demo</span>
              <ExternalLink size={11} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Architecture Container */}
      <main className="flex-1 flex flex-col justify-center max-w-7xl mx-auto w-full px-6 py-10 lg:py-16 relative z-10">
        
        {/* Top Header Block */}
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6 mb-8">
          <div className="space-y-3.5 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 bg-[#E07A1F]/10 text-[#FFA048] border border-[#E07A1F]/40 px-3.5 py-1 rounded-full text-xs font-mono font-semibold">
              <Terminal size={14} />
              <span>&gt;_ Full Technical Specification · SIH 2026</span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
              The 7-Layer GovTech Architecture
            </h1>
            
            <p className="text-sm sm:text-base text-[#C9C2B4] leading-relaxed max-w-2xl font-normal">
              Engineered with Next.js 15, PostgreSQL, Prisma ORM, Redis, Cryptographic Evidence Sealing, and native Public Procurement Bridge adapters.
            </p>
          </div>

          {/* View Mode Switcher Pills */}
          <div className="flex items-center justify-center w-full sm:w-auto p-1.5 rounded-2xl sm:rounded-full bg-[#1C1B18] border border-[#2E2C26] shadow-inner shrink-0 flex-wrap gap-1">
            <button
              onClick={() => setActiveTab("visual-vertical")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === "visual-vertical"
                  ? "bg-[#E07A1F] text-white shadow-sm"
                  : "text-[#A8A196] hover:text-white"
              }`}
            >
              <Smartphone size={13} className="rotate-90 sm:rotate-0" />
              <span>Vertical (PPT Slide)</span>
            </button>
            <button
              onClick={() => setActiveTab("visual-wide")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === "visual-wide"
                  ? "bg-[#E07A1F] text-white shadow-sm"
                  : "text-[#A8A196] hover:text-white"
              }`}
            >
              <Monitor size={13} />
              <span>Widescreen</span>
            </button>
            <button
              onClick={() => setActiveTab("grid")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === "grid"
                  ? "bg-[#E07A1F] text-white shadow-sm"
                  : "text-[#A8A196] hover:text-white"
              }`}
            >
              <LayoutGrid size={13} />
              <span>Component Grid</span>
            </button>
          </div>
        </div>

        {/* TAB 1: VERTICAL RATIO (PERFECT FOR PPT SLIDE RIGHT-SIDE INSERTION) */}
        {activeTab === "visual-vertical" && (
          <div className="space-y-6 animate-in fade-in duration-300 flex flex-col items-center">
            
            {/* Slide Layout Notice */}
            <div className="w-full max-w-2xl bg-[#E07A1F]/10 border border-[#E07A1F]/30 text-[#FFA048] p-3 rounded-2xl flex items-center justify-between text-xs font-semibold gap-3">
              <span>🎯 <strong>PowerPoint Ready</strong>: Fit this vertical diagram on the <strong>Right Side</strong> of your 16:9 slide, leaving the Left Side for your technical explanation &amp; bullet points.</span>
              <a 
                href="/system-architecture-vertical.svg" 
                download="udyam-sandhi-architecture-vertical-ppt.svg"
                className="shrink-0 bg-[#E07A1F] text-white px-3 py-1.5 rounded-full hover:bg-[#B8611A] transition-colors font-bold inline-flex items-center gap-1"
              >
                <Download size={12} />
                <span>Save SVG</span>
              </a>
            </div>

            <div className="p-4 sm:p-8 bg-white rounded-3xl border border-[#2E2C26] shadow-2xl overflow-hidden flex flex-col items-center w-full max-w-2xl">
              <div className="w-full flex items-center justify-between pb-4 px-2 border-b border-slate-100 text-slate-500 text-xs font-medium">
                <span className="flex items-center gap-2 text-slate-800 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                  Vertical Presentation Layout (880 &times; 1085)
                </span>
                <a 
                  href="/system-architecture-vertical.svg" 
                  target="_blank"
                  className="text-[#E07A1F] hover:underline font-semibold flex items-center gap-1"
                >
                  <span>Open Fullscreen</span>
                  <ExternalLink size={12} />
                </a>
              </div>

              {/* Embedded Vertical SVG */}
              <div className="w-full pt-4">
                <img 
                  src="/system-architecture-vertical.svg" 
                  alt="Udyam Sandhi Vertical System Architecture Infographic for PowerPoint" 
                  className="w-full h-auto block rounded-xl shadow-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WIDESCREEN VISUAL VIEW */}
        {activeTab === "visual-wide" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="p-3 sm:p-6 bg-white rounded-3xl border border-[#2E2C26] shadow-2xl overflow-hidden flex flex-col items-center">
              <div className="w-full flex items-center justify-between pb-4 px-2 border-b border-slate-100 text-slate-500 text-xs font-medium">
                <span className="flex items-center gap-2 text-slate-800 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  Udyam Sandhi · Widescreen Architecture Infographic
                </span>
                <div className="flex items-center gap-3">
                  <a 
                    href="/system-architecture.html" 
                    target="_blank"
                    className="text-[#E07A1F] hover:underline font-semibold flex items-center gap-1"
                  >
                    <span>Open Standalone Viewer</span>
                    <ExternalLink size={12} />
                  </a>
                  <a 
                    href="/system-architecture.svg" 
                    download="udyam-sandhi-architecture-wide.svg" 
                    className="hidden sm:inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-semibold"
                  >
                    <span>Download SVG</span>
                    <Download size={12} />
                  </a>
                </div>
              </div>

              <div className="w-full max-w-[1000px] pt-4">
                <img 
                  src="/system-architecture.svg" 
                  alt="Udyam Sandhi Widescreen System Architecture Infographic" 
                  className="w-full h-auto block rounded-xl shadow-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: 4-CARD COMPONENT GRID */}
        {activeTab === "grid" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="p-6 rounded-2xl bg-[#1C1B18] border border-[#2E2C26] hover:border-[#E07A1F]/60 transition-all flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-mono text-[#E07A1F] font-semibold mb-2 tracking-wider">
                    LAYER 1 &amp; GATEWAY
                  </div>
                  <h2 className="font-bold text-lg text-white mb-2">
                    User, Access &amp; Auth
                  </h2>
                  <p className="text-xs text-[#A8A196] leading-relaxed">
                    6 role personas, bcrypt HTTP-only sessions, Auth.js OIDC integration, and action-level authorization.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#1C1B18] border border-[#2E2C26] hover:border-[#E07A1F]/60 transition-all flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-mono text-[#E07A1F] font-semibold mb-2 tracking-wider">
                    LAYER 2 &amp; 3
                  </div>
                  <h2 className="font-bold text-lg text-white mb-2">
                    App &amp; Core Services
                  </h2>
                  <p className="text-xs text-[#A8A196] leading-relaxed">
                    Challenge Studio, Evaluation Engine, Pilot Workspace, FSM Workflow, and Audit Event Logging.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#1C1B18] border border-[#2E2C26] hover:border-[#E07A1F]/60 transition-all flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-mono text-[#E07A1F] font-semibold mb-2 tracking-wider">
                    LAYER 4
                  </div>
                  <h2 className="font-bold text-lg text-white mb-2">
                    Data &amp; Evidence Tier
                  </h2>
                  <p className="text-xs text-[#A8A196] leading-relaxed">
                    PostgreSQL (Prisma), SHA-256 integrity seal hashes, Redis caching, and vector search indices.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#1C1B18] border border-[#2E2C26] hover:border-[#E07A1F]/60 transition-all flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-mono text-[#E07A1F] font-semibold mb-2 tracking-wider">
                    LAYERS 5, 6 &amp; 7
                  </div>
                  <h2 className="font-bold text-lg text-white mb-2">
                    Integrations &amp; Security
                  </h2>
                  <p className="text-xs text-[#A8A196] leading-relaxed">
                    GeM tender handoff, DigiLocker eSign, Segregation of Duties guards, Docker, and CI/CD pipelines.
                  </p>
                </div>
              </div>

            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-[#1C1B18] border border-[#2E2C26] hover:border-[#E07A1F]/40 transition-colors flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-4 text-center sm:text-left">
                <div className="w-12 h-12 rounded-xl bg-[#2A241C] text-[#E07A1F] flex items-center justify-center shrink-0 border border-[#E07A1F]/20">
                  <Cpu size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm sm:text-base">
                    Want to inspect the complete visual blueprint?
                  </h3>
                  <p className="text-xs text-[#A8A196]">
                    Read the standalone interactive HTML architecture with live components and detailed specs.
                  </p>
                </div>
              </div>

              <Link 
                href="/architecture.html" 
                className="shrink-0 inline-flex items-center gap-2 bg-white text-[#1C1B18] hover:bg-[#F5F2EB] px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all shadow"
              >
                <span>Visit Technical Architecture</span>
                <ExternalLink size={14} />
              </Link>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 px-6 text-center text-xs text-slate-500">
        &copy; 2026 Udyam Sandhi · Smart India Hackathon (SIH 2026) · Problem Statement SIH_26136
      </footer>

    </div>
  );
}
