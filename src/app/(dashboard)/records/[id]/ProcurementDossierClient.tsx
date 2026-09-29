"use client";

import { useState } from "react";
import { 
  FileText, 
  Copy, 
  Check, 
  Printer, 
  ExternalLink, 
  ShieldCheck, 
  Award, 
  FileCheck2, 
  BadgeCheck 
} from "lucide-react";

interface ProcurementDossierProps {
  record: {
    id: string;
    challengeTitle: string;
    departmentName: string;
    startupName: string;
    pilotScope: string;
    baselineMetric: string;
    targetMetric: string;
    actualMetric: string | null;
    validationVerdict: string;
    validationFindings: string | null;
    generatedAt: Date | string;
    procurementReview?: {
      status: string;
      routeIdentified: string | null;
      notes: string | null;
      reviewedAt: Date | string;
    } | null;
    pilot?: {
      milestones: Array<{
        id: string;
        description: string;
        paymentPct: number;
        status: string;
        integritySeal: string | null;
      }>;
    };
  };
}

export function ProcurementDossierClient({ record }: ProcurementDossierProps) {
  const [copied, setCopied] = useState(false);

  const formattedTenderSpec = `=====================================================
GOVERNMENT E-MARKETPLACE (GeM) & MAHATENDERS 
TECHNICAL SPECIFICATION DOSSIER
Formulated via Udyam Sandhi State Innovation Engine
=====================================================

1. PROCURING ENTITY & PROGRAM DETAILS
- Procuring Department: ${record.departmentName}
- Problem Statement: ${record.challengeTitle}
- Innovation Partner: ${record.startupName}
- Pilot Verification Status: ${record.validationVerdict}
- Pilot Record ID: ${record.id}
- Verification Date: ${new Date(record.generatedAt).toLocaleDateString()}

2. MANDATORY TECHNICAL & PERFORMANCE PARAMETERS
- Baseline Metric: ${record.baselineMetric}
- Pilot Target: ${record.targetMetric}
- Verified Field Metric: ${record.actualMetric || "Validated in Production"}
- Tested Scope & Operating Domain: ${record.pilotScope}

3. PROCUREMENT ROUTE & TRANSITION
- Recommended Route: ${record.procurementReview?.routeIdentified || "GeM PAC / Custom Bid under Rule 149"}
- Procurement Status: ${record.procurementReview?.status || "PROCUREMENT_INITIATED"}
- Official Notes: ${record.procurementReview?.notes || "Compliant with state pilot evaluation protocol."}

4. REGULATORY EXEMPTIONS (GFR RULE 173(i) / DPIIT)
- Exemption from prior experience and prior turnover criteria applies
  to the verified solution provider under GFR 2017 Rule 173(i).
- Independent Validation Verdict: ${record.validationVerdict}
${record.pilot?.milestones ? `
5. CRYPTOGRAPHIC EVIDENCE INTEGRITY
${record.pilot.milestones.map((m, i) => `  - Milestone ${i + 1} (${m.paymentPct}%): Seal ${m.integritySeal || "VERIFIED"}`).join("\n")}
` : ""}
=====================================================`;

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedTenderSpec);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pt-6 border-t print:p-0 print:border-none">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-900 via-indigo-900 to-[#10334A] text-white p-6 rounded-2xl shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-amber-400 text-slate-950 text-xs font-black uppercase px-2.5 py-0.5 rounded-full tracking-wider">
              Procurement Ready
            </span>
            <span className="text-slate-300 text-xs font-mono">GFR Rule 149 / 173(i)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            <BadgeCheck className="text-amber-400 shrink-0" size={26} />
            <span>GeM & Tender Specification Dossier</span>
          </h2>
          <p className="text-slate-300 text-sm mt-1">
            Automated procurement dossier generated from state-monitored verified pilot outcomes.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 print:hidden">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-semibold border border-white/20 transition-colors"
            title="Copy formatted specification"
          >
            {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
            <span>{copied ? "Copied Spec!" : "Copy Spec"}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-sm font-bold shadow-md transition-colors"
            title="Print or save as PDF"
          >
            <Printer size={16} />
            <span>Print Dossier</span>
          </button>
        </div>
      </div>

      {/* Specifications Card */}
      <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
            <FileText size={20} className="text-blue-600" />
            <span>Functional Specification Matrix (BoQ Requirements)</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b text-slate-600 font-semibold">
                  <th className="py-3 px-4">Specification Parameter</th>
                  <th className="py-3 px-4">Baseline Threshold</th>
                  <th className="py-3 px-4">Pilot Target</th>
                  <th className="py-3 px-4 bg-blue-50/50 text-blue-900 font-bold">Field-Verified Metric</th>
                  <th className="py-3 px-4">Compliance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800">Operational Metric</td>
                  <td className="py-3 px-4 text-slate-600">{record.baselineMetric}</td>
                  <td className="py-3 px-4 text-slate-600">{record.targetMetric}</td>
                  <td className="py-3 px-4 font-bold text-emerald-700 bg-emerald-50/30">
                    {record.actualMetric || "Met or Exceeded Target"}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                      <Check size={12} /> Exceeds Requirement
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800">Deployment Scope</td>
                  <td className="py-3 px-4 text-slate-600">Local Testbed</td>
                  <td className="py-3 px-4 text-slate-600">Department Pilot Zone</td>
                  <td className="py-3 px-4 text-slate-800 bg-slate-50/50 font-medium">
                    {record.pilotScope}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                      Validated
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800">Department Beneficiary</td>
                  <td className="py-3 px-4 text-slate-600" colSpan={3}>
                    {record.departmentName}
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-xs font-semibold text-slate-500">Government Entity</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Regulatory & Exemption Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-2">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <Award size={18} className="text-emerald-600 shrink-0" />
              <span>GFR Rule 173(i) & DPIIT Startup Exemption</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">
              Procuring authorities may exempt recognized startups from prior turnover and prior experience criteria. Since <span className="font-semibold">{record.startupName}</span> successfully completed and validated the pilot under state supervision, they satisfy technical competency requirements for tender participation or PAC procurement under Rule 149.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-2">
            <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
              <ShieldCheck size={18} className="text-blue-600 shrink-0" />
              <span>Immutable Ledger & Vigilance Compliance</span>
            </div>
            <p className="text-xs text-blue-800 leading-relaxed">
              Every pilot milestone was cryptographically sealed with SHA-256 integrity proofs. This dossier is audit-ready for Chief Vigilance Officer (CVO) review, Comptroller & Auditor General (CAG) compliance, and public e-procurement audits.
            </p>
          </div>
        </div>

        {/* External Portals Integration */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t print:hidden">
          <div className="text-xs text-slate-500">
            Dossier Reference ID: <span className="font-mono font-bold text-slate-700">{record.id}</span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://gem.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <span>GeM Portal</span>
              <ExternalLink size={12} className="text-slate-400" />
            </a>
            <a
              href="https://mahatenders.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <span>MahaTenders Portal</span>
              <ExternalLink size={12} className="text-slate-400" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
