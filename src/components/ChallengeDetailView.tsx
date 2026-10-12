/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import {
  formatINR,
  computeChangeRequired,
  formatIST,
  formatISTDateTime,
  DEFAULT_SCORING_GUIDES,
} from "@/lib/challengeValidation";
import {
  Tag,
  Calendar,
  Clock,
  ShieldCheck,
  TrendingDown,
  Layers,
  Award,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  FileText,
  AlertTriangle,
} from "lucide-react";

interface ChallengeDetailViewProps {
  challenge: any;
  user?: any;
}

export function ChallengeDetailView({ challenge, user }: ChallengeDetailViewProps) {
  const isLoggedIn = Boolean(user);
  const isOwnerOrApprover = Boolean(
    user &&
      (user.id === challenge.ownerUserId ||
        user.roles?.some((r: any) =>
          ["DEPARTMENT_ADMIN", "CHALLENGE_OWNER", "PROCUREMENT_OFFICER"].includes(
            r.role?.name || r.name || r
          )
        ))
  );

  const baselineNum =
    typeof challenge.baselineValue === "number"
      ? challenge.baselineValue
      : parseFloat(challenge.baselineValue);
  const targetNum =
    typeof challenge.targetValue === "number"
      ? challenge.targetValue
      : parseFloat(challenge.targetValue);
  const changeRequired = computeChangeRequired(
    isNaN(baselineNum) ? null : baselineNum,
    isNaN(targetNum) ? null : targetNum
  );

  const unitDisplay =
    challenge.measureUnit === "other"
      ? challenge.measureUnitOther || "units"
      : challenge.measureUnit || "";

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-200">
      
      {/* SECTION 1: WHAT IS THE PROBLEM? */}
      <section className="w-full bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-600"></span>
            <h2 className="text-lg sm:text-xl font-bold text-[#10334A]">
              1. Operational Problem Statement
            </h2>
          </div>
          <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
            Visibility: Public
          </span>
        </div>

        <div className="space-y-4 text-sm">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Title
            </span>
            <p className="text-lg font-extrabold text-[#10334A] leading-snug">
              {challenge.title}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Department
              </span>
              <p className="font-semibold text-slate-700">
                {challenge.department?.name || "Government Department"}
              </p>
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Area Tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(challenge.areaTags && challenge.areaTags.length > 0
                  ? challenge.areaTags
                  : [challenge.domain || "Urban Infrastructure"]
                ).map((tag: string) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-orange-50 text-orange-700 font-bold text-xs rounded-lg border border-orange-200"
                  >
                    <Tag size={12} /> {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Problem Description
            </span>
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100 text-slate-800 leading-relaxed whitespace-pre-wrap">
              {challenge.problemDescription || challenge.problemBackground || "No description provided."}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: HOW WILL WE KNOW IT IS FIXED? */}
      <section className="w-full bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
            <h2 className="text-lg sm:text-xl font-bold text-[#10334A]">
              2. Target Metrics, Baseline &amp; Guardrails
            </h2>
          </div>
          <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
            Visibility: Public / Authenticated
          </span>
        </div>

        {/* Primary Metric Showcase */}
        <div className="bg-gradient-to-r from-blue-50/80 to-indigo-50/80 p-5 rounded-2xl border border-blue-100 space-y-4">
          <div className="text-xs font-bold text-blue-900 uppercase tracking-wider">
            Primary Performance Measure: {challenge.measureName || challenge.baselineMetric}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-xl border border-blue-100 shadow-2xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Baseline Value
              </span>
              <div className="text-2xl font-black text-[#10334A]">
                {challenge.baselineValue !== null && challenge.baselineValue !== undefined
                  ? `${challenge.baselineValue} ${unitDisplay}`
                  : challenge.baselineMetric || "N/A"}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Recorded: {formatIST(challenge.baselineDate)}
              </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-emerald-200 shadow-2xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Target Value
              </span>
              <div className="text-2xl font-black text-emerald-700">
                {challenge.targetValue !== null && challenge.targetValue !== undefined
                  ? `${challenge.targetValue} ${unitDisplay}`
                  : challenge.targetMetric || "N/A"}
              </div>
              <div className="text-xs font-bold font-mono text-emerald-800 mt-1">
                {changeRequired}
              </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-blue-100 shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Baseline Source
                </span>
                <span className="text-[10px] bg-purple-100 text-purple-800 font-mono font-bold px-1.5 py-0.5 rounded">
                  R
                </span>
              </div>
              {isLoggedIn ? (
                <p className="text-xs font-medium text-slate-700 mt-1">
                  {challenge.baselineSource || "Audited operational log"}
                </p>
              ) : (
                <div className="text-xs text-slate-400 italic flex items-center gap-1 mt-2">
                  <Lock size={12} /> Log in to view source reference
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Measurement Method */}
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Measurement &amp; Telemetry Method
          </span>
          <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed">
            {challenge.measurementMethod || challenge.baselineMeasurementMethod || "Standard department telemetry verification."}
          </p>
        </div>

        {/* Guardrails */}
        {challenge.guardrails && challenge.guardrails.length > 0 && (
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Operational Guardrails (Non-Negotiable Constraints)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {challenge.guardrails.map((g: any, i: number) => (
                <div
                  key={i}
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs"
                >
                  <div className="font-bold text-slate-800 flex items-center justify-between">
                    <span>{g.name}</span>
                    <span className="font-mono text-orange-700 bg-orange-50 px-2 py-0.5 rounded">
                      {g.direction === "AT_LEAST" ? "≥ At Least" : "≤ At Most"}
                    </span>
                  </div>
                  <div className="text-slate-600 font-mono font-bold text-sm">
                    {g.value} {g.unit}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 3: WHO CAN APPLY & HOW WILL WE CHOOSE? */}
      <section className="w-full bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
            <h2 className="text-lg sm:text-xl font-bold text-[#10334A]">
              3. Eligibility &amp; Weighted Selection Criteria
            </h2>
          </div>
          <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
            QCBS Weighted Scale
          </span>
        </div>

        {/* Eligibility Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Target Candidates
            </span>
            <span className="font-bold text-slate-800 text-sm">
              {challenge.eligibilityLabel || "DPIIT-recognised startups"}
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Startup Exemption Status
            </span>
            <span className="font-bold text-slate-800 text-sm">
              {challenge.relaxationDecision === "APPLY" ? "Applied" : "Not Applied"}
            </span>
            {challenge.ruleBasis && (
              <span className="block text-slate-500 font-mono mt-0.5 text-[11px]">
                Rule: {challenge.ruleBasis}
              </span>
            )}
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Pilots to Select / Proposals
            </span>
            <span className="font-bold text-slate-800 text-sm">
              {challenge.pilotsToSelect || 1} Pilot(s) &bull; Longlist: {challenge.proposalsToEvaluate || 4}
            </span>
          </div>
        </div>

        {/* Relaxation Reason (A - Owner, Approver, Audit Only) */}
        {isOwnerOrApprover && challenge.relaxationReason && (
          <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl space-y-1 text-xs animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="font-bold text-purple-900">
                Statutory Exemption Rationale (Rule Basis Justification)
              </span>
              <span className="text-[10px] bg-red-100 text-red-800 font-mono font-bold px-1.5 py-0.5 rounded">
                A (Privileged)
              </span>
            </div>
            <p className="text-purple-950 font-medium leading-relaxed">
              {challenge.relaxationReason}
            </p>
          </div>
        )}

        {/* Application Timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50/80 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-400 font-bold block mb-0.5">Applications Open</span>
            <span className="font-bold text-slate-800">
              {formatISTDateTime(challenge.applicationsOpenAt)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-bold block mb-0.5">Applications Close</span>
            <span className="font-bold text-slate-800">
              {formatISTDateTime(challenge.applicationsCloseAt)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-bold block mb-0.5">Shortlist Announced</span>
            <span className="font-bold text-slate-800">
              {formatIST(challenge.shortlistAnnounceBy)}
            </span>
          </div>
        </div>

        {/* Weighted QCBS Evaluation Rubric Table */}
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Published Quality + Cost Weighted Evaluation Rubric (QCBS)
          </span>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 w-44">Criterion</th>
                  <th className="py-2.5 px-4">Scoring Guide</th>
                  <th className="py-2.5 px-4 text-right w-24">Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                <tr>
                  <td className="py-3 px-4 font-bold text-[#10334A]">Technical approach</td>
                  <td className="py-3 px-4 text-slate-600">
                    {challenge.scoringGuideTechnical || DEFAULT_SCORING_GUIDES.technical}
                  </td>
                  <td className="py-3 px-4 text-right font-black font-mono text-sm text-blue-700">
                    {challenge.weightTechnical || 50}%
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-[#10334A]">Team capability and delivery plan</td>
                  <td className="py-3 px-4 text-slate-600">
                    {challenge.scoringGuideTeam || DEFAULT_SCORING_GUIDES.team}
                  </td>
                  <td className="py-3 px-4 text-right font-black font-mono text-sm text-blue-700">
                    {challenge.weightTeam || 20}%
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-[#10334A]">Security and data handling</td>
                  <td className="py-3 px-4 text-slate-600">
                    {challenge.scoringGuideSecurity || DEFAULT_SCORING_GUIDES.security}
                  </td>
                  <td className="py-3 px-4 text-right font-black font-mono text-sm text-blue-700">
                    {challenge.weightSecurity || 10}%
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-[#10334A]">Cost</td>
                  <td className="py-3 px-4 text-slate-600 font-mono">
                    {DEFAULT_SCORING_GUIDES.cost}
                  </td>
                  <td className="py-3 px-4 text-right font-black font-mono text-sm text-blue-700">
                    {challenge.weightCost || 20}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500 italic mt-2">
            Ranking is by weighted score. Ties go to the higher technical score, then the earlier submission.
          </p>
        </div>
      </section>

      {/* SECTION 4: WHAT WILL THE TRIAL LOOK LIKE? */}
      <section className="w-full bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
            <h2 className="text-lg sm:text-xl font-bold text-[#10334A]">
              4. Sandbox Pilot Execution &amp; Phased Milestones
            </h2>
          </div>
          <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
            Financial &amp; Technical Schedule
          </span>
        </div>

        {/* Financial Boundaries */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Budget Ceiling
            </span>
            <span className="text-lg font-black text-[#10334A]">
              {formatINR(challenge.budgetCeiling)}
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Max Bid Per Pilot
            </span>
            <span className="text-lg font-black text-orange-700">
              {formatINR(challenge.maxPerPilot)}
            </span>
            <span className="block text-[11px] text-slate-500 mt-0.5">Bids above this are invalid</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Duration &amp; IP Framework
            </span>
            <span className="text-sm font-bold text-slate-800">
              {challenge.durationDays || 90} Days &bull; {challenge.ipOption || "Option A"}
            </span>
            {challenge.ipOption === "CUSTOM" && (
              <span className="inline-block text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded mt-1">
                Needs legal review
              </span>
            )}
          </div>
        </div>

        {/* Pilot Scope */}
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Pilot Scope &amp; Operating Zone
          </span>
          <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed">
            {challenge.pilotScope || "Field trial scope details."}
          </p>
        </div>

        {/* Data Shared Description (R only) */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Data Sensitivity &amp; Provisioning Description
            </span>
            <span className="text-[10px] bg-purple-100 text-purple-800 font-mono font-bold px-1.5 py-0.5 rounded">
              R
            </span>
          </div>
          {isLoggedIn ? (
            <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed">
              <strong className="text-slate-900 block mb-1">Classification: {challenge.dataSensitivity || "PUBLIC"}</strong>
              {challenge.dataSharedDescription || "No datasets are exposed by this form."}
            </p>
          ) : (
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-400 italic flex items-center gap-2">
              <Lock size={14} /> Log in to view data sharing scope and sensitivity provisions.
            </div>
          )}
        </div>

        {/* Phased Milestones Table */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Phased Deliverable &amp; Payment Milestones
            </span>
            <span className="text-xs text-slate-500 italic">
              Percentages become payable only through the signed pilot agreement
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3 w-12 text-center">#</th>
                  <th className="py-2.5 px-4 w-40">Milestone</th>
                  <th className="py-2.5 px-4">Deliverable</th>
                  <th className="py-2.5 px-4">Acceptance Test</th>
                  <th className="py-2.5 px-3 w-20 text-center">Due Day</th>
                  <th className="py-2.5 px-4 w-24 text-right">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {(challenge.milestoneTemplates || []).map((m: any, idx: number) => (
                  <tr key={m.id || idx}>
                    <td className="py-3 px-3 text-center font-mono text-slate-400">
                      0{m.sequence || idx + 1}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#10334A]">
                      {m.name || `Milestone ${idx + 1}`}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {m.deliverable || m.description || "N/A"}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {m.acceptanceTest || m.expectedEvidence || "Verification test"}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-slate-700">
                      Day {m.dueDayOffset || (idx + 1) * 30}
                    </td>
                    <td className="py-3 px-4 text-right font-black font-mono text-sm text-emerald-700">
                      {m.paymentPercent || m.paymentPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Procurement Disclaimer Note */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
          <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Statutory Rule Notice:</strong> A successful pilot does not guarantee a contract. Any scale-up follows the department&apos;s open procurement process under GeM or MahaTenders.
          </span>
        </div>

      </section>

    </div>
  );
}
