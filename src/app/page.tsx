"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/Logo";
import { HeroUserJourney } from "@/components/HeroUserJourney";
import { HeroBackgroundFlow } from "@/components/motion/HeroBackgroundFlow";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6EFE9] flex flex-col font-sans overflow-x-hidden relative">

      {/* RESPONSIVE NAVBAR */}
      <header className="border-b border-black/[0.04] bg-[#F6EFE9]/85 backdrop-blur-md shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] sticky top-0 z-40 shrink-0">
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
      <main className="flex-1 flex flex-col justify-center">
        {/* Modern Split Hero Section */}
        <section className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-8 lg:gap-8 xl:gap-12 z-10 lg:min-h-[calc(100vh-4rem)]">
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
      </main>
    </div>
  );
}
