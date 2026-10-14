"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { submitMilestoneEvidence, approveMilestone, processPayment, submitValidation, refreshPilotWorkspace } from "@/app/actions/pilot";
import { useRouter } from "next/navigation";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getMilestoneEvidenceDemoVariant, getValidationDemoVariant } from "@/lib/demo/demoFill";
import { Paperclip, FileText, X, Sparkles, Download, CheckCircle2, RotateCw } from "lucide-react";

function parseEvidenceAttachment(evidenceText?: string | null) {
  if (!evidenceText) return { cleanText: "", attachment: null };
  const match = evidenceText.match(/\[ATTACHMENT_FILE:\s*([^|]+)\s*\|\s*url:\s*([^|]+)\s*\|\s*size:\s*([^\]]+)\]/);
  if (match) {
    const cleanText = evidenceText.replace(match[0], "").trim();
    return {
      cleanText,
      attachment: {
        name: match[1].trim(),
        url: match[2].trim(),
        size: match[3].trim(),
      },
    };
  }
  return { cleanText: evidenceText, attachment: null };
}

export function MilestoneList({ 
  milestones, 
  isStartup, 
  isPilotManager, 
  isDeptAdmin, 
  isPaymentProcessor, 
  userId 
}: any) {
  return (
    <div className="space-y-6">
      {milestones.map((m: any, idx: number) => (
        <MilestoneCard 
          key={m.id} 
          milestone={m} 
          index={idx + 1}
          isStartup={isStartup}
          isPilotManager={isPilotManager}
          isDeptAdmin={isDeptAdmin}
          isPaymentProcessor={isPaymentProcessor}
          userId={userId}
        />
      ))}
    </div>
  );
}

function MilestoneCard({ 
  milestone, 
  index, 
  isStartup, 
  isPilotManager, 
  isDeptAdmin, 
  isPaymentProcessor, 
  userId 
}: any) {
  const [evidence, setEvidence] = useState("");
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string; url?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const sizeStr = file.size > 1024 * 1024 
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
        : `${Math.round(file.size / 1024)} KB`;
      setAttachedFile({
        name: file.name,
        size: sizeStr,
        url: `/api/tasks/download?file=${encodeURIComponent(file.name)}`,
      });
    }
  };

  const handleAttachDemoFile = () => {
    setAttachedFile({
      name: `Milestone_${index}_Telemetry_Validation_Log.pdf`,
      size: "2.4 MB",
      url: `/api/tasks/download?file=${encodeURIComponent(`Milestone_${index}_Telemetry_Validation_Log.pdf`)}`,
    });
  };

  const handleSubmitEvidence = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitMilestoneEvidence(milestone.id, evidence, attachedFile);
      setEvidence("");
      setAttachedFile(null);
    } catch(err:any) {
      alert(err.message);
    }
    setLoading(false);
  };

  const handleReview = async (approved: boolean) => {
    setLoading(true);
    try {
      await approveMilestone(milestone.id, approved);
    } catch(err:any) {
      alert(err.message);
    }
    setLoading(false);
  };

  const handleProcessPayment = async () => {
    setLoading(true);
    try {
      await processPayment(milestone.paymentRequest.id);
    } catch(err:any) {
      alert(err.message);
    }
    setLoading(false);
  };

  const { cleanText, attachment } = parseEvidenceAttachment(milestone.evidenceText);

  return (
    <div className="border border-slate-200 rounded-2xl p-5 bg-white shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 mb-3">
        <div className="min-w-0 flex-1">
          <h4 className="font-bold text-slate-900 text-base break-words">
            Milestone {index}: {milestone.name || milestone.description?.split(":")[0] || "Phase"}
          </h4>
          {milestone.deliverable && (
            <p className="text-sm text-slate-600 mt-1 break-words">
              <span className="font-semibold text-slate-700">Deliverable:</span> {milestone.deliverable}
            </p>
          )}
          {milestone.acceptanceTest && (
            <div className="mt-2 text-xs bg-amber-50 text-amber-900 border border-amber-200 p-2.5 rounded-xl break-words">
              <span className="font-bold">Acceptance Test:</span> {milestone.acceptanceTest}
            </div>
          )}
          <div className="text-xs text-slate-500 font-medium mt-2 flex flex-wrap items-center gap-3">
            <span>Payment: <strong className="text-emerald-700">{milestone.paymentPercent || milestone.paymentPct}%</strong></span>
            {milestone.dueDayOffset && <span>Due: <strong>Day {milestone.dueDayOffset}</strong></span>}
          </div>
        </div>
        <span className={`px-2.5 py-1 text-xs rounded-full font-bold border shrink-0 self-start sm:self-auto ${
          milestone.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
          milestone.status === 'SUBMITTED' ? 'bg-amber-50 text-amber-800 border-amber-200' :
          milestone.status === 'CURE_PERIOD' ? 'bg-amber-100 text-amber-900 border-amber-300' :
          milestone.status === 'CURE_SUBMITTED' ? 'bg-blue-50 text-blue-800 border-blue-200' :
          'bg-slate-100 text-slate-700 border-slate-200'
        }`}>
          {milestone.status === 'APPROVED' ? 'VERIFIED' : milestone.status}
        </span>
      </div>

      {/* Startup Evidence Submission with Attachment Upload */}
      {milestone.status === 'PENDING' && isStartup && (
        <form onSubmit={handleSubmitEvidence} className="mt-4 border-t border-slate-200 pt-4 space-y-3">
          <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-bold text-[#10334A]">Submit Evidence</label>
            <DemoFillButton
              onFill={(variantIndex) => {
                const variant = getMilestoneEvidenceDemoVariant(variantIndex);
                setEvidence(`${variant.evidenceText}\n\nKey Metrics Achieved: ${variant.metricsAchieved}`);
                setAttachedFile({
                  name: `Milestone_${index}_Telemetry_Validation_Log.pdf`,
                  size: "2.4 MB",
                  url: `/api/tasks/download?file=${encodeURIComponent(`Milestone_${index}_Telemetry_Validation_Log.pdf`)}`,
                });
              }}
            />
          </div>
          <textarea 
            required
            className="w-full border border-slate-300 rounded-xl p-3 text-sm h-24 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            placeholder="Describe the achieved outcome and link to supporting documents/metrics..."
            value={evidence}
            onChange={e => setEvidence(e.target.value)}
          />

          {/* Attachment Upload Controls */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
              id={`milestone-file-input-${milestone.id}`}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            >
              <Paperclip size={14} className="text-slate-500" />
              <span>Attach File</span>
            </button>
            <button
              type="button"
              onClick={handleAttachDemoFile}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer"
            >
              <Sparkles size={12} className="text-orange-500" />
              <span>Quick Demo Attachment</span>
            </button>
          </div>

          {/* Attached File Preview Chip */}
          {attachedFile && (
            <div className="flex items-center justify-between p-2.5 bg-blue-50/80 border border-blue-200 rounded-xl text-xs animate-in fade-in duration-150">
              <div className="flex items-center gap-2 min-w-0">
                <FileText size={16} className="text-blue-600 shrink-0" />
                <span className="font-bold text-slate-800 truncate">{attachedFile.name}</span>
                <span className="text-[11px] text-slate-500 shrink-0">({attachedFile.size})</span>
              </div>
              <button
                type="button"
                onClick={() => setAttachedFile(null)}
                className="text-slate-400 hover:text-red-600 p-1 cursor-pointer transition-colors"
                title="Remove attachment"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="pt-2">
            <button 
              type="submit" 
              disabled={loading} 
              className="bg-blue-600 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm hover:bg-blue-700 disabled:opacity-50 cursor-pointer shadow-xs transition-colors"
            >
              {loading ? "Submitting..." : "Submit Evidence"}
            </button>
          </div>
        </form>
      )}

      {/* Submitted Evidence & Attachment Display */}
      {milestone.status !== 'PENDING' && (
        <div className="mt-4 bg-slate-50/90 border border-slate-200/90 p-4 rounded-xl text-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
            <strong className="block font-bold text-slate-900">Submitted Evidence</strong>
            <span className="text-xs text-muted-foreground">
              Submitted by {milestone.submittedBy?.name || "Startup Innovator"}
            </span>
          </div>
          <p className="whitespace-pre-wrap text-slate-700 text-xs sm:text-sm break-words">{cleanText}</p>

          {/* Render Attachment Card if present */}
          {attachment && (
            <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 bg-white border border-slate-200 rounded-xl shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <FileText size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800 truncate">{attachment.name}</p>
                  <p className="text-[10px] text-slate-500 font-medium">{attachment.size}</p>
                </div>
              </div>
              <a
                href={attachment.url}
                download={attachment.name}
                className="inline-flex items-center justify-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors shrink-0 self-start sm:self-auto"
              >
                <Download size={13} />
                <span>Download</span>
              </a>
            </div>
          )}
        </div>
      )}

      {/* Pilot Manager Verification Control: Button Named "Verify" */}
      {milestone.status === 'SUBMITTED' && isPilotManager && (
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button 
            type="button"
            onClick={() => handleReview(true)} 
            disabled={loading} 
            className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs sm:text-sm transition-all shadow-xs cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 size={15} />
            <span>Verify</span>
          </button>
          <button 
            type="button"
            onClick={() => handleReview(false)} 
            disabled={loading} 
            className="border border-red-300 text-red-600 hover:bg-red-50 font-bold px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-50"
          >
            Reject
          </button>
        </div>
      )}

      {/* Dept Admin View-only Status indicator */}
      {milestone.status === 'SUBMITTED' && isDeptAdmin && (
        <div className="mt-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
            Pending Pilot Manager Verification (View Only)
          </span>
        </div>
      )}

      {/* Startup submitted status indicator */}
      {milestone.status === 'SUBMITTED' && isStartup && (
        <div className="mt-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
            Evidence Submitted • Awaiting Pilot Manager Verification
          </span>
        </div>
      )}

      {milestone.status === 'APPROVED' && milestone.integritySeal && (
        <div className="mt-4 bg-emerald-50/80 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-800 font-mono break-all flex items-start gap-2.5">
          <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <strong className="block text-emerald-900 font-semibold mb-0.5">Verified Cryptographic Seal</strong>
            <span className="text-[11px] select-all text-slate-700">{milestone.integritySeal}</span>
          </div>
        </div>
      )}


      {milestone.paymentRequest && (
        <div className="mt-4 border-t border-slate-200 pt-4">
          <h5 className="font-semibold text-sm mb-2 text-slate-800">
            Payment Status: <span className="text-blue-700 font-bold">{milestone.paymentRequest.status}</span>
          </h5>
          {milestone.paymentRequest.status === 'REQUESTED' && isPaymentProcessor && (
            milestone.approvedById === userId ? (
              <p className="text-xs text-red-600 font-medium">Segregation of Duties: You approved this milestone, so you cannot process the payment.</p>
            ) : (
              <button onClick={handleProcessPayment} disabled={loading} className="bg-gray-800 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-gray-900 disabled:opacity-50 cursor-pointer">
                Process Payment
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

export function IndependentValidationForm({ pilotId }: { pilotId: string }) {
  const [verdict, setVerdict] = useState("");
  const [actualMetric, setActualMetric] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await submitValidation(pilotId, verdict, notes, actualMetric);
      router.refresh();
    } catch (err: any) {
      alert(err.message || "Validation submission failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FBF9F5] border border-slate-200 rounded-2xl p-6 shadow-2xs">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-bold text-[#10334A]">Independent Validation</h2>
        <DemoFillButton
          onFill={(variantIndex) => {
            const v = getValidationDemoVariant(variantIndex);
            setVerdict(v.verdict);
            setActualMetric(v.actualMetric);
            setNotes(v.notes);
          }}
        />
      </div>
      <p className="text-xs text-slate-600 mb-6">Review the milestones and evidence to validate the pilot outcome.</p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Verdict</label>
          <select 
            value={verdict} 
            onChange={(e) => setVerdict(e.target.value)} 
            required 
            className="w-full border rounded p-2 text-sm bg-white"
          >
            <option value="">Select verdict...</option>
            <option value="VALIDATED">Validated (Success)</option>
            <option value="NOT_VALIDATED">Not Validated (Failed/Inconclusive)</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Actual Metric Achieved</label>
          <input 
            type="text" 
            value={actualMetric}
            onChange={(e) => setActualMetric(e.target.value)}
            required 
            className="w-full border rounded p-2 text-sm bg-white" 
            placeholder="E.g. 2.45 hours (Baseline: 4.0h, Target: 2.5h)" 
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Validation Findings</label>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            required 
            className="w-full border rounded p-2 text-sm bg-white h-24" 
            placeholder="Detailed findings..." 
          />
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full bg-[#10334A] text-white py-2.5 rounded-xl font-bold text-xs hover:bg-slate-900 disabled:opacity-50 cursor-pointer shadow-xs transition-colors"
        >
          {isSubmitting ? "Submitting Validation..." : "Submit Validation"}
        </button>
      </form>
    </div>
  );
}

export function PilotWorkspaceRefreshButton({
  pilotId,
  className = "",
  variant = "header",
  showAutoToggle = true,
}: {
  pilotId: string;
  className?: string;
  variant?: "header" | "section";
  showAutoToggle?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [justUpdated, setJustUpdated] = useState(false);
  const [autoSync, setAutoSync] = useState(false);

  const handleRefresh = async () => {
    if (isRefreshing || isPending) return;
    setIsRefreshing(true);
    setJustUpdated(false);

    try {
      await refreshPilotWorkspace(pilotId);
      startTransition(() => {
        router.refresh();
      });
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      setLastUpdated(timeStr);
    } catch (err) {
      console.error("Live pilot workspace refresh failed:", err);
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
        setJustUpdated(true);
        setTimeout(() => setJustUpdated(false), 2000);
      }, 500);
    }
  };

  // Optional background auto-sync every 15s when enabled
  useEffect(() => {
    if (!autoSync) return;
    const interval = setInterval(() => {
      handleRefresh();
    }, 15000);
    return () => clearInterval(interval);
  }, [autoSync, pilotId]);

  const active = isRefreshing || isPending;

  if (variant === "section") {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        {lastUpdated && (
          <span className="hidden sm:inline-block text-[11px] text-slate-400 font-medium">
            Synced: {lastUpdated}
          </span>
        )}
        <button
          type="button"
          onClick={handleRefresh}
          disabled={active}
          title="Fetch live milestone evidence & verification status"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 active:bg-slate-100 disabled:opacity-75 disabled:cursor-wait border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-2xs cursor-pointer transition-all duration-150 select-none"
        >
          {justUpdated ? (
            <CheckCircle2 size={13} className="text-emerald-600 animate-in zoom-in-50 duration-150" />
          ) : (
            <RotateCw
              size={13}
              className={`text-slate-500 transition-transform ${
                active ? "animate-spin text-blue-600" : ""
              }`}
            />
          )}
          <span className={justUpdated ? "text-emerald-700 font-bold" : ""}>
            {justUpdated ? "Live Data Updated" : active ? "Syncing..." : "Sync Live Data"}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 flex-wrap ${className}`}>
      {/* Auto-Sync Live Toggle */}
      {showAutoToggle && (
        <button
          type="button"
          onClick={() => setAutoSync(!autoSync)}
          title={autoSync ? "Auto-sync is ON (refreshes every 15s)" : "Click to enable auto-refresh every 15s"}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer shrink-0 ${
            autoSync
              ? "bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs"
              : "bg-slate-50/80 text-slate-500 border-slate-200 hover:bg-slate-100"
          }`}
        >
          <span className="relative flex h-2 w-2 shrink-0">
            {autoSync && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                autoSync ? "bg-emerald-500" : "bg-slate-400"
              }`}
            ></span>
          </span>
          <span className="whitespace-nowrap">{autoSync ? "Live Feed: Active" : "Auto-Sync"}</span>
        </button>
      )}

      {/* Main Refresh Button */}
      <button
        type="button"
        onClick={handleRefresh}
        disabled={active}
        title="Fetch live pilot workspace data (milestones, evidence submissions, ratings)"
        className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 bg-white hover:bg-blue-50/50 active:bg-blue-100/50 disabled:opacity-75 disabled:cursor-wait border border-slate-200 hover:border-blue-300 rounded-xl text-xs font-bold text-slate-800 shadow-2xs cursor-pointer transition-all duration-150 select-none shrink-0"
      >
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>

        {justUpdated ? (
          <CheckCircle2 size={14} className="text-emerald-600 animate-in zoom-in-50 duration-150 shrink-0" />
        ) : (
          <RotateCw
            size={14}
            className={`text-slate-600 transition-transform shrink-0 ${
              active ? "animate-spin text-blue-600" : ""
            }`}
          />
        )}

        <span className={justUpdated ? "text-emerald-700 font-extrabold" : "text-[#10334A]"}>
          {justUpdated ? (
            <>
              <span className="hidden sm:inline">Workspace </span>Live & Updated
            </>
          ) : active ? (
            "Fetching Live Data..."
          ) : (
            <>
              <span className="hidden sm:inline">Refresh </span>Live Data
            </>
          )}
        </span>

        {lastUpdated && !justUpdated && !active && (
          <span className="hidden xl:inline text-[10px] text-slate-400 font-normal pl-1 border-l border-slate-200 whitespace-nowrap">
            {lastUpdated}
          </span>
        )}
      </button>
    </div>
  );
}


