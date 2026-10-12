'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Rocket, 
  Building2, 
  Check, 
  ShieldCheck, 
  Lock, 
  TrendingUp, 
  FileCheck2, 
  Coins, 
  Search,
  Scale,
  Activity,
  Layers,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export function HeroUserJourney() {
  const [persona, setPersona] = useState<'startup' | 'government'>('startup');
  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Startup Persona Journey Data (5 Stages)
  const startupStages = [
    {
      id: 0,
      icon: Search,
      tag: 'Stage 01',
      title: 'Challenge Discovery',
      shortTitle: 'Challenge',
      subtitle: 'समस्या खोजें',
      headline: 'Smart City Traffic AI Challenge',
      dept: 'BMC · Urban Mobility Dept',
      badges: ['DPIIT Exempted ✓', '₹25L Funded Sandbox'],
      metricLabel: 'Eligibility Check',
      metricVal: '100% Match',
      desc: 'Startups discover real operational challenges with turnover and prior experience exemptions under GFR.',
    },
    {
      id: 1,
      icon: Scale,
      tag: 'Stage 02',
      title: 'Transparent QCBS',
      shortTitle: 'QCBS Eval',
      subtitle: 'निष्पक्ष चयन',
      headline: 'Automated 80:20 Scoring',
      dept: 'Stage A Proposal Review',
      badges: ['GFR 192(iv) Compliant', 'Zero L1 Bias'],
      metricLabel: 'Combined Score',
      metricVal: '94.8 / 100',
      desc: 'Proposals scored objectively: 80% Technical Edge + 20% Cost. Transparent ranking eliminates unfair rejections.',
    },
    {
      id: 2,
      icon: Activity,
      tag: 'Stage 03',
      title: 'Field Sandbox Pilot',
      shortTitle: 'Field Pilot',
      subtitle: 'पायलट परीक्षण',
      headline: 'Sensor Mesh Field Deployment',
      dept: 'Sandbox Zone 3 · Pilot Manager Assigned',
      badges: ['Latency < 180ms Proven', 'Milestone 2/3 ✓'],
      metricLabel: 'Target Achievement',
      metricVal: '+38% Faster Flow',
      desc: 'Controlled trials in live municipal zones with sandboxed data. Real-time telemetry proves the technology.',
    },
    {
      id: 3,
      icon: Lock,
      tag: 'Stage 04',
      title: 'SHA-256 Seal & Payout',
      shortTitle: 'SHA-256',
      subtitle: 'सत्यापन व भुगतान',
      headline: 'Milestone Disbursal Credited',
      dept: 'Cryptographic Hash #8f4e2b...',
      badges: ['SHA-256 Tamper-Proof', 'SoD Segregated Payout'],
      metricLabel: 'Milestone Payout',
      metricVal: '₹4,50,000 Paid',
      desc: 'Evidence is cryptographically signed. Procurement officers release funds directly without bureaucratic delays.',
    },
    {
      id: 4,
      icon: TrendingUp,
      tag: 'Stage 05',
      title: 'GeM Direct Scale',
      shortTitle: 'GeM Scale',
      subtitle: 'सरकारी खरीद',
      headline: 'Verified Pilot Record Certified',
      dept: 'GeM Rule 149 · MahaTenders Fast-Track',
      badges: ['VPR-2026-0881', 'Direct Scale Ready'],
      metricLabel: 'Scaling Pipeline',
      metricVal: '50 Municipal Zones',
      desc: 'Proven pilot metrics convert into open tender specifications. Startup scales nationwide with verified track record.',
    },
  ];

  // Government Persona Journey Data (5 Stages)
  const governmentStages = [
    {
      id: 0,
      icon: Layers,
      tag: 'Stage 01',
      title: 'Problem Formulation',
      shortTitle: 'Problem',
      subtitle: 'समस्या निर्धारण',
      headline: 'Urban AI Traffic Management PS',
      dept: 'Dept Admin ➔ Challenge Owner Assigned',
      badges: ['Baseline: 45 min Delay', 'Target: -30% Congestion'],
      metricLabel: 'Pilot Slots',
      metricVal: '3 Finalists',
      desc: 'Department defines measurable operational challenges using structured templates before floating tenders.',
    },
    {
      id: 1,
      icon: Scale,
      tag: 'Stage 02',
      title: 'Evaluator Shortlisting',
      shortTitle: 'QCBS Eval',
      subtitle: 'पारदर्शी मूल्यांकन',
      headline: 'Multi-Member Scoring Committee',
      dept: 'No-Conflict Declarations Signed',
      badges: ['Tech Weight: 80%', 'Cost Weight: 20%'],
      metricLabel: 'Screening Audit',
      metricVal: '100% Logged',
      desc: 'Selection is segregated from execution. Mandatory written justification required for any off-ranking pick.',
    },
    {
      id: 2,
      icon: ShieldCheck,
      tag: 'Stage 03',
      title: 'Sandbox Oversight',
      shortTitle: 'Sandbox',
      subtitle: 'नियंत्रित सैंडबॉक्स',
      headline: 'Pilot Manager Field Supervision',
      dept: 'Independent Sandbox Trial',
      badges: ['Grace / Cure Period Enabled', 'Zero Vendor Drift'],
      metricLabel: 'Milestone Velocity',
      metricVal: 'On Schedule',
      desc: 'Pilot Manager tests startup solution in controlled sandboxes with strict milestone checkpoints.',
    },
    {
      id: 3,
      icon: Coins,
      tag: 'Stage 04',
      title: 'Segregated Payout (SoD)',
      shortTitle: 'SoD Payout',
      subtitle: 'वित्तीय नियंत्रण',
      headline: 'Procurement Officer Disbursal',
      dept: 'Segregation of Duties Enforced',
      badges: ['Audit-Clean Payout', 'Milestone Verified'],
      metricLabel: 'Disbursal Speed',
      metricVal: '< 48 Hours',
      desc: 'Procurement officers handle payments independently of the pilot manager, preventing conflicts of interest.',
    },
    {
      id: 4,
      icon: FileCheck2,
      tag: 'Stage 05',
      title: 'Evidence-Based Tender',
      shortTitle: 'GeM Tender',
      subtitle: 'सफल खरीद व टेंडर',
      headline: 'Verified Pilot Record (VPR)',
      dept: 'Public Procurement Rules Compliant',
      badges: ['Article 14 Guard', 'CVC Compliant'],
      metricLabel: 'De-risked Scaling',
      metricVal: '100% Validated',
      desc: 'Proven pilot data creates clear, objective tender specs on GeM, de-risking public money while backing real innovation.',
    },
  ];

  const currentStages = persona === 'startup' ? startupStages : governmentStages;
  const currentStage = currentStages[activeStep] || currentStages[0];

  const STEP_DURATION = 3800; // 3.8 seconds per stage

  const [progress, setProgress] = useState(0); // 0 to 1 for active step
  const progressRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const reqIdRef = useRef<number | null>(null);

  // Jump to specific step and reset progress
  const goToStep = (stepIndex: number) => {
    progressRef.current = 0;
    setProgress(0);
    lastTimeRef.current = null;
    setActiveStep(stepIndex);
  };

  // Handle Persona Switch
  const handlePersonaChange = (newPersona: 'startup' | 'government') => {
    setPersona(newPersona);
    progressRef.current = 0;
    setProgress(0);
    lastTimeRef.current = null;
    setActiveStep(0);
  };

  // Frame-by-frame Instagram story-style crawler
  useEffect(() => {
    if (isPaused) {
      if (reqIdRef.current) {
        cancelAnimationFrame(reqIdRef.current);
        reqIdRef.current = null;
      }
      lastTimeRef.current = null;
      return;
    }

    const animate = (time: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = time;
      }
      const delta = time - lastTimeRef.current;
      lastTimeRef.current = time;

      // Prevent large jumps if tab was backgrounded
      const safeDelta = Math.min(delta, 100);
      progressRef.current += safeDelta / STEP_DURATION;

      if (progressRef.current >= 1) {
        progressRef.current = 0;
        setProgress(0);
        lastTimeRef.current = null;
        setActiveStep((prev) => (prev + 1) % 5);
        return;
      }

      setProgress(progressRef.current);
      reqIdRef.current = requestAnimationFrame(animate);
    };

    reqIdRef.current = requestAnimationFrame(animate);

    return () => {
      if (reqIdRef.current) {
        cancelAnimationFrame(reqIdRef.current);
      }
    };
  }, [isPaused, activeStep, persona]);

  const IconComponent = currentStage.icon;
  const isStartup = persona === 'startup';

  // Calculate smoothly creeping line width (like Instagram stories approaching the next point)
  const lineWidthPercent = activeStep === 4 
    ? 100 
    : ((activeStep + progress) / 4) * 100;

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full max-w-lg lg:max-w-[490px] xl:max-w-[520px] mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-[0_16px_40px_-12px_rgba(16,51,74,0.08)] dark:shadow-none transition-all select-none overflow-hidden"
    >
      {/* Top Hairline Accent */}
      <div 
        className={`absolute inset-x-0 top-0 h-[2px] transition-colors duration-500 ${
          isStartup 
            ? 'bg-gradient-to-r from-transparent via-orange-500/50 to-transparent' 
            : 'bg-gradient-to-r from-transparent via-teal-600/50 to-transparent'
        }`} 
      />

      {/* Header: Persona Switcher & Live Status */}
      <div className="flex items-center justify-between gap-2 mb-4 relative z-10">
        {/* Sliding Pill Persona Switcher */}
        <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/70 dark:border-slate-700/60 shadow-inner">
          <button
            type="button"
            onClick={() => handlePersonaChange('startup')}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-200 z-10 ${
              isStartup
                ? 'text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isStartup && (
              <motion.div
                layoutId="activePersonaPill"
                className="absolute inset-0 bg-orange-600 rounded-lg shadow-sm"
                transition={{ type: 'spring', stiffness: 450, damping: 35 }}
              />
            )}
            <Rocket className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">Startup Journey</span>
          </button>

          <button
            type="button"
            onClick={() => handlePersonaChange('government')}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-200 z-10 ${
              !isStartup
                ? 'text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {!isStartup && (
              <motion.div
                layoutId="activePersonaPill"
                className="absolute inset-0 bg-[#10334A] rounded-lg shadow-sm"
                transition={{ type: 'spring', stiffness: 450, damping: 35 }}
              />
            )}
            <Building2 className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">Government Dept</span>
          </button>
        </div>

        {/* Live Simulator Status Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/60 text-[10px] sm:text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          <span className="relative flex h-2 w-2">
            {!isPaused && (
              <span 
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${
                  isStartup ? 'bg-orange-500' : 'bg-teal-500'
                }`} 
              />
            )}
            <span 
              className={`relative inline-flex rounded-full h-2 w-2 transition-colors ${
                isPaused 
                  ? 'bg-slate-400' 
                  : isStartup 
                    ? 'bg-orange-500' 
                    : 'bg-teal-600'
              }`} 
            />
          </span>
          <span>{isPaused ? 'Paused' : 'Auto-Playing'}</span>
        </div>
      </div>

      {/* 5-Step Stepper with Exact Geometric Alignment */}
      <div className="relative mb-4 px-1 z-10">
        {/* Track Line: mathematically anchored from center of 1st column (10%) to 5th column (90%) */}
        <div className="absolute top-4 left-[10%] right-[10%] -translate-y-1/2 h-[2.5px] bg-slate-200 dark:bg-slate-800 z-0 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-none ${
              isStartup
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 shadow-[0_0_8px_rgba(242,136,50,0.45)]'
                : 'bg-gradient-to-r from-teal-600 to-emerald-600 shadow-[0_0_8px_rgba(15,118,110,0.45)]'
            }`}
            style={{ width: `${lineWidthPercent}%` }}
          />
        </div>

        {/* 5 Step Nodes in 5-Column Grid */}
        <div className="relative z-10 grid grid-cols-5">
          {currentStages.map((st, idx) => {
            const isActive = activeStep === idx;
            const isCompleted = activeStep > idx;

            return (
              <button
                key={st.tag}
                type="button"
                onClick={() => goToStep(idx)}
                className="group flex flex-col items-center focus:outline-none cursor-pointer"
                title={`${st.tag}: ${st.title}`}
              >
                {/* Node Circle */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-200 relative z-10 ${
                    isActive
                      ? isStartup
                        ? 'bg-orange-600 border-2 border-orange-600 text-white shadow-md shadow-orange-600/30 ring-4 ring-orange-500/20 scale-105'
                        : 'bg-[#10334A] border-2 border-[#10334A] text-white shadow-md shadow-teal-900/30 ring-4 ring-teal-800/20 scale-105'
                      : isCompleted
                      ? 'bg-emerald-500 border-2 border-emerald-500 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 stroke-[3] text-white" />
                  ) : (
                    <span className={isActive ? 'text-white font-extrabold' : ''}>{idx + 1}</span>
                  )}
                </div>

                {/* Step Subtitle */}
                <span
                  className={`mt-1.5 text-[10px] sm:text-[11px] font-semibold tracking-tight transition-colors text-center px-0.5 leading-tight ${
                    isActive
                      ? 'text-slate-900 dark:text-white font-bold'
                      : isCompleted
                      ? 'text-slate-700 dark:text-slate-300'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {st.shortTitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Dynamic Stage Display Card */}
      <div className="relative z-10 bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 rounded-2xl p-3.5 sm:p-4 transition-all duration-300">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${persona}-${activeStep}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {/* Stage Header Info */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-colors duration-300 ${
                    isStartup
                      ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-orange-500/20'
                      : 'bg-gradient-to-br from-[#10334A] to-[#1e3a47] text-white shadow-teal-900/20'
                  }`}
                >
                  <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-300 tracking-wider">
                      {currentStage.tag}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                      {currentStage.subtitle}
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-extrabold text-[#10334A] dark:text-white leading-tight mt-0.5">
                    {currentStage.title}
                  </h4>
                </div>
              </div>

              {/* Metric Highlight Badge */}
              <div className="text-right shrink-0">
                <div className="text-[9px] sm:text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {currentStage.metricLabel}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight mt-0.5">
                  {currentStage.metricVal}
                </div>
              </div>
            </div>

            {/* Operational Details Box (Minimalistic Telemetry Point - No Sparkle Icon) */}
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/60 dark:border-slate-800 shadow-2xs mb-3 space-y-1.5">
              <div className="flex items-center gap-2">
                {/* Minimalist Live Status Indicator Dot */}
                <span className="relative flex h-2 w-2 shrink-0">
                  <span 
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${
                      isStartup ? 'bg-orange-400' : 'bg-teal-400'
                    }`} 
                  />
                  <span 
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      isStartup ? 'bg-orange-500' : 'bg-teal-600'
                    }`} 
                  />
                </span>
                <span className="text-xs sm:text-[13px] font-bold text-[#10334A] dark:text-slate-100 truncate">
                  {currentStage.headline}
                </span>
              </div>

              <div className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 pl-4 truncate">
                {currentStage.dept}
              </div>

              {/* Badges Row */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 pl-4">
                {currentStage.badges.map((b) => (
                  <span
                    key={b}
                    className="px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            {/* Narrative Description */}
            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              {currentStage.desc}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Step Progression Controls */}
        <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-700/60 text-xs">
          {/* Step Story Pill Indicators */}
          <div className="flex items-center gap-1.5">
            {currentStages.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goToStep(i)}
                aria-label={`Go to step ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer overflow-hidden ${
                  activeStep === i
                    ? 'w-7 sm:w-8 bg-slate-200 dark:bg-slate-700 relative'
                    : i < activeStep
                    ? isStartup
                      ? 'w-2 bg-orange-600/70'
                      : 'w-2 bg-[#10334A]/70'
                    : 'w-1.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                }`}
              >
                {activeStep === i && (
                  <div
                    className={`h-full rounded-full transition-none ${
                      isStartup ? 'bg-orange-600' : 'bg-[#10334A]'
                    }`}
                    style={{ width: `${progress * 100}%` }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Previous / Next Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goToStep(activeStep > 0 ? activeStep - 1 : 4)}
              className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3 h-3" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => goToStep((activeStep + 1) % 5)}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold text-white transition-all shadow-xs active:scale-95 cursor-pointer ${
                isStartup
                  ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-600/20'
                  : 'bg-[#10334A] hover:bg-[#164461] shadow-teal-950/20'
              }`}
            >
              <span>Next</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroUserJourney;

