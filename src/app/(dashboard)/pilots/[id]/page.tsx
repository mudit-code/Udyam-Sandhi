import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { MilestoneList, IndependentValidationForm, PilotWorkspaceRefreshButton, TransferToProcurementButton, ProcuredSolutionBanner } from "./PilotClientComponents";
import { PilotRatingModal } from "./PilotRatingModal";
import { Target, ArrowLeft, CheckCircle2, ShieldCheck, Activity, Star, FileCheck, Lock } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PilotWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const pilot = await prisma.pilot.findUnique({
    where: { id: resolvedParams.id },
    include: {
      challenge: { include: { department: true, guardrails: true } },
      application: { include: { startup: true } },
      milestones: {
        include: { paymentRequest: true, approvedBy: true, submittedBy: true },
        orderBy: { dueDate: 'asc' }
      },
      validationReviews: { include: { validator: true } },
      fieldFeedback: {
        include: { submittedBy: { select: { name: true } } },
        orderBy: { submittedAt: 'desc' }
      },
      verifiedRecord: {
        include: { procurementReview: true }
      }
    }
  });

  const existingProcurementTask = await prisma.task.findFirst({
    where: {
      topic: { contains: pilot?.challenge.title || "" },
      departmentId: pilot?.challenge.departmentId || undefined
    }
  });

  if (!pilot) notFound();

  const isStartup = user.roles.some((r: any) => (r.role?.name || r.role || r.name) === 'STARTUP');
  const isGovReviewer = user.roles.some((r: any) => ['PILOT_MANAGER', 'DEPARTMENT_ADMIN', 'CHALLENGE_OWNER'].includes(r.role?.name || r.role || r.name));
  const isPilotManager = user.roles.some((r: any) => (r.role?.name || r.role || r.name) === 'PILOT_MANAGER') && !isStartup;
  const isDeptAdmin = user.roles.some((r: any) => ['DEPARTMENT_ADMIN', 'ADMIN'].includes(r.role?.name || r.role || r.name));
  const canViewFeedback = isPilotManager || isDeptAdmin;
  const isValidator = user.roles.some((r: any) => (r.role?.name || r.role || r.name) === 'PROCUREMENT_OFFICER');
  const isPaymentProcessor = user.roles.some((r: any) => ['PROCUREMENT_OFFICER', 'DEPARTMENT_ADMIN', 'ADMIN'].includes(r.role?.name || r.role || r.name));

  // Check if pilot is currently in active trial state
  const isActivePilot = pilot.status === 'PILOT_ACTIVE' || pilot.status === 'ACTIVE';

  // Basic auth
  if (isStartup && pilot.application.startupId !== user.startupId) notFound();

  const allMilestonesApproved = pilot.milestones.length > 0 && pilot.milestones.every(m => m.status === 'APPROVED');
  const isCompleted = pilot.status === 'COMPLETED' || pilot.status === 'VALIDATED' || allMilestonesApproved;
  const isTransferred = Boolean(
    pilot.verifiedRecord?.status?.includes('PROCURE') ||
    pilot.verifiedRecord?.status === 'SCALE' ||
    (existingProcurementTask && existingProcurementTask.status?.includes('Procure'))
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-6">
      
      {/* ========================================================= */}
      {/* 1. FULL-WIDTH HERO HEADER: NAVIGATION, STATUS & ACTIONS   */}
      {/* ========================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Breadcrumb, Title & Status Badges */}
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href="/pilots"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft size={13} />
                <span>All Pilots</span>
              </Link>
              <span className="text-slate-300">/</span>
              <span className="text-xs font-semibold text-slate-500 truncate max-w-[200px] sm:max-w-xs">
                {pilot.challenge.title}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 flex-wrap">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#10334A] tracking-tight">
                Pilot Workspace
              </h1>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${
                  pilot.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
                  isActivePilot ? 'bg-blue-50 text-blue-800 border-blue-200' :
                  'bg-slate-100 text-slate-700 border-slate-200'
                }`}>
                  Status: {pilot.status}
                </span>
                {isDeptAdmin && (
                  <span className="bg-amber-50 text-amber-900 border border-amber-300 px-2.5 py-0.5 text-xs rounded-full font-bold">
                    Department Admin (View Only)
                  </span>
                )}
                {pilot.status === 'COMPLETED' && (
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-xs rounded-full font-semibold">
                    ✓ Workspace Submitted & Completed
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>Startup: <strong className="text-slate-900 font-semibold">{pilot.application.startup.name}</strong></span>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <span>Challenge: <strong className="text-slate-900 font-semibold">{pilot.challenge.title}</strong></span>
              {pilot.challenge.department?.name && (
                <>
                  <span className="text-slate-300 hidden sm:inline">•</span>
                  <span className="text-slate-500 font-medium">{pilot.challenge.department.name}</span>
                </>
              )}
            </p>
          </div>

          {/* Right: Live Data Sync Toolbar & Completion Action */}
          <div className="flex items-center gap-2.5 flex-wrap shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
            <PilotWorkspaceRefreshButton pilotId={pilot.id} variant="header" />

            {/* Transfer to Procurement Officer Action - for Dept Admin */}
            {isDeptAdmin && (
              <TransferToProcurementButton 
                pilotId={pilot.id}
                challengeTitle={pilot.challenge.title}
                startupName={pilot.application.startup.name}
                departmentName={pilot.challenge.department?.name || 'General'}
                pilotScope={pilot.challenge.pilotScope}
                baselineMetric={pilot.challenge.baselineValue !== null && pilot.challenge.baselineValue !== undefined ? `${pilot.challenge.baselineValue} ${pilot.challenge.measureUnit || ''}` : pilot.challenge.baselineMetric}
                targetMetric={pilot.challenge.targetValue !== null && pilot.challenge.targetValue !== undefined ? `${pilot.challenge.targetValue} ${pilot.challenge.measureUnit || ''}` : pilot.challenge.targetMetric}
                isCompleted={isCompleted}
                isTransferred={isTransferred}
                verifiedRecordId={pilot.verifiedRecord?.id || null}
                procurementStatus={pilot.verifiedRecord?.status || existingProcurementTask?.status || null}
              />
            )}

            {/* Submit Completed Workspace Button - Strictly for Pilot Manager on Active Pilots */}
            {isPilotManager && isActivePilot && (
              <PilotRatingModal 
                pilotId={pilot.id} 
                pilotTitle={pilot.challenge.title} 
                startupName={pilot.application.startup.name} 
                allMilestonesApproved={allMilestonesApproved}
              />
            )}
          </div>
        </div>
      </div>

      {/* Procured Solution Banner — visible to Startups, Dept Admin, Pilot Manager */}
      {pilot.verifiedRecord && (
        <ProcuredSolutionBanner 
          verifiedRecord={pilot.verifiedRecord} 
          pilotTitle={pilot.challenge.title} 
          startupName={pilot.application.startup.name} 
        />
      )}

      {/* ========================================================= */}
      {/* 2. FULL-WIDTH SCOPE & PERFORMANCE TARGETS GRID           */}
      {/* ========================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
              <Target size={16} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#10334A]">Scope & Target Metrics</h2>
              <p className="text-xs text-slate-500">Contractual deliverables, baseline thresholds, and guardrails</p>
            </div>
          </div>
        </div>

        {/* 4-Card Responsive Metric Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Metric 1: Target Metric */}
          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Target Metric</span>
              <div className="text-sm sm:text-base font-extrabold text-[#10334A] mt-1 break-words">
                {pilot.challenge.targetValue !== null ? `${pilot.challenge.targetValue} ${pilot.challenge.measureUnit || ''}` : (pilot.challenge.targetMetric || 'N/A')}
              </div>
            </div>
            <span className="text-[11px] text-slate-500 mt-2 block pt-2 border-t border-slate-200/60">
              Baseline: <strong className="text-slate-700">{pilot.challenge.baselineValue !== null ? `${pilot.challenge.baselineValue} ${pilot.challenge.measureUnit || ''}` : (pilot.challenge.baselineMetric || 'N/A')}</strong>
            </span>
          </div>

          {/* Metric 2: Performance Measure */}
          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Success Measure</span>
              <div className="text-sm sm:text-base font-bold text-slate-800 mt-1 line-clamp-2">
                {pilot.challenge.measureName || pilot.challenge.pilotSuccessCriteria || 'Field Execution Performance'}
              </div>
            </div>
            <span className="text-[11px] text-blue-700 font-semibold mt-2 block pt-2 border-t border-slate-200/60 flex items-center gap-1">
              <Activity size={12} /> Live Evaluated
            </span>
          </div>

          {/* Metric 3: Duration & Milestones */}
          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Duration & Milestones</span>
              <div className="text-sm sm:text-base font-extrabold text-[#10334A] mt-1">
                {pilot.challenge.durationDays ? `${pilot.challenge.durationDays} Days` : (pilot.challenge.pilotDuration || '90 Days')}
              </div>
            </div>
            <span className="text-[11px] text-slate-500 mt-2 block pt-2 border-t border-slate-200/60">
              {pilot.milestones.length} Contractual Milestone{pilot.milestones.length === 1 ? '' : 's'}
            </span>
          </div>

          {/* Metric 4: Startup Entity */}
          <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Deployed Innovator</span>
              <div className="text-sm sm:text-base font-bold text-slate-900 mt-1 truncate" title={pilot.application.startup.name}>
                {pilot.application.startup.name}
              </div>
            </div>
            <span className="text-[11px] text-emerald-700 font-semibold mt-2 block pt-2 border-t border-slate-200/60 flex items-center gap-1">
              <CheckCircle2 size={12} /> Active Sandbox Stage
            </span>
          </div>
        </div>

        {/* Pilot Scope Details and Guardrails */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-1">
          {pilot.challenge.pilotScope && (
            <div className="bg-slate-50/60 border border-slate-200/70 rounded-xl p-3.5 text-xs">
              <span className="font-bold text-slate-700 block mb-1">Pilot Scope Statement</span>
              <p className="text-slate-600 leading-relaxed break-words">{pilot.challenge.pilotScope}</p>
            </div>
          )}

          {pilot.challenge.guardrails && pilot.challenge.guardrails.length > 0 && (
            <div className="bg-amber-50/60 border border-amber-200/70 rounded-xl p-3.5 text-xs">
              <div className="flex items-center gap-1.5 mb-2">
                <ShieldCheck size={14} className="text-amber-700 shrink-0" />
                <span className="font-bold text-amber-900">Operational Guardrails</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pilot.challenge.guardrails.map((g: any) => (
                  <span key={g.id} className="bg-white border border-amber-200 text-amber-900 font-medium px-2.5 py-1 rounded-lg text-[11px]">
                    {g.name}: <strong>{g.direction === 'AT_LEAST' ? '≥' : '≤'} {g.value} {g.unit}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. MAIN WORKSPACE GRID: MILESTONES & SIDEBAR              */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* Left Column: Milestones & Evidence Workspace (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base sm:text-lg font-bold text-[#10334A]">Milestones & Evidence</h2>
                  <span className="text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-0.5 rounded-full">
                    {pilot.milestones.filter((m: any) => m.status === 'APPROVED').length} / {pilot.milestones.length} Verified
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Track milestone progression, verify uploaded telemetry logs, and sign off deliverables
                </p>
              </div>
              <PilotWorkspaceRefreshButton pilotId={pilot.id} variant="section" />
            </div>

            <MilestoneList 
              milestones={pilot.milestones} 
              isStartup={isStartup} 
              isPilotManager={isPilotManager} 
              isDeptAdmin={isDeptAdmin} 
              isPaymentProcessor={isPaymentProcessor} 
              isDemoApplication={pilot.application.isDemo}
              userId={user.id} 
            />
          </div>
        </div>

        {/* Right Column: Feedback, Ratings & Validation (4 cols on lg) */}
        <div className="lg:col-span-4 space-y-6 min-w-0">
          
          {/* Field Feedback & Ratings - Pilot Manager & Dept Admin */}
          {canViewFeedback && (
            <div className="bg-white border border-orange-200 rounded-2xl p-4 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold shrink-0">
                    <Star size={14} className="fill-orange-500 text-orange-500" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Field Feedback & Ratings</h3>
                </div>
                <span className="text-[10px] font-bold bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full border border-orange-200 shrink-0">
                  {isPilotManager ? "Pilot Manager" : "Dept Admin (View Only)"}
                </span>
              </div>
              
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                {isDeptAdmin 
                  ? "Field feedback and rating recorded by Pilot Manager after all milestones complete."
                  : "Review on-site field user ratings and evaluations for this pilot."}
              </p>

              {pilot.fieldFeedback && pilot.fieldFeedback.length > 0 ? (
                <div className="mb-4 bg-orange-50/70 border border-orange-200/80 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Average Score</span>
                    <div className="font-extrabold text-orange-600 text-lg flex items-center gap-1">
                      <span>★</span>
                      <span>{(pilot.fieldFeedback.reduce((s: number, f: any) => s + f.rating, 0) / pilot.fieldFeedback.length).toFixed(1)}</span>
                      <span className="text-xs text-slate-400 font-normal">/ 5.0</span>
                    </div>
                  </div>
                  <span className="text-xs text-slate-600 font-semibold bg-white border border-orange-200 px-2.5 py-1 rounded-lg">
                    {pilot.fieldFeedback.length} {pilot.fieldFeedback.length === 1 ? "review" : "reviews"}
                  </span>
                </div>
              ) : (
                <div className="mb-4 p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-800 font-medium">
                  {pilot.status === 'COMPLETED'
                    ? "Pilot workspace completed."
                    : "No field evaluations recorded yet. Evaluation rating is unlocked once all milestones are verified."}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                {isPilotManager && isActivePilot && (
                  <PilotRatingModal 
                    pilotId={pilot.id} 
                    pilotTitle={pilot.challenge.title} 
                    startupName={pilot.application.startup.name} 
                    variant="compact"
                    allMilestonesApproved={allMilestonesApproved}
                  />
                )}
                {isPilotManager && !allMilestonesApproved ? (
                  <button
                    type="button"
                    disabled
                    title="Feedback rating is locked until all milestone deliverables & evidence are verified by the Pilot Manager."
                    className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-slate-400 border border-slate-200 bg-slate-100 px-3 py-2 rounded-xl text-center shadow-2xs cursor-not-allowed opacity-75"
                  >
                    <Lock size={12} />
                    <span>View Field Feedback (Locked)</span>
                  </button>
                ) : (
                  <Link
                    href={`/pilots/${resolvedParams.id}/feedback`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-orange-800 border border-orange-300 bg-white hover:bg-orange-50 px-3 py-2 rounded-xl transition-colors text-center shadow-2xs"
                  >
                    <span>View Field Feedback</span>
                    <span>&rarr;</span>
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Independent Validation Form for Validator */}
          {isValidator && pilot.status === 'PILOT_ACTIVE' && allMilestonesApproved && (
            <IndependentValidationForm pilotId={pilot.id} />
          )}

          {/* Validation History Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
                  <FileCheck size={14} />
                </div>
                <h3 className="text-sm font-bold text-[#10334A]">Validation History</h3>
              </div>
              <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                {pilot.validationReviews.length} {pilot.validationReviews.length === 1 ? "review" : "reviews"}
              </span>
            </div>

            {pilot.validationReviews.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">No validation reviews recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {pilot.validationReviews.map((rev: any) => (
                  <div key={rev.id} className="text-xs border border-slate-200/80 rounded-xl p-3 bg-slate-50/50 space-y-1">
                    <div className="flex items-center justify-between gap-1 flex-wrap">
                      <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                        rev.verdict === 'VALIDATED' 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                          : 'bg-red-100 text-red-800 border border-red-200'
                      }`}>
                        {rev.verdict}
                      </span>
                      <span className="text-[10px] text-slate-400">{new Date(rev.reviewedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium pt-1">
                      Validator: <strong className="text-slate-700">{rev.validator.name}</strong>
                    </div>
                    {rev.notes && (
                      <p className="text-slate-600 text-xs mt-1 leading-relaxed break-words">{rev.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}

