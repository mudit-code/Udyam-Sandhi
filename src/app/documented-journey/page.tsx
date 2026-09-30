"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { 
  ArrowLeft, Download, ShieldCheck, Scale, FileText, CheckCircle2, 
  AlertTriangle, Terminal, Database, Lock, GitBranch, 
  Users, Layers, ExternalLink, Copy, Check,
  Activity, Sparkles, RefreshCw, BookOpen, HelpCircle, HardDrive, 
  CheckSquare, ArrowDown, ArrowRight, CornerDownRight, CheckCheck
} from "lucide-react";
import { Logo } from "@/components/Logo";

// ==========================================
// MOTION FLOWCHART 1: End-to-End Governance Lifecycle
// Clean, light README-style flowchart with animated SVG signal paths
// ==========================================
function WorkflowFlowchart() {
  const [activeStage, setActiveStage] = useState<number>(0);

  const stages = [
    {
      id: 1,
      name: "Stage 1: Problem Formulation & Approval",
      tag: "Solves Vague Requirements",
      color: "border-sky-300 bg-sky-50 text-sky-900",
      accent: "bg-sky-600 text-white",
      badge: "Dept Admin + Challenge Owner",
      steps: [
        { actor: "Dept Admin", action: "Assigns problem formulation task to Challenge Owner after pre-PS operational discussions" },
        { actor: "Challenge Owner", action: "Formulates problem statement with measurable baseline and target criteria via 8-step wizard" },
        { actor: "Challenge Owner", action: "Sets QCBS weighted criteria (Technical ≤ 80%, Cost ≥ 20% per GFR Rule 192(iv))" },
        { actor: "Dept Admin", action: "Reviews, confirms GFR 173(i) startup exemption, approves and publishes challenge live" }
      ]
    },
    {
      id: 2,
      name: "Stage 2: Application, Screening & Selection",
      tag: "Solves Unfair Screening & L1 Bias",
      color: "border-emerald-300 bg-emerald-50 text-emerald-900",
      accent: "bg-emerald-600 text-white",
      badge: "Startup + Evaluator Committee",
      steps: [
        { actor: "Startup", action: "Discovers open challenge; inspects published criteria; submits Stage A capability proposal" },
        { actor: "Platform Engine", action: "Automated eligibility screening (DPIIT recognition, sector match); records pass/fail rationale" },
        { actor: "Challenge Owner", action: "Scores eligible longlist against published weighted criteria; system locks scores" },
        { actor: "Dept Admin", action: "Confirms top-N pilot candidates based on combined QCBS score; logs off-ranking justifications" }
      ]
    },
    {
      id: 3,
      name: "Stage 3: Controlled Pilot Execution",
      tag: "Solves Execution Drift & Payment Delays",
      color: "border-amber-300 bg-amber-50 text-amber-900",
      accent: "bg-amber-600 text-white",
      badge: "Pilot Manager + Startup",
      steps: [
        { actor: "Dept Admin", action: "Appoints independent Pilot Manager (Strict Guard: Pilot Manager ≠ Challenge Owner)" },
        { actor: "Pilot Manager", action: "Finalizes phased milestone schedule and data sandbox boundaries for testing" },
        { actor: "Startup", action: "Executes field trial in production sandbox and uploads milestone verification evidence" },
        { actor: "Pilot Manager", action: "Approves milestone → engine generates SHA-256 seal → auto-creates PaymentRequest" }
      ]
    },
    {
      id: 4,
      name: "Stage 4: Post-Pilot & Procurement Handoff",
      tag: "Solves the 'Pilot Trap' & CVC Compliance",
      color: "border-indigo-300 bg-indigo-50 text-indigo-900",
      accent: "bg-indigo-600 text-white",
      badge: "Procurement Officer",
      steps: [
        { actor: "Procurement Officer", action: "Enforces Segregation of Duties (approver ≠ payer); processes milestone payout" },
        { actor: "Procurement Officer", action: "Conducts independent audit of pilot evidence (Validator ≠ Pilot Manager); issues verdict" },
        { actor: "Procurement Officer", action: "Drafts evidence-backed tender specification (BoQ) with proven pilot metrics" },
        { actor: "GeM / MahaTenders", action: "Floats open public tender complying with CVC Circular 04/04/21; records VPR in repository" }
      ]
    }
  ];

  // Auto-progress animation
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStage((prev) => (prev + 1) % stages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [stages.length]);

  return (
    <div className="my-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-orange-600 uppercase tracking-wider">
            <Activity size={14} className="animate-pulse" />
            <span>Interactive Flowchart</span>
          </div>
          <h4 className="text-base sm:text-lg font-bold text-slate-900">
            End-to-End Governance Lifecycle &amp; Procedural Workflow
          </h4>
        </div>
        <div className="text-xs text-slate-500 font-mono">
          Click any stage to inspect step sequence
        </div>
      </div>

      {/* Stage Navigation Pills */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {stages.map((st, idx) => {
          const isSelected = activeStage === idx;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setActiveStage(idx)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected 
                  ? "border-orange-500 bg-orange-50/70 shadow-xs ring-2 ring-orange-500/20" 
                  : "border-slate-200 bg-slate-50/60 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[10px] font-bold text-slate-400">STAGE 0{st.id}</span>
                {isSelected && <span className="h-2 w-2 rounded-full bg-orange-600 animate-ping"></span>}
              </div>
              <div className="text-xs font-bold text-slate-900 truncate">{st.name.split(":")[0]}</div>
              <div className="text-[10px] text-slate-500 truncate mt-0.5">{st.tag}</div>
            </button>
          );
        })}
      </div>

      {/* Visual Step-by-Step Flowchart Container */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${stages[activeStage].accent}`}>
              Stage {stages[activeStage].id}
            </span>
            <span className="font-bold text-sm text-slate-900">{stages[activeStage].name}</span>
          </div>
          <span className="text-xs font-mono font-medium text-slate-500 bg-white px-2.5 py-1 rounded-md border border-slate-200">
            {stages[activeStage].badge}
          </span>
        </div>

        {/* Steps with animated connector lines */}
        <div className="space-y-3 relative">
          {stages[activeStage].steps.map((st, sIdx) => (
            <div key={sIdx} className="flex items-start gap-3 relative">
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-orange-600 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 shadow-2xs">
                  {sIdx + 1}
                </div>
                {sIdx < stages[activeStage].steps.length - 1 && (
                  <div className="w-0.5 h-8 bg-orange-300 my-1"></div>
                )}
              </div>
              <div className="flex-1 bg-white p-3 rounded-xl border border-slate-200 text-xs shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <span className="font-mono font-bold text-[11px] text-orange-700 bg-orange-50 px-2 py-0.5 rounded border border-orange-200 inline-block mr-2">
                    {st.actor}
                  </span>
                  <span className="text-slate-800 font-medium leading-relaxed">{st.action}</span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono shrink-0 hidden sm:block">
                  Verified Audit Step
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// MOTION FLOWCHART 2: Security Sequence Diagram
// Light README style swimlane flowchart showing cryptographic sealing & SoD
// ==========================================
function SecuritySequenceFlowchart() {
  return (
    <div className="my-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-orange-600 uppercase tracking-wider">
          <Lock size={13} />
          <span>Security &amp; Integrity Diagram</span>
        </div>
        <h4 className="text-base sm:text-lg font-bold text-slate-900">
          Milestone Approval, SHA-256 Sealing &amp; Segregated Payout Flow
        </h4>
        <p className="text-xs text-slate-500 mt-1">
          Enforces Segregation of Duties (SoD) &amp; cryptographic evidence immutability (Sandhi Patra).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Step 1 */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 relative">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-sky-700">1. Startup</span>
            <span className="text-[10px] bg-sky-100 text-sky-800 px-1.5 py-0.5 rounded font-mono font-bold">Client</span>
          </div>
          <div className="text-xs text-slate-700 font-medium">
            Executes pilot trial in production sandbox. Uploads benchmark logs &amp; deliverables.
          </div>
          <div className="p-2 bg-white rounded border border-slate-200 font-mono text-[10px] text-sky-700 font-bold">
            POST evidenceFile + testMetrics
          </div>
        </div>

        {/* Step 2 */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 relative">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-amber-700">2. Pilot Manager</span>
            <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-mono font-bold">Reviewer</span>
          </div>
          <div className="text-xs text-slate-700 font-medium">
            Inspects field evidence against target baseline metric. Issues formal approval.
          </div>
          <div className="p-2 bg-white rounded border border-slate-200 font-mono text-[10px] text-amber-700 font-bold">
            approveMilestone(id, proofRef)
          </div>
        </div>

        {/* Step 3 */}
        <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50/50 space-y-2 relative">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-emerald-800">3. Platform Engine</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono font-bold">Cryptographic</span>
          </div>
          <div className="text-xs text-slate-700 font-medium">
            Computes SHA-256 seal of evidence + approverId + timestamp. Auto-creates PaymentRequest.
          </div>
          <div className="p-2 bg-white rounded border border-emerald-300 font-mono text-[10px] text-emerald-700 font-bold truncate">
            SHA-256: 7f83b165...e21a (Sealed)
          </div>
        </div>

        {/* Step 4 */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 relative">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-purple-700">4. Procurement</span>
            <span className="text-[10px] bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded font-mono font-bold">Payer (SoD)</span>
          </div>
          <div className="text-xs text-slate-700 font-medium">
            System enforces: <code className="text-[11px] font-bold text-rose-600">approverId != payerId</code>. Payout processed.
          </div>
          <div className="p-2 bg-white rounded border border-slate-200 font-mono text-[10px] text-purple-700 font-bold">
            processPayment() → Status: PAID
          </div>
        </div>
      </div>

      <div className="p-3 rounded-lg bg-orange-50 border border-orange-200 text-xs text-orange-950 flex items-center justify-between flex-wrap gap-2">
        <span className="font-semibold">
          🛡️ Segregation of Duties Check: If the Pilot Manager attempts to process payment for a milestone they approved, the server action is rejected immediately.
        </span>
        <span className="font-mono text-[11px] text-orange-800 font-bold">Rule: Approver ≠ Payer</span>
      </div>
    </div>
  );
}

// ==========================================
// MOTION FLOWCHART 3: Entity-Relationship Diagram (ERD)
// ==========================================
function DatabaseERDFlowchart() {
  return (
    <div className="my-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-orange-600 uppercase tracking-wider">
          <Database size={13} />
          <span>Entity-Relationship Model</span>
        </div>
        <h4 className="text-base sm:text-lg font-bold text-slate-900">
          Relational Database Schema (3NF Normalized PostgreSQL)
        </h4>
        <p className="text-xs text-slate-500 mt-1">
          Models users, challenges, applications, pilots, cryptographic seals, and immutable audit logs.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-mono text-xs">
        
        {/* Table 1 */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
          <div className="bg-slate-200/80 px-3 py-1.5 font-bold text-slate-800 flex justify-between">
            <span>USER</span>
            <span className="text-[10px] text-slate-500">Core Identity</span>
          </div>
          <div className="p-3 space-y-1 text-[11px]">
            <div className="text-orange-600 font-bold">🔑 id: String (PK)</div>
            <div>email: String (Unique)</div>
            <div>passwordHash: String</div>
            <div>departmentId: String (FK)</div>
            <div className="text-slate-400 text-[10px] pt-1 border-t border-slate-200 mt-1">
              Relations: USER_ROLE (M:N), CHALLENGE (1:N)
            </div>
          </div>
        </div>

        {/* Table 2 */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
          <div className="bg-slate-200/80 px-3 py-1.5 font-bold text-slate-800 flex justify-between">
            <span>CHALLENGE</span>
            <span className="text-[10px] text-slate-500">Problem Statement</span>
          </div>
          <div className="p-3 space-y-1 text-[11px]">
            <div className="text-orange-600 font-bold">🔑 id: String (PK)</div>
            <div>title: String</div>
            <div>baselineMetric: String</div>
            <div>targetMetric: String</div>
            <div>budgetCeiling: Int</div>
            <div>status: ChallengeStatus</div>
            <div className="text-slate-400 text-[10px] pt-1 border-t border-slate-200 mt-1">
              Relations: APPLICATION (1:N), DEPT (N:1)
            </div>
          </div>
        </div>

        {/* Table 3 */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
          <div className="bg-slate-200/80 px-3 py-1.5 font-bold text-slate-800 flex justify-between">
            <span>APPLICATION</span>
            <span className="text-[10px] text-slate-500">Startup Submission</span>
          </div>
          <div className="p-3 space-y-1 text-[11px]">
            <div className="text-orange-600 font-bold">🔑 id: String (PK)</div>
            <div>challengeId: String (FK)</div>
            <div>startupId: String (FK)</div>
            <div>technicalScore: Float?</div>
            <div>costScore: Float?</div>
            <div>status: ApplicationStatus</div>
            <div className="text-slate-400 text-[10px] pt-1 border-t border-slate-200 mt-1">
              Relations: PILOT (1:1), ELIGIBILITY (1:1)
            </div>
          </div>
        </div>

        {/* Table 4 */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
          <div className="bg-slate-200/80 px-3 py-1.5 font-bold text-slate-800 flex justify-between">
            <span>PILOT_MILESTONE</span>
            <span className="text-[10px] text-slate-500">Phased Execution</span>
          </div>
          <div className="p-3 space-y-1 text-[11px]">
            <div className="text-orange-600 font-bold">🔑 id: String (PK)</div>
            <div>pilotId: String (FK)</div>
            <div>description: String</div>
            <div>paymentPct: Int</div>
            <div>approvedById: String (FK)</div>
            <div className="text-emerald-700 font-bold">integritySeal: String (SHA-256)</div>
            <div className="text-slate-400 text-[10px] pt-1 border-t border-slate-200 mt-1">
              Relations: PAYMENT_REQUEST (1:1)
            </div>
          </div>
        </div>

        {/* Table 5 */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
          <div className="bg-slate-200/80 px-3 py-1.5 font-bold text-slate-800 flex justify-between">
            <span>PAYMENT_REQUEST</span>
            <span className="text-[10px] text-slate-500">Financial Tracking</span>
          </div>
          <div className="p-3 space-y-1 text-[11px]">
            <div className="text-orange-600 font-bold">🔑 id: String (PK)</div>
            <div>milestoneId: String (FK)</div>
            <div>amount: Float</div>
            <div>status: PaymentStatus</div>
            <div>processedById: String (FK)</div>
            <div className="text-slate-400 text-[10px] pt-1 border-t border-slate-200 mt-1">
              Enforcement: processedById != approvedById
            </div>
          </div>
        </div>

        {/* Table 6 */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
          <div className="bg-slate-200/80 px-3 py-1.5 font-bold text-slate-800 flex justify-between">
            <span>AUDIT_EVENT</span>
            <span className="text-[10px] text-slate-500">Immutable Trail</span>
          </div>
          <div className="p-3 space-y-1 text-[11px]">
            <div className="text-orange-600 font-bold">🔑 id: String (PK)</div>
            <div>actorId: String (FK)</div>
            <div>action: String</div>
            <div>objectType: String</div>
            <div>objectId: String</div>
            <div>timestamp: DateTime</div>
            <div className="text-slate-400 text-[10px] pt-1 border-t border-slate-200 mt-1">
              Records state delta (oldValue / newValue)
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ==========================================
// MAIN PAGE COMPONENT (Clean README-style documentation)
// ==========================================
export default function DocumentedJourneyPage() {
  const [activeSection, setActiveSection] = useState<string>("summary");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copySnippet = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const navItems = [
    { id: "summary", title: "Executive Summary" },
    { id: "workflow", title: "Process & Workflow Diagram" },
    { id: "part-a", title: "Part A · Software Requirements (SRS)" },
    { id: "part-b", title: "Part B · System Design (SDD)" },
    { id: "part-c", title: "Part C · Legal & Compliance Design" },
    { id: "part-d", title: "Part D · Test Plan & Audit Register" },
    { id: "part-e", title: "Part E · Deployment Plan" },
    { id: "part-f", title: "Part F · Maintenance & Roadmap" },
    { id: "part-g", title: "Part G · Risk Register" },
    { id: "part-h", title: "Part H · Project Management & Journey" },
    { id: "part-i", title: "Part I · User Manual Summaries" },
    { id: "part-j", title: "Part J · Architectural Glossary" },
  ];

  // Scroll spy & reading progress
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scroll = `${(totalScroll / windowHeight) * 100}`;
      setScrollProgress(Number(scroll));

      // Scroll-spy section tracking
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140 && rect.bottom >= 140) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -85;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#1C1B18] font-sans flex flex-col selection:bg-orange-500 selection:text-white">
      
      {/* Top Reading Progress Bar */}
      <div 
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 z-50 transition-all duration-100"
        style={{ width: `${scrollProgress}%` }}
      ></div>

      {/* Sticky Top Header */}
      <header className="border-b border-black/[0.08] bg-[#FFFDF9]/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link 
              href="/" 
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-orange-600 transition-colors bg-white hover:bg-orange-50 px-3 py-1.5 rounded-full border border-slate-200"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Back to Platform</span>
              <span className="sm:hidden">Back</span>
            </Link>
            <div className="h-5 w-px bg-slate-200 hidden sm:block"></div>
            <Link href="/" className="hover:opacity-90 transition-opacity">
              <Logo withText={true} className="w-8 h-8 sm:w-9 sm:h-9" />
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link 
              href="/architecture" 
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-orange-600 bg-white border border-slate-200 px-3.5 py-1.5 rounded-full hover:border-orange-300 transition-colors"
            >
              <Layers size={13} className="text-orange-500" />
              <span>7-Layer Architecture</span>
            </Link>

            <a 
              href="/documented-journey.md" 
              download="UdyamSandhi_SDLC_Documentation.md"
              className="inline-flex items-center gap-1.5 bg-[#E07A1F] hover:bg-[#C75A00] text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-xs"
              title="Download raw markdown document"
            >
              <Download size={13} />
              <span>Download Raw MD</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Documentation Container */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 flex-1 flex flex-col lg:flex-row gap-8 lg:gap-10">
        
        {/* Sticky Left Sidebar (Synced Table of Contents) */}
        <aside className="lg:w-64 shrink-0">
          <div className="lg:sticky lg:top-24 space-y-4">
            
            {/* Metadata Card */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-orange-700 uppercase tracking-wider">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>SIH 2026 Technical Spec</span>
              </div>
              <div className="font-extrabold text-sm text-[#10334A] leading-tight">
                Udyam Sandhi
              </div>
              <div className="text-[11px] text-slate-500 leading-snug">
                Problem Statement SIH26136 · Govt of Maharashtra
              </div>
            </div>

            {/* Synced Table of Contents */}
            <nav className="p-2 rounded-xl border border-slate-200 bg-white shadow-2xs max-h-[calc(100vh-250px)] overflow-y-auto space-y-0.5 text-xs">
              <div className="px-3 py-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                Contents
              </div>
              {navItems.map((item) => {
                const isCurrent = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => scrollTo(e, item.id)}
                    className={`block px-3 py-1.5 rounded-lg font-medium transition-all ${
                      isCurrent 
                        ? "bg-orange-50 text-orange-700 font-bold border-l-2 border-orange-600 pl-2.5" 
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    {item.title}
                  </a>
                );
              })}
            </nav>

            <div className="text-[10px] text-slate-400 font-mono text-center">
              Page Position: {Math.round(scrollProgress)}%
            </div>

          </div>
        </aside>

        {/* Right Article Body (Clean README markdown style) */}
        <article className="flex-1 min-w-0 bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-xs space-y-10">
          
          {/* Document Header */}
          <section id="summary" className="space-y-4 border-b border-slate-200 pb-8 scroll-mt-24">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">
                Smart India Hackathon 2026 · Problem Statement SIH26136 · Government of Maharashtra
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#10334A] tracking-tight leading-tight">
                उद्यम संधि (Udyam Sandhi) — Complete SDLC Documentation &amp; Technical Journey
              </h1>
              <p className="text-sm font-semibold text-slate-600 italic">
                Bridging Emerging Innovators with Government Scale through De-risked Pilots and Direct Procurement
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed">
              <strong>Document Notice:</strong> This document follows standard Software Development Life Cycle (SDLC) structure: Software Requirements Specification (SRS), System Design Document (SDD), Test Plan, Risk Register, Deployment Plan, and Maintenance Plan. It is the authoritative technical record of Udyam Sandhi.
            </div>

            <div className="space-y-2 pt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h3 className="text-base font-bold text-[#10334A]">📌 Executive Summary</h3>
              <p>
                <strong>Udyam Sandhi</strong> addresses the systemic friction that prevents innovative Indian startups and MSMEs from participating in public procurement. Instead of traditional, rigid tendering processes requiring years of prior turnover and prohibitive credentials, the platform establishes a <strong>two-stage, sandbox-to-procurement lifecycle</strong>:
              </p>
              <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-sm text-slate-700">
                <li><strong>Challenge-to-Pilot Pipeline</strong>: Government departments publish operational challenges with baseline metrics. Startups apply with lean Stage A proposals and DPIIT exemptions under <strong>GFR Rule 173(i)</strong>.</li>
                <li><strong>Milestone-Driven Execution &amp; Validation</strong>: Shortlisted startups execute funded, phased pilots with strict milestone verification, cryptographic integrity seals (SHA-256), and role-segregated financial payouts.</li>
                <li><strong>Verified Record &amp; Direct Procurement Fast-Track</strong>: Successful field trials generate immutable <strong>Verified Pilot Records (Sandhi Patra)</strong>, enabling procurement officers to transition directly to open tender specifications on GeM and MahaTenders under <strong>CVC Circular 04/04/21</strong>.</li>
              </ol>
            </div>
          </section>

          {/* Workflow Flowchart Section */}
          <section id="workflow" className="scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-bold text-[#10334A] border-b border-slate-200 pb-2 mb-4">
              🔄 End-to-End Problem to Procurement Workflow
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              The platform implements a transparent, multi-stage governance lifecycle that transitions government problems into validated, legally compliant open procurements.
            </p>

            <WorkflowFlowchart />
          </section>

          {/* PART A: Software Requirements Specification */}
          <section id="part-a" className="space-y-6 border-t border-slate-200 pt-8 scroll-mt-24">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">Part A</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#10334A]">
                Software Requirements Specification (SRS)
              </h2>
            </div>

            {/* A1 */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#10334A]">A1. Introduction</h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <strong>A1.1 Purpose:</strong> This document specifies the functional and non-functional requirements for UdyamSandhi, a platform that structures the journey between a government department&apos;s operational problem and a lawful, evidence-based procurement outcome from an eligible startup.
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <strong>A1.2 Scope:</strong> The system covers challenge definition, startup discovery, staged eligibility and quality-weighted evaluation, pilot execution with milestone tracking, independent validation, and handoff to existing procurement systems (GeM, MahaTenders). It explicitly does not replace those systems, does not process real payments, and does not make legal or procurement decisions autonomously.
              </p>
              
              <div className="pt-2">
                <h4 className="text-xs font-bold text-slate-800 mb-2">A1.3 Definitions, Acronyms, Abbreviations</h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                      <tr><th className="py-2 px-3 w-28">Term</th><th className="py-2 px-3">Meaning</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      <tr><td className="py-2 px-3 font-mono font-bold text-orange-700">PS</td><td className="py-2 px-3">Problem Statement (SIH26136)</td></tr>
                      <tr><td className="py-2 px-3 font-mono font-bold text-orange-700">GFR</td><td className="py-2 px-3">General Financial Rules, 2017 (Government of India)</td></tr>
                      <tr><td className="py-2 px-3 font-mono font-bold text-orange-700">CVC</td><td className="py-2 px-3">Central Vigilance Commission</td></tr>
                      <tr><td className="py-2 px-3 font-mono font-bold text-orange-700">DPIIT</td><td className="py-2 px-3">Department for Promotion of Industry and Internal Trade</td></tr>
                      <tr><td className="py-2 px-3 font-mono font-bold text-orange-700">QCBS</td><td className="py-2 px-3">Quality and Cost Based Selection (Rule 192(iv))</td></tr>
                      <tr><td className="py-2 px-3 font-mono font-bold text-orange-700">MSInS</td><td className="py-2 px-3">Maharashtra State Innovation Society</td></tr>
                      <tr><td className="py-2 px-3 font-mono font-bold text-orange-700">RBAC / SoD</td><td className="py-2 px-3">Role-Based Access Control / Segregation of Duties</td></tr>
                      <tr><td className="py-2 px-3 font-mono font-bold text-orange-700">VPR</td><td className="py-2 px-3">Verified Pilot Record (Sandhi Patra)</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* A2 */}
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-bold text-[#10334A]">A2. Overall Description &amp; Design Constraints</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700">
                <li><strong>No Real Fund Movement:</strong> Must not process real government payments (tracking and audit triggering only; financial settlement via treasury).</li>
                <li><strong>No Sole-Source Awards:</strong> Must not claim or implement sole-source/nomination-basis procurement; complies strictly with open competition.</li>
                <li><strong>Zero AI Decision-Making:</strong> Must not use autonomous AI for eligibility, evaluation, validation, or procurement decisions.</li>
                <li><strong>Existing Legal Authority:</strong> Operates entirely within existing Indian procurement law; introduces no new legal authority.</li>
              </ul>
            </div>

            {/* A3: Full Functional Requirements Matrix */}
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-bold text-[#10334A]">A3. Functional Requirements (FR-01 to FR-20)</h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                    <tr><th className="py-2.5 px-3 w-20">ID</th><th className="py-2.5 px-3">Requirement</th><th className="py-2.5 px-3 w-24">Priority</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {[
                      { id: "FR-01", text: "System shall allow a Challenge Owner to draft a challenge via an 8-step guided wizard", p: "Must" },
                      { id: "FR-02", text: "System shall reject a challenge submission if the target outcome does not contain a measurable value", p: "Must" },
                      { id: "FR-03", text: "System shall reject a challenge submission if evaluation criteria weights do not sum to 100%", p: "Must" },
                      { id: "FR-04", text: "System shall suggest, but never auto-apply, a DPIIT startup exemption under GFR Rule 173(i)", p: "Must" },
                      { id: "FR-05", text: "System shall require an authorized role to approve a challenge before publication", p: "Must" },
                      { id: "FR-06", text: "System shall display published challenges publicly without requiring login", p: "Must" },
                      { id: "FR-07", text: "System shall allow a Startup to maintain one reusable profile across multiple applications", p: "Must" },
                      { id: "FR-08", text: "System shall perform an eligibility check on every application and record a pass/fail reason", p: "Must" },
                      { id: "FR-09", text: "System shall allow a rejected applicant to view the specific rejection reason and re-apply within the window", p: "Should" },
                      { id: "FR-10", text: "System shall compute a Combined Score from Technical and Cost sub-scores per QCBS methodology", p: "Must" },
                      { id: "FR-11", text: "System shall lock an evaluator's score once submitted, preventing silent modification", p: "Must" },
                      { id: "FR-12", text: "System shall allow a Pilot Manager to define milestones with a due date and payment percentage", p: "Must" },
                      { id: "FR-13", text: "System shall compute and display a SHA-256 integrity seal upon milestone approval", p: "Must" },
                      { id: "FR-14", text: "System shall provide a function to re-verify a sealed record's integrity on demand", p: "Must" },
                      { id: "FR-15", text: "System shall auto-generate a payment request the moment a milestone is approved", p: "Must" },
                      { id: "FR-16", text: "System shall prevent the user who approved a milestone from being the same user who processes its payment", p: "Must" },
                      { id: "FR-17", text: "System shall prevent a pilot's Pilot Manager from also acting as that pilot's independent validator", p: "Must" },
                      { id: "FR-18", text: "System shall record every state-changing action to an immutable audit log (actor, action, object, timestamp, old/new value)", p: "Must" },
                      { id: "FR-19", text: "System shall generate a Verified Pilot Record upon successful validation, searchable by other departments", p: "Should" },
                      { id: "FR-20", text: "System shall never present a specific, unverified statistic in user-facing content (Truth In Claims Policy)", p: "Must" },
                    ].map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-mono font-bold text-orange-600">{row.id}</td>
                        <td className="py-2 px-3">{row.text}</td>
                        <td className="py-2 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            row.p =="Must" ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"
                          }`}>{row.p}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* A4: Non-Functional Requirements */}
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-bold text-[#10334A]">A4. Non-Functional Requirements</h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                    <tr><th className="py-2 px-3 w-32">Category</th><th className="py-2 px-3">Requirement</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr><td className="py-2 px-3 font-bold text-slate-900">Performance</td><td className="py-2 px-3">Evaluator review effort must not scale linearly with applicant volume; automated screening filters before human review.</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-slate-900">Security</td><td className="py-2 px-3">Role-based access control enforced server-side on every state-changing action, not merely hidden in the UI.</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-slate-900">Auditability</td><td className="py-2 px-3">Every approval, rejection, and payment status change must be independently traceable to an actor and timestamp.</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-slate-900">Usability</td><td className="py-2 px-3">Challenge creation must not require the Challenge Owner to have any software or IT engineering background.</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-slate-900">Portability</td><td className="py-2 px-3">Local development environment must be reproducible via a single Docker Compose command.</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-slate-900">Compliance</td><td className="py-2 px-3">No feature may imply or grant procurement authority beyond what GFR and CVC rules already provide.</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-slate-900">Data Integrity</td><td className="py-2 px-3">Pilot evidence, once sealed, must be tamper-evident; post-seal alteration must be immediately detectable.</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* A5: Use Cases */}
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-bold text-[#10334A]">A5. Use Cases (UC-01 to UC-07)</h3>
              <div className="space-y-3 text-xs sm:text-sm">
                {[
                  { id: "UC-01", title: "Publish a Challenge", actors: "Challenge Owner, Department Admin", desc: "Challenge Owner drafts challenge via wizard → enters measurable metrics → submits for review → Dept Admin reviews, confirms exemption applicability if suggested → approves and publishes." },
                  { id: "UC-02", title: "Apply to a Challenge", actors: "Startup", desc: "Startup discovers challenge → submits application → system runs automated eligibility check → startup sees pass/fail with specific reason. If ineligible, startup may re-apply within the active window." },
                  { id: "UC-03", title: "Evaluate and Shortlist (QCBS)", actors: "Challenge Owner / Assigned Reviewers", desc: "Evaluators score eligible applications against published weighted criteria → system computes Combined Score → ranked list generated → top-N candidates selected as pilot-eligible." },
                  { id: "UC-04", title: "Execute and Approve a Pilot Milestone", actors: "Startup, Pilot Manager", desc: "Startup submits milestone evidence → Pilot Manager reviews → approves (system generates integrity seal and triggers payment request) or returns with cure period." },
                  { id: "UC-05", title: "Process Payment", actors: "Procurement Officer", desc: "Precondition: Procurement Officer is not the Pilot Manager who approved the milestone. Views pending payment requests → marks status Processing → Paid." },
                  { id: "UC-06", title: "Independently Validate a Pilot", actors: "Procurement Officer", desc: "Precondition: Procurement Officer is not the Pilot Manager for that pilot. Reviews full Pilot Evidence Package → issues verdict (Validated / Conditionally Validated / Not Validated)." },
                  { id: "UC-07", title: "Generate Procurement Handoff", actors: "Procurement Officer", desc: "For a validated pilot, drafts an evidence-based tender specification (BoQ) → hands off to GeM/MahaTenders (external open tender) → records outcome (Scale/Extend/Close)." }
                ].map((uc) => (
                  <div key={uc.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-orange-700 text-xs">{uc.id}: {uc.title}</span>
                      <span className="text-[11px] text-slate-500 font-mono">{uc.actors}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{uc.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* PART B: System Design Document */}
          <section id="part-b" className="space-y-6 border-t border-slate-200 pt-8 scroll-mt-24">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">Part B</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#10334A]">
                System Design Document (SDD)
              </h2>
            </div>

            {/* Architecture Overview */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#10334A]">B1. Architecture Overview</h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                The platform is engineered as a clean 4-tier web architecture leveraging Next.js App Router and Server Actions, eliminating the need for an independent REST API layer while ensuring server-side RBAC enforcement.
              </p>
              
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs space-y-1.5">
                <div className="text-slate-800 font-bold">Client Layer: Modern Desktop &amp; Mobile Web Browser</div>
                <div className="text-slate-400 pl-4">↓ HTTP / HTTPS Session Cookies</div>
                <div className="text-slate-800 font-bold">Presentation: React 19 + TypeScript + Next.js App Router</div>
                <div className="text-slate-400 pl-4">↓ Direct Server Action Dispatch</div>
                <div className="text-slate-800 font-bold">Application Layer: Server Actions (RBAC + GFR Rule Engines)</div>
                <div className="text-slate-400 pl-4">↓ Prisma ORM (Type-Safe Query Builder)</div>
                <div className="text-slate-800 font-bold">Persistence Layer: PostgreSQL 15+ (3NF Relational Schema)</div>
              </div>
            </div>

            {/* Security Diagram */}
            <SecuritySequenceFlowchart />

            {/* B3: Segregation-of-Duty Logic */}
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-bold text-[#10334A]">B3. Low-Level Enforcement Rules (Code Logic)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs space-y-2">
                  <div className="font-bold text-orange-700">Segregation-of-Duty Check (SoD)</div>
                  <pre className="text-[11px] text-slate-800 bg-white p-2.5 rounded border border-slate-200 overflow-x-auto">
{`function processPayment(paymentRequestId, actingUser):
    milestone = getMilestoneFor(paymentRequestId)
    if milestone.approvedById == actingUser.id:
        reject("SoD violation: cannot pay what you approved")
    proceed()`}
                  </pre>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs space-y-2">
                  <div className="font-bold text-orange-700">Conflict-of-Interest Check (CoI)</div>
                  <pre className="text-[11px] text-slate-800 bg-white p-2.5 rounded border border-slate-200 overflow-x-auto">
{`function submitValidation(pilotId, actingUser):
    pilot = getPilot(pilotId)
    if pilot.pilotManagerId == actingUser.id:
        reject("CoI violation: Pilot Manager cannot validate")
    proceed()`}
                  </pre>
                </div>
              </div>
            </div>

            {/* Database ERD */}
            <DatabaseERDFlowchart />

            {/* State Machine */}
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-bold text-[#10334A]">B5. State Machine Design</h3>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs space-y-2">
                <div className="font-bold text-slate-800">Primary Challenge State Flow:</div>
                <div className="bg-white p-2.5 rounded border border-slate-200 text-slate-700 overflow-x-auto whitespace-nowrap">
                  DRAFT → UNDER_REVIEW → APPROVED → PUBLISHED → APPLICATION_WINDOW_CLOSED → ELIGIBILITY_SCREENING → PROPOSAL_EVALUATION → SHORTLIST → PILOT_SELECTION → PILOT → VALIDATION → PROCUREMENT_REVIEW → SCALED / EXTENDED / CLOSED
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div><strong>Milestone Sub-State:</strong> NOT_STARTED → IN_PROGRESS → SUBMITTED → UNDER_REVIEW → APPROVED / REJECTED</div>
                  <div><strong>Payment Sub-State:</strong> NOT_TRIGGERED → REQUESTED → PROCESSING → PAID</div>
                </div>
              </div>
            </div>

            {/* B6: Server Actions Table */}
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-bold text-[#10334A]">B6. Server Action (API) Specification</h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200 font-mono">
                    <tr><th className="py-2 px-3">Action</th><th className="py-2 px-3">Input</th><th className="py-2 px-3">Output</th><th className="py-2 px-3">Authorization</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px] text-slate-700">
                    <tr><td className="py-2 px-3 font-bold text-orange-700">createChallengeDraft</td><td className="py-2 px-3">title, dept, baseline, target, weights</td><td className="py-2 px-3">Challenge (DRAFT)</td><td className="py-2 px-3">Challenge Owner</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-orange-700">submitChallengeForReview</td><td className="py-2 px-3">challengeId</td><td className="py-2 px-3">Challenge (UNDER_REVIEW)</td><td className="py-2 px-3">Challenge Owner</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-orange-700">publishChallengeAction</td><td className="py-2 px-3">challengeId</td><td className="py-2 px-3">Challenge (PUBLISHED)</td><td className="py-2 px-3">Department Admin</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-orange-700">submitApplication</td><td className="py-2 px-3">challengeId, startupId, proposal</td><td className="py-2 px-3">Application (SUBMITTED)</td><td className="py-2 px-3">Startup</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-orange-700">reviewEligibility</td><td className="py-2 px-3">applicationId, decision, reasonCodes</td><td className="py-2 px-3">EligibilityReview</td><td className="py-2 px-3">Department Admin</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-orange-700">submitEvaluationScore</td><td className="py-2 px-3">applicationId, criterionScores</td><td className="py-2 px-3">Evaluation (locked)</td><td className="py-2 px-3">Challenge Owner / Reviewer</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-orange-700">approveMilestone</td><td className="py-2 px-3">milestoneId, evidenceRef</td><td className="py-2 px-3">Milestone (APPROVED) + Hash</td><td className="py-2 px-3">Pilot Manager</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-orange-700">processPayment</td><td className="py-2 px-3">paymentRequestId</td><td className="py-2 px-3">PaymentRequest (PAID)</td><td className="py-2 px-3">Procurement Officer (SoD)</td></tr>
                    <tr><td className="py-2 px-3 font-bold text-orange-700">submitValidation</td><td className="py-2 px-3">pilotId, verdict</td><td className="py-2 px-3">VerifiedPilotRecord</td><td className="py-2 px-3">Validator (!= Pilot Manager)</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* PART C: Legal & Compliance Design */}
          <section id="part-c" className="space-y-6 border-t border-slate-200 pt-8 scroll-mt-24">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">Part C</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#10334A]">
                Legal &amp; Compliance Design (GFR &amp; CVC Matrix)
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              UdyamSandhi operationalizes provisions of Indian public procurement law that are commonly overlooked by departments due to fear of audit objections:
            </p>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                  <tr><th className="py-2.5 px-3 w-40">Provision</th><th className="py-2.5 px-3">Application in System Design</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#10334A]">GFR Rule 173(i)</td>
                    <td className="py-2.5 px-3">Exemption for startups from prior turnover and experience is suggested during challenge creation. Requires explicit human confirmation by the Department Admin, recorded with an immutable audit event.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#10334A]">GFR Rule 170(i)</td>
                    <td className="py-2.5 px-3">EMD (Earnest Money Deposit) exemption flag surfaced alongside 173(i) for DPIIT-recognized applicants, eliminating upfront cash deposit barriers.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#10334A]">GFR Rule 192(iv)</td>
                    <td className="py-2.5 px-3">Enforced structurally via FR-03 (criteria weights sum to 100%) and the Combined QCBS Score formula, capping cost&apos;s share to prevent low-cost inferior solutions from winning.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#10334A]">CVC Circular 04/04/21</td>
                    <td className="py-2.5 px-3">Direct/sole-source award is strictly prohibited; the procurement handoff outputs open tender specifications (BoQ) for transparent public contest on GeM/MahaTenders.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* PART D: Test Plan & Audit Register */}
          <section id="part-d" className="space-y-6 border-t border-slate-200 pt-8 scroll-mt-24">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">Part D</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#10334A]">
                Test Plan &amp; Audit Register
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              This register reflects actual results from our internal codebase audit. Statuses are reported honestly, including current test failures resulting from role simplification, consistent with our Truth in Claims standard.
            </p>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 w-16">ID</th>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-3">Expected Result</th>
                    <th className="py-2.5 px-3">Actual Result</th>
                    <th className="py-2.5 px-3 w-32">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {[
                    { id: "TC-01", desc: "Dept Admin publishes challenge", exp: "Publish succeeds", act: "Blocked — action authorises old role check", pass: false },
                    { id: "TC-02", desc: "Startup applies to challenge", exp: "Apply action functional", act: "Legacy sub-role check hidden in some views", pass: false },
                    { id: "TC-03", desc: "Pilot Manager approves milestone", exp: "Approval succeeds, seal generated", act: "Blocked — approval assigned to old role check", pass: false },
                    { id: "TC-04", desc: "Approver attempts to process payment", exp: "Blocked with Segregation of Duties error", act: "Correctly blocked by server-side guard", pass: true },
                    { id: "TC-05", desc: "Evaluator with declared COI scores", exp: "Score submission blocked", act: "Correctly blocked and locked", pass: true },
                    { id: "TC-06", desc: "Evidence altered after sealing", exp: "Hash mismatch detected", act: "SHA-256 seal mismatch instantly detected", pass: true },
                    { id: "TC-07", desc: "Pilot Manager validates own pilot", exp: "Action blocked by COI check", act: "No server-side enforcement currently exists", pass: false },
                    { id: "TC-08", desc: "Weights sum to 95% validation", exp: "Submission rejected", act: "Correctly rejected by validation engine", pass: true },
                    { id: "TC-09", desc: "Non-numeric target outcome", exp: "Submission rejected", act: "Correctly rejected with validation error", pass: true },
                  ].map((tc) => (
                    <tr key={tc.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono font-bold text-slate-800">{tc.id}</td>
                      <td className="py-2 px-3 font-medium text-slate-900">{tc.desc}</td>
                      <td className="py-2 px-3">{tc.exp}</td>
                      <td className="py-2 px-3 text-slate-600">{tc.act}</td>
                      <td className="py-2 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          tc.pass ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}>
                          {tc.pass ? "PASS" : "FAIL — Remediation Scoped"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed">
              <strong>Remediation Note:</strong> TC-01, TC-02, TC-03, and TC-07 correspond to a known role-permission migration gap where our initial 10-role model was simplified to 5 roles. The exact file and line fixes are fully scoped.
            </div>
          </section>

          {/* PART E: Deployment Plan */}
          <section id="part-e" className="space-y-6 border-t border-slate-200 pt-8 scroll-mt-24">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">Part E</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#10334A]">
                Deployment Plan
              </h2>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                  <tr><th className="py-2 px-3 w-32">Environment</th><th className="py-2 px-3">Purpose</th><th className="py-2 px-3">Configuration</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr><td className="py-2 px-3 font-bold text-slate-900">Local / Development</td><td className="py-2 px-3">Feature dev &amp; hackathon prototype</td><td className="py-2 px-3">Docker Compose (local PostgreSQL 15), <code>npm run dev</code></td></tr>
                  <tr><td className="py-2 px-3 font-bold text-slate-900">Staging (Roadmap)</td><td className="py-2 px-3">Pre-production evaluation &amp; UAT</td><td className="py-2 px-3">Containerized deployment, seeded with anonymized representative data</td></tr>
                  <tr><td className="py-2 px-3 font-bold text-slate-900">Production (Roadmap)</td><td className="py-2 px-3">Live departmental GovTech usage</td><td className="py-2 px-3">Managed PostgreSQL, Vercel Edge Runtime, Auth.js with Gov SSO, S3 object storage</td></tr>
                </tbody>
              </table>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong>Rollback Strategy:</strong> Schema migrations are additive and tracked via Prisma Migrate. In the event of a deployment regression, state rollbacks are executed by pointing back to the preceding tagged commit without destructive data alteration.
            </p>
          </section>

          {/* PART F: Maintenance Plan */}
          <section id="part-f" className="space-y-6 border-t border-slate-200 pt-8 scroll-mt-24">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">Part F</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#10334A]">
                Maintenance Plan &amp; Roadmap
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <h4 className="font-bold text-[#10334A]">Bug Fixes &amp; Priority Remediation</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Role-permission remediation (Part D) is the first priority; tracked against exact server action locations identified in the internal audit.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <h4 className="font-bold text-[#10334A]">Roadmap Features</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  DPIIT/GeM live integration, S3 object storage, Auth.js Parichay SSO, and search-at-scale (Redis) — each to be scoped as an isolated release.
                </p>
              </div>
            </div>
          </section>

          {/* PART G: Risk Register */}
          <section id="part-g" className="space-y-6 border-t border-slate-200 pt-8 scroll-mt-24">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">Part G</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#10334A]">
                Risk Register &amp; Strategic Mitigation
              </h2>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 w-16">ID</th>
                    <th className="py-2.5 px-3">Risk Event</th>
                    <th className="py-2.5 px-3 w-20">Likelihood</th>
                    <th className="py-2.5 px-3 w-20">Impact</th>
                    <th className="py-2.5 px-3">Mitigation Strategy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {[
                    { id: "R-01", risk: "Officers resist adoption due to cultural risk-aversion around startups", l: "High", i: "High", mit: "Platform framed and built as audit-ready protection for the officer, not surveillance." },
                    { id: "R-02", risk: "Startups distrust a new, unproven government platform", l: "Medium", i: "Medium", mit: "Launch through an established trusted body (MSInS) for inherited credibility." },
                    { id: "R-03", risk: "Evidence exaggerated or gamed by an applicant", l: "Medium", i: "High", mit: "Independent validation (separate from Pilot Manager) plus SHA-256 tamper-evident sealing." },
                    { id: "R-04", risk: "Departments lack technical capacity to operate the platform", l: "Medium", i: "Medium", mit: "Guided step-by-step wizards; no technical expertise required." },
                    { id: "R-05", risk: "Live GeM/DPIIT integration delayed or denied", l: "High", i: "Low", mit: "Platform delivers full core value standalone; integrations are additive, not a dependency." },
                    { id: "R-06", risk: "Usage grows faster than current architecture", l: "Low", i: "Medium", mit: "Caching and search-at-scale already identified as roadmap items, not unplanned gaps." },
                    { id: "R-07", risk: "Role-permission implementation drift", l: "Realized", i: "High", mit: "Fully scoped remediation; test cases re-run after fix; documented openly in Part D." },
                  ].map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono font-bold text-orange-700">{r.id}</td>
                      <td className="py-2 px-3 font-medium text-slate-900">{r.risk}</td>
                      <td className="py-2 px-3 font-mono">{r.l}</td>
                      <td className="py-2 px-3 font-mono">{r.i}</td>
                      <td className="py-2 px-3 text-slate-600">{r.mit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* PART H: Project Management & Journey */}
          <section id="part-h" className="space-y-6 border-t border-slate-200 pt-8 scroll-mt-24">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">Part H</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#10334A]">
                Project Management, WBS &amp; Evolution Change Log
              </h2>
            </div>

            <div className="space-y-4">
              <h3 className="text-base font-bold text-[#10334A]">H1. Work Breakdown Structure (Tiered Scope)</h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                    <tr><th className="py-2 px-3 w-24">Tier</th><th className="py-2 px-3">Scope</th><th className="py-2 px-3 w-28">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr><td className="py-2 px-3 font-bold">Tier 0</td><td className="py-2 px-3">Challenge creation, application intake, eligibility screening, milestone tracking, payment status, audit trail</td><td className="py-2 px-3 text-emerald-700 font-bold">Built</td></tr>
                    <tr><td className="py-2 px-3 font-bold">Tier 1</td><td className="py-2 px-3">Startup registry, tag-based discovery, simplified evaluation scoring</td><td className="py-2 px-3 text-emerald-700 font-bold">Built</td></tr>
                    <tr><td className="py-2 px-3 font-bold">Tier 2</td><td className="py-2 px-3">Independent validation UI, procurement transition, knowledge repository</td><td className="py-2 px-3 text-amber-700 font-bold">Partially built</td></tr>
                    <tr><td className="py-2 px-3 font-bold">Tier 3</td><td className="py-2 px-3">Live external integrations (DPIIT API, GeM tender API), ML recommendation</td><td className="py-2 px-3 text-slate-500 font-bold">Roadmap</td></tr>
                  </tbody>
                </table>
              </div>

              <h3 className="text-base font-bold text-[#10334A] pt-2">H2. Change Log &amp; Journey</h3>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-700 space-y-2">
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  <li><strong>Initial Design:</strong> Started with a 10-role model (Dept Admin, Challenge Owner, Government Approver, Procurement Officer, Evaluator, Pilot Manager, Validator, Startup Admin, Startup Team Member, Auditor).</li>
                  <li><strong>Simplification:</strong> To make the user journey intuitive and reduce demonstration cognitive load, the role model was streamlined to 5 core roles (Department Admin, Challenge Owner, Pilot Manager, Procurement Officer, Startup).</li>
                  <li><strong>Internal Code Audit:</strong> Discovered that while UI components were successfully simplified, select backend server actions still enforced legacy sub-role checks.</li>
                  <li><strong>Truth in Claims Correction:</strong> Removed overclaims regarding automated screening; documented honest remediation tasks in Part D.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* PART I: User Manual Summaries */}
          <section id="part-i" className="space-y-6 border-t border-slate-200 pt-8 scroll-mt-24">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">Part I</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#10334A]">
                User Manual Summaries (By Role)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="font-bold text-orange-700 uppercase text-[10px]">Role 01</div>
                <div className="font-bold text-slate-900 text-sm">Challenge Owner</div>
                <div className="text-slate-600 leading-relaxed">
                  Log in, navigate to Challenge Studio, complete the 8-step wizard, ensure weights sum to 100%, and submit for review. Monitor applications and execute QCBS scoring.
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="font-bold text-orange-700 uppercase text-[10px]">Role 02</div>
                <div className="font-bold text-slate-900 text-sm">Department Admin</div>
                <div className="text-slate-600 leading-relaxed">
                  Approve or return challenge drafts with remarks. Confirm GFR 173(i) startup exemptions with audit confirmation. Assign team members to roles.
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="font-bold text-orange-700 uppercase text-[10px]">Role 03</div>
                <div className="font-bold text-slate-900 text-sm">Startup / Vendor</div>
                <div className="text-slate-600 leading-relaxed">
                  Maintain one reusable profile. Discover open challenges without login walls. Submit Stage A proposals with DPIIT exemptions. Upload milestone proof during trials.
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="font-bold text-orange-700 uppercase text-[10px]">Role 04</div>
                <div className="font-bold text-slate-900 text-sm">Pilot Manager</div>
                <div className="text-slate-600 leading-relaxed">
                  Define concrete milestone schedules and sandbox boundaries. Review test evidence and approve or return milestones (auto-triggering SHA-256 seal and payment request).
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1 sm:col-span-2">
                <div className="font-bold text-orange-700 uppercase text-[10px]">Role 05</div>
                <div className="font-bold text-slate-900 text-sm">Procurement Officer</div>
                <div className="text-slate-600 leading-relaxed">
                  Process milestone payment requests (strictly prevented from paying for milestones approved by themselves). Conduct independent pilot validation appraisals. Generate GeM/MahaTenders specifications for open scaled procurement.
                </div>
              </div>
            </div>
          </section>

          {/* PART J: Glossary */}
          <section id="part-j" className="space-y-6 border-t border-slate-200 pt-8 scroll-mt-24">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 uppercase">Part J</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#10334A]">
                Architectural Glossary
              </h2>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                  <tr><th className="py-2.5 px-3 w-36">Term</th><th className="py-2.5 px-3">Definition</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#10334A]">Pilot Trap</td>
                    <td className="py-2.5 px-3">The documented gap where a successfully piloted, validated solution has no legal pathway into a scaled procurement contract, due to open-tendering requirements.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#10334A]">Sandhi Patra</td>
                    <td className="py-2.5 px-3">The platform&apos;s term for a hash-sealed Verified Pilot Record — &quot;accord document&quot; certifying that field trial milestones satisfied technical criteria.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#10334A]">QCBS</td>
                    <td className="py-2.5 px-3">Quality and Cost Based Selection — an objective evaluation methodology weighting technical quality alongside cost, rather than cost alone (GFR Rule 192(iv)).</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#10334A]">Tamper-Evident</td>
                    <td className="py-2.5 px-3">A cryptographic property where any alteration to a record after sealing is detectable via SHA-256 hash recalculation, distinct from &quot;legally immutable&quot;.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#10334A]">Golden Path</td>
                    <td className="py-2.5 px-3">The single, fully demonstrable end-to-end user journey used for live demonstration and evaluator audit verification.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

        </article>
      </div>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-6 text-center text-xs text-slate-500">
        &copy; 2026 Udyam Sandhi · Smart India Hackathon (SIH 2026) · Problem Statement SIH26136 · Government of Maharashtra
      </footer>
    </div>
  );
}
