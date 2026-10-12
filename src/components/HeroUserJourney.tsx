'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Rocket, 
  Building2, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Lock, 
  TrendingUp, 
  FileCheck2, 
  Coins, 
  Search,
  Scale,
  Activity,
  Layers
} from 'lucide-react';

export function HeroUserJourney() {
  const [persona, setPersona] = useState<'startup' | 'government'>('startup');
  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Startup Persona Journey Data (5 Stages)
  const startupStages = [
    {
      id: 0,
      icon: Search,
      tag: 'Stage 01',
      title: 'Challenge Discovery',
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

  // Auto-advance loop (3.8 seconds per stage)
  useEffect(() => {
    if (isPaused) return;

    timerRef.current = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 5);
    }, 3800);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, persona]);

  // Handle Persona Switch
  const handlePersonaChange = (newPersona: 'startup' | 'government') => {
    setPersona(newPersona);
    setActiveStep(0);
  };

  const IconComponent = currentStage.icon;

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full max-w-lg lg:max-w-[480px] xl:max-w-[520px] mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-orange-100 dark:border-slate-800 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-xl shadow-orange-500/10 dark:shadow-none transition-all select-none overflow-hidden"
    >
      {/* Background Soft Glow Orbs */}
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-orange-400/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-teal-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header: Persona Switcher & Live Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3 sm:mb-3.5 relative z-10">
        {/* Dual Persona Switcher */}
        <div className="inline-flex items-center p-0.5 sm:p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl sm:rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-inner">
          <button
            type="button"
            onClick={() => handlePersonaChange('startup')}
            className={`flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all ${
              persona === 'startup'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/25 scale-[1.02]'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Rocket className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Startup Journey</span>
          </button>

          <button
            type="button"
            onClick={() => handlePersonaChange('government')}
            className={`flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all ${
              persona === 'government'
                ? 'bg-[#405C66] text-white shadow-md shadow-teal-900/25 scale-[1.02]'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Government Dept</span>
          </button>
        </div>

        {/* Live Simulator Status Badge */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200/60 dark:border-orange-800/40 text-[10px] sm:text-[11px] font-semibold text-orange-700 dark:text-orange-300">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
          <span>{isPaused ? 'Paused (Hover)' : 'Live Interactive Pipeline'}</span>
        </div>
      </div>

      {/* 5-Step Glowing Progress Stepper */}
      <div className="relative mb-3 sm:mb-3.5 px-1 z-10">
        {/* Glowing Beam Track Background */}
        <div className="absolute top-1/2 left-4 right-4 -translate-y-1/2 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#F28832] via-[#E07A1F] to-[#405C66] transition-all duration-500 rounded-full"
            style={{ width: `${(activeStep / 4) * 100}%` }}
          />
        </div>

        {/* 5 Step Nodes */}
        <div className="relative flex justify-between items-center">
          {currentStages.map((st, idx) => {
            const isActive = activeStep === idx;
            const isCompleted = activeStep > idx;

            return (
              <button
                key={st.tag}
                type="button"
                onClick={() => setActiveStep(idx)}
                className="group flex flex-col items-center focus:outline-none"
                title={`${st.tag}: ${st.title}`}
              >
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-extrabold text-[11px] sm:text-xs transition-all duration-300 relative ${
                    isActive
                      ? persona === 'startup'
                        ? 'bg-[#F28832] text-white ring-4 ring-orange-500/25 scale-110 shadow-lg shadow-orange-500/30'
                        : 'bg-[#405C66] text-white ring-4 ring-teal-700/25 scale-110 shadow-lg shadow-teal-700/30'
                      : isCompleted
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}

                  {/* Pulsing Aura on Active Node */}
                  {isActive && (
                    <span className="absolute inset-0 rounded-full animate-ping opacity-35 bg-current" />
                  )}
                </div>

                <span
                  className={`hidden sm:block text-[9px] sm:text-[10px] font-bold mt-1 transition-colors truncate max-w-[62px] ${
                    isActive
                      ? 'text-slate-900 dark:text-white font-extrabold'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {st.title.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Dynamic Stage Display Card */}
      <div className="relative z-10 bg-gradient-to-br from-slate-50/90 via-white to-orange-50/40 dark:from-slate-800/80 dark:via-slate-800/40 dark:to-slate-900/80 border border-slate-200/80 dark:border-slate-700/80 rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm transition-all duration-300">
        {/* Stage Header Info */}
        <div className="flex items-start justify-between gap-2.5 mb-2.5">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                persona === 'startup'
                  ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-orange-500/20'
                  : 'bg-gradient-to-br from-[#405C66] to-[#2E444C] text-white shadow-teal-900/20'
              }`}
            >
              <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-300 tracking-wider">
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
            <div className="text-[9px] sm:text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
              {currentStage.metricLabel}
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
              {currentStage.metricVal}
            </div>
          </div>
        </div>

        {/* Concrete Operational Details Box */}
        <div className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800 shadow-2xs mb-2.5 space-y-1">
          <div className="text-xs sm:text-[13px] font-bold text-[#10334A] dark:text-slate-100 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-orange-500 shrink-0" />
            <span className="truncate">{currentStage.headline}</span>
          </div>

          <div className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {currentStage.dept}
          </div>

          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            {currentStage.badges.map((b) => (
              <span
                key={b}
                className="px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700"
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

        {/* Step Progression Mini Controls */}
        <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-1">
            {currentStages.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeStep === i
                    ? 'w-5 bg-orange-600'
                    : 'w-1.5 bg-slate-200 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveStep((prev) => (prev > 0 ? prev - 1 : 4))}
              className="px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setActiveStep((prev) => (prev + 1) % 5)}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold text-white bg-orange-600 hover:bg-orange-700 transition-colors shadow-2xs"
            >
              <span>Next</span>
              <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroUserJourney;
