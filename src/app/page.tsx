"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Rocket, Search, X, Layers, Sparkles } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function LandingPage() {
  const [showPopModal, setShowPopModal] = useState(true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowPopModal(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-[#F6EFE9] flex flex-col font-sans overflow-x-hidden relative">
      
      {/* POP-STYLE LANDING OVERLAY (Dismissed on first click of cross button, backdrop click, or Escape) */}
      {showPopModal && (
        <div 
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPopModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-md transition-all animate-in fade-in duration-300"
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to Udyam Sandhi"
        >
          {/* Modal Container */}
          <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl shadow-2xl animate-in zoom-in-95 duration-300 overflow-hidden">
            
            {/* CROSS BUTTON TO DISMISS AND REVEAL MAIN WEBSITE (z-50 outside scroll container) */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowPopModal(false);
              }}
              className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100 hover:bg-orange-100 text-slate-500 hover:text-orange-600 flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 cursor-pointer shadow-sm z-50 pointer-events-auto"
              aria-label="Close and enter main website"
              title="Close and view main website"
            >
              <X size={18} className="stroke-[2.5] pointer-events-none" />
            </button>

            {/* Glowing Accent Ambient Blobs */}
            <div className="absolute -top-20 -right-20 w-52 h-52 bg-orange-400/15 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-20 -left-20 w-52 h-52 bg-blue-400/15 rounded-full blur-3xl pointer-events-none"></div>

            {/* Scrollable Content Container */}
            <div className="overflow-y-auto p-5 sm:p-10 relative z-10 space-y-5 sm:space-y-6">
              
              {/* Header Badges */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pr-8">
                <div className="inline-flex items-center space-x-1.5 bg-orange-50 border border-orange-200/70 px-2.5 py-1 rounded-full">
                  <span className="flex h-2 w-2 rounded-full bg-orange-600 animate-pulse"></span>
                  <span className="text-[10px] sm:text-[11px] font-extrabold text-[#C75A00] uppercase tracking-wider">
                    SIH 2026 · SIH_26136
                  </span>
                </div>
                <span className="bg-slate-100 text-slate-600 text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-full">
                  GovTech Sandbox Platform
                </span>
              </div>

              {/* Title & Branding */}
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <Logo withText={false} className="w-8 h-8 sm:w-10 sm:h-10" />
                  <div>
                    <span className="text-xs sm:text-sm font-bold text-[#E07A1F] block leading-none">उद्यम संधि</span>
                    <h2 className="text-xl sm:text-3xl font-extrabold text-[#10334A] tracking-tight">
                      Udyam Sandhi
                    </h2>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-slate-600 leading-snug font-medium pt-1">
                  Bridging Emerging Innovators with Government Scale through De-risked Pilots and Direct Procurement.
                </p>
              </div>

              {/* Core Feature Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-[#10334A] font-semibold flex items-center gap-2">
                  <span className="text-base shrink-0">🛡️</span>
                  <span>6 Segregated Roles</span>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-[#10334A] font-semibold flex items-center gap-2">
                  <span className="text-base shrink-0">⚖️</span>
                  <span>GFR 192(iv) QCBS</span>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-[#10334A] font-semibold flex items-center gap-2">
                  <span className="text-base shrink-0">🔏</span>
                  <span>SHA-256 Seals</span>
                </div>
              </div>

              {/* Call-to-Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3">
                <Link
                  href="/architecture"
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 bg-[#E07A1F] hover:bg-[#B8611A] text-white px-5 py-3 rounded-full font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-orange-600/30"
                >
                  <Layers size={16} />
                  <span>Technical Architecture</span>
                  <ArrowRight size={14} />
                </Link>

                <button
                  type="button"
                  onClick={() => setShowPopModal(false)}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 rounded-full font-bold text-xs sm:text-sm text-[#10334A] bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  <span>Enter Website</span>
                </button>
              </div>

              <div className="text-center pt-1">
                <span className="text-[11px] sm:text-xs text-slate-400 font-medium">
                  Tap <strong className="text-slate-600">&times;</strong> at top right to enter anytime.
                </span>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* RESPONSIVE NAVBAR */}
      <header className="border-b border-black/[0.04] bg-[#F6EFE9]/80 backdrop-blur-md shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <Logo withText={true} className="w-8 h-8 sm:w-10 sm:h-10" />
          </Link>
          
          <nav className="flex items-center space-x-2 sm:space-x-5">
            <Link 
              href="/architecture" 
              className="text-[11px] sm:text-sm font-bold bg-white text-[#B8611A] border border-orange-200 hover:border-orange-500 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full transition-all shadow-2xs flex items-center gap-1.5"
            >
              <Layers size={13} className="text-[#E07A1F] shrink-0" />
              <span className="hidden xs:inline">Architecture</span>
              <span className="xs:hidden">Spec</span>
            </Link>

            <Link href="/login" className="text-xs sm:text-sm font-bold text-slate-600 hover:text-orange-600 transition-colors px-2 py-1.5">
              Log In
            </Link>
            
            <Link href="/register" className="text-xs sm:text-sm font-bold bg-orange-600 text-white px-3.5 sm:px-6 py-1.5 sm:py-2.5 rounded-full hover:bg-orange-700 transition-all shadow-xs shrink-0">
              Sign Up
            </Link>
          </nav>
        </div>
      </header>

      {/* MAIN BODY */}
      <main className="flex-1 flex flex-col">
        {/* Modern Split Hero Section */}
        <section className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 lg:pt-24 pb-16 sm:pb-32 flex flex-col lg:flex-row items-center gap-12 lg:gap-16 z-10">
          
          {/* Left Column: Copy & CTA */}
          <div className="flex-1 space-y-6 sm:space-y-8 text-center lg:text-left z-10">
            <div className="inline-flex items-center space-x-2 bg-white px-3.5 py-1.5 rounded-full border border-orange-100 shadow-2xs">
              <span className="flex h-2 w-2 rounded-full bg-orange-600 animate-pulse"></span>
              <span className="text-[11px] sm:text-xs font-bold text-[#C75A00] uppercase tracking-wider">Public Procurement Reimagined</span>
            </div>
            
            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#10334A] leading-[1.15] sm:leading-[1.1]">
              Scale your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-700">Startup</span> <br className="hidden lg:block" /> with Gov Pilots
            </h1>
            
            <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              <span className="font-semibold text-[#10334A]">Udyam Sandhi</span> bridges the gap between emerging innovators and government scale. Discover challenges, run funded pilots, and unlock direct procurement.
            </p>
            
            <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 w-full sm:w-auto">
              <Link href="/register" className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-orange-600 text-white px-7 sm:px-8 py-3 sm:py-3.5 rounded-full font-bold hover:bg-orange-700 transition-all shadow-lg hover:shadow-orange-600/30">
                <span>Start Building</span>
                <ArrowRight size={18} />
              </Link>
              <Link href="/login" className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white text-[#10334A] border-2 border-slate-200 px-7 sm:px-8 py-3 sm:py-3.5 rounded-full font-bold hover:border-[#10334A] hover:bg-orange-50 transition-all shadow-2xs">
                <span>Explore Challenges</span>
              </Link>
            </div>
            
            <div className="pt-4 sm:pt-8 flex items-center justify-center lg:justify-start gap-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-[#F6EFE9] flex items-center justify-center text-white text-xs font-bold ${['bg-[#405C66]', 'bg-[#F28832]', 'bg-[#5B94FF]', 'bg-[#3CC895]'][i-1]}`}>
                    {['gov', 'ai', 'iot', 'bio'][i-1]}
                  </div>
                ))}
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#405C66]">Trusted by 50+ Gov Departments</p>
            </div>
          </div>

          {/* Right Column: Floating UI Graphic (Responsive on mobile) */}
          <div className="flex-1 relative w-full max-w-md lg:max-w-none min-h-[360px] sm:min-h-[460px] flex items-center justify-center overflow-visible">
            {/* Background glowing orbs */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 sm:w-72 sm:h-72 bg-orange-400/20 rounded-full blur-3xl mix-blend-multiply pointer-events-none"></div>
            <div className="absolute top-1/4 right-1/4 w-52 h-52 sm:w-64 sm:h-64 bg-blue-400/15 rounded-full blur-3xl mix-blend-multiply pointer-events-none"></div>
            
            {/* Floating Cards Container */}
            <div className="relative w-full max-w-[320px] sm:max-w-[420px] h-[340px] sm:h-[420px]">
              
              {/* Card 1: Challenge Card (Background) */}
              <div className="absolute top-0 right-0 w-[85%] bg-white/70 backdrop-blur-lg border border-white p-4 sm:p-5 rounded-2xl shadow-xl transform rotate-2 sm:rotate-3 translate-x-2 -translate-y-2 sm:translate-x-4 sm:-translate-y-4 hover:rotate-0 hover:translate-x-0 transition-all duration-500 cursor-default">
                <div className="flex items-center gap-3 mb-2 sm:mb-3">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600"><Search size={15} /></div>
                  <div>
                    <div className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">NEW CHALLENGE</div>
                    <div className="text-xs sm:text-sm font-bold text-[#10334A] truncate">Smart City Traffic AI</div>
                  </div>
                </div>
                <div className="w-full h-1.5 sm:h-2 bg-slate-200 rounded-full overflow-hidden mb-2">
                  <div className="w-2/3 h-full bg-blue-500"></div>
                </div>
                <div className="text-[10px] text-slate-500 font-medium">Closes in 4 days</div>
              </div>

              {/* Card 2: Main Application Status (Foreground, Center) */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full bg-white border border-slate-100 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl z-20 hover:scale-[1.02] transition-all duration-500 cursor-default">
                <div className="flex justify-between items-start mb-4 sm:mb-6">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-[#10334A] mb-1">Pilot Validation</h3>
                    <p className="text-[11px] sm:text-xs font-semibold text-emerald-600 bg-emerald-50 inline-flex items-center gap-1 px-2 py-1 rounded-md">
                      <ShieldCheck size={13} /> Approved for Procurement
                    </p>
                  </div>
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                    <Rocket size={20} className="text-orange-600" />
                  </div>
                </div>
                
                <div className="space-y-2.5 sm:space-y-4">
                  <div className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      <span className="text-xs sm:text-sm font-bold text-[#10334A]">Technical Audit</span>
                    </div>
                    <span className="text-xs font-bold text-slate-500">100%</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      <span className="text-xs sm:text-sm font-bold text-[#10334A]">Field Pilot Phase</span>
                    </div>
                    <span className="text-xs font-bold text-slate-500">Completed</span>
                  </div>
                </div>
                
                <div className="mt-4 sm:mt-6 pt-3 sm:pt-5 border-t border-slate-100 flex justify-between items-center">
                  <div className="text-xs sm:text-sm font-bold text-slate-400">Total Value</div>
                  <div className="text-xl sm:text-2xl font-extrabold text-[#10334A]">₹2.5 Cr</div>
                </div>
              </div>

              {/* Card 3: Floating Notification (Bottom Left) */}
              <div className="absolute -bottom-3 left-0 sm:-bottom-6 sm:-left-6 bg-[#10334A] text-white p-3 sm:p-4 pr-5 sm:pr-6 rounded-2xl shadow-xl z-30 flex items-center gap-3 hover:scale-105 transition-all duration-500 cursor-default max-w-[90%]">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#124E52] flex items-center justify-center border border-[#185e63] shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#FCE100" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-base font-extrabold tracking-tight leading-none mb-1 truncate">Contract Generated</div>
                  <div className="text-[11px] sm:text-[13px] text-[#A2B7C4] font-medium leading-none">Ready for signing</div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Bento Grid Feature Section */}
        <section className="w-full bg-white rounded-t-[3rem] py-24 px-6 border-t border-orange-50 shadow-[0_-20px_50px_rgba(0,0,0,0.02)] relative z-20">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-4xl md:text-5xl font-extrabold text-[#10334A] mb-4">The Procurement OS</h2>
              <p className="text-lg text-slate-500 font-medium">An end-to-end pipeline designed for speed, transparency, and massive scale.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6 max-w-6xl mx-auto">
              
              {/* Feature 1 (Large Card) */}
              <div className="md:col-span-2 md:row-span-2 bg-gradient-to-br from-orange-50 to-orange-100/50 p-8 md:p-12 rounded-3xl border border-orange-100 relative overflow-hidden group">
                <div className="relative z-10 w-full md:w-2/3">
                  <div className="w-14 h-14 bg-orange-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-orange-600/30">
                    <Search size={28} />
                  </div>
                  <h3 className="text-3xl font-extrabold text-[#10334A] mb-4">Discover Real Problems</h3>
                  <p className="text-lg text-orange-900/70 leading-relaxed mb-8">
                    Government ministries publish highly detailed operational challenges. Stop guessing what the market needs, and start solving validated, funded problem statements.
                  </p>
                  <button className="text-orange-700 font-bold flex items-center gap-2 hover:gap-4 transition-all">
                    Explore Challenges <ArrowRight size={18} />
                  </button>
                </div>
                {/* Decorative graphic */}
                <div className="absolute right-0 bottom-0 w-64 h-64 bg-orange-200/50 rounded-tl-full blur-2xl transform translate-x-1/3 translate-y-1/3 group-hover:scale-150 transition-transform duration-700"></div>
              </div>

              {/* Feature 2 (Small Top Right) */}
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 hover:border-slate-300 transition-colors group relative overflow-hidden">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Rocket size={24} />
                </div>
                <h3 className="text-xl font-bold text-[#10334A] mb-3">Execute Funded Pilots</h3>
                <p className="text-slate-500 font-medium text-sm leading-relaxed">
                  Enter a secure workspace to collaborate with gov officials. Deliver milestones and receive staged payments.
                </p>
              </div>

              {/* Feature 3 (Small Bottom Right) */}
              <div className="bg-[#10334A] p-8 rounded-3xl border border-[#184561] hover:bg-[#0B2538] transition-colors group relative overflow-hidden text-white">
                <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <ShieldCheck size={24} />
                </div>
                <h3 className="text-xl font-bold mb-3">Direct Procurement</h3>
                <p className="text-slate-300 font-medium text-sm leading-relaxed">
                  Successfully validated pilots generate a definitive record, fast-tracking you to massive scale.
                </p>
              </div>

            </div>
          </div>
        </section>
      </main>

      {/* ORIGINAL FOOTER */}
      <footer className="bg-white py-12 text-center text-slate-500 text-sm border-t border-slate-100">
        &copy; 2026 Udyam Sandhi Platform. Empowering Startups for Public Good.
      </footer>
    </div>
  );
}
