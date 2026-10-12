"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Rocket, Search } from "lucide-react";
import { Logo } from "@/components/Logo";
import { HeroUserJourney } from "@/components/HeroUserJourney";
import { GoogleFlowGraphic } from "@/components/motion/GoogleFlowGraphic";
import { HeroBackgroundFlow } from "@/components/motion/HeroBackgroundFlow";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6EFE9] flex flex-col font-sans overflow-x-hidden relative">

      {/* RESPONSIVE NAVBAR */}
      <header className="border-b border-black/[0.04] bg-[#F6EFE9]/85 backdrop-blur-md shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <Logo withText={true} className="w-7 h-7 sm:w-9 sm:h-9" />
          </Link>
          
          <nav className="flex items-center space-x-2 sm:space-x-3">
            <Link href="/challenges" className="text-xs sm:text-sm font-bold text-slate-600 hover:text-orange-600 transition-colors px-2 py-1">
              Challenges
            </Link>
            <Link href="/login" className="text-xs sm:text-sm font-bold text-slate-600 hover:text-orange-600 transition-colors px-2 py-1">
              Log In
            </Link>
            
            <Link href="/register" className="text-xs sm:text-sm font-bold bg-orange-600 text-white px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full hover:bg-orange-700 transition-all shadow-xs shrink-0">
              Sign Up
            </Link>
          </nav>
        </div>
      </header>

      {/* MAIN BODY */}
      <main className="flex-1 flex flex-col">
        {/* Modern Split Hero Section */}
        <section className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 lg:pt-6 pb-6 sm:pb-8 lg:pb-10 flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-8 lg:gap-8 xl:gap-12 z-10 lg:min-h-[calc(100vh-3.5rem)]">
          <HeroBackgroundFlow />
          
          {/* Left Column: Copy & CTA */}
          <div className="flex-1 space-y-3.5 sm:space-y-4 lg:space-y-4 xl:space-y-5 text-center lg:text-left z-10 w-full max-w-2xl lg:max-w-none mx-auto">
            <div className="inline-flex items-center space-x-2 bg-white px-3 py-1 rounded-full border border-orange-100 shadow-2xs">
              <span className="flex h-2 w-2 rounded-full bg-orange-600 animate-pulse"></span>
              <span className="text-[10px] sm:text-xs font-bold text-[#C75A00] uppercase tracking-wider">Public Procurement Reimagined</span>
            </div>
            
            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-[2.6rem] xl:text-[3.25rem] 2xl:text-[3.75rem] font-extrabold tracking-tight text-[#10334A] leading-[1.15] lg:leading-[1.1]">
              Scale your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-700">Startup</span> <br className="hidden lg:block" /> with Gov Pilots
            </h1>
            
            <p className="text-xs sm:text-sm md:text-base lg:text-sm xl:text-base text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              <span className="font-semibold text-[#10334A]">Udyam Sandhi</span> bridges the gap between emerging innovators and government scale. Discover challenges, run funded pilots, and unlock direct procurement.
            </p>
            
            <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2.5 sm:gap-3.5 w-full sm:w-auto">
              <Link href="/register" className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-orange-600 text-white px-6 sm:px-7 py-2.5 sm:py-3 rounded-full font-bold text-xs sm:text-sm hover:bg-orange-700 transition-all shadow-md hover:shadow-orange-600/30">
                <span>Start Building</span>
                <ArrowRight size={16} />
              </Link>
              <Link href="/login" className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white text-[#10334A] border-2 border-slate-200 px-6 sm:px-7 py-2.5 sm:py-3 rounded-full font-bold text-xs sm:text-sm hover:border-[#10334A] hover:bg-orange-50 transition-all shadow-2xs">
                <span>Explore Challenges</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Animated User Journey Simulator */}
          <div className="flex-1 relative w-full max-w-lg lg:max-w-[500px] xl:max-w-[540px] flex items-center justify-center z-20">
            <HeroUserJourney />
          </div>
        </section>

        {/* Continuous Motion Graphic: Google Flow Innovation Stream */}
        <GoogleFlowGraphic />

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
