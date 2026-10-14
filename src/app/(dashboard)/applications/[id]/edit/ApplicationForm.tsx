"use client";

import { useState, useRef } from "react";
import { saveApplication, submitApplication } from "@/app/actions/application";
import { useRouter } from "next/navigation";
import { 
  Paperclip, 
  Upload, 
  X, 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  Calendar, 
  Building, 
  Sparkles, 
  Loader2 
} from "lucide-react";
import { Stage1ApplicationSchema, DEPARTMENT_NEEDS_OPTIONS } from "@/lib/validations/application";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getStage1ApplicationDemoVariant } from "@/lib/demo/demoFill";

interface ApplicationFormProps {
  applicationId: string;
  startup: any;
  challenge: any;
  initialData: any;
  status?: string;
  isReadOnly?: boolean;
  eligibilityRemark?: string | null;
  eligibilityReasonCodes?: string[];
}

export default function ApplicationForm({
  applicationId,
  startup,
  challenge,
  initialData,
  status = "DRAFT",
  isReadOnly = false,
  eligibilityRemark,
  eligibilityReasonCodes = [],
}: ApplicationFormProps) {
  const router = useRouter();

  const [formData, setFormData] = useState({
    eligibilityConfirmations: initialData?.eligibilityConfirmations ?? false,
    proposedApproach: initialData?.proposedApproach ?? "",
    relevantExperience: initialData?.relevantExperience ?? "",
    startWithinDays: initialData?.startWithinDays ?? 14,
    needsFromDepartment: Array.isArray(initialData?.needsFromDepartment)
      ? initialData.needsFromDepartment
      : [],
    readinessNote: initialData?.readinessNote ?? "",
    dpiitCertificatePath: initialData?.dpiitCertificatePath ?? "",
    attachmentPaths: Array.isArray(initialData?.attachmentPaths)
      ? initialData.attachmentPaths
      : [],
    declarations: initialData?.declarations ?? false,
  });

  const [dpiitFileMeta, setDpiitFileMeta] = useState<{
    name: string;
    size?: number;
    path: string;
  } | null>(
    initialData?.dpiitCertificatePath
      ? {
          name: initialData.dpiitCertificatePath.split("-").pop() || "DPIIT_Certificate.pdf",
          path: initialData.dpiitCertificatePath,
        }
      : null
  );

  const [optionalFilesMeta, setOptionalFilesMeta] = useState<
    Array<{ name: string; size?: number; path: string }>
  >(
    (initialData?.attachmentPaths || []).map((p: string) => ({
      name: p.split("-").pop() || "Supporting_Document.pdf",
      path: p,
    }))
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingDpiit, setUploadingDpiit] = useState(false);
  const [uploadingOptional, setUploadingOptional] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const dpiitInputRef = useRef<HTMLInputElement>(null);
  const optionalInputRef = useRef<HTMLInputElement>(null);

  const areaTagsText =
    challenge?.areaTags && challenge.areaTags.length > 0
      ? challenge.areaTags.join(", ")
      : "the challenge's designated operational sectors";

  const formatIST = (dateStr?: string | Date | null) => {
    if (!dateStr) return "Not specified";
    const d = new Date(dateStr);
    return (
      d.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }) + " IST"
    );
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  // Upload file handler
  const handleUpload = async (file: File, isDpiit: boolean) => {
    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      setUploadError(`File "${file.name}" exceeds the 10 MB limit.`);
      return;
    }

    if (isDpiit) {
      const validTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
      if (!validTypes.includes(file.type)) {
        setUploadError("DPIIT certificate must be a PDF, JPG, or PNG document.");
        return;
      }
      setUploadingDpiit(true);
    } else {
      if (optionalFilesMeta.length >= 4) {
        setUploadError("You can upload a maximum of 4 additional supporting documents.");
        return;
      }
      setUploadingOptional(true);
    }

    try {
      const data = new FormData();
      data.append("file", file);
      data.append("isDpiit", isDpiit ? "true" : "false");

      const res = await fetch("/api/applications/upload", {
        method: "POST",
        body: data,
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Upload failed");
      }

      if (isDpiit) {
        setDpiitFileMeta({ name: json.name, size: json.size, path: json.path });
        setFormData((prev) => ({ ...prev, dpiitCertificatePath: json.path }));
        setErrors((prev) => {
          const next = { ...prev };
          delete next.dpiitCertificatePath;
          return next;
        });
      } else {
        const newMeta = { name: json.name, size: json.size, path: json.path };
        setOptionalFilesMeta((prev) => [...prev, newMeta]);
        setFormData((prev) => ({
          ...prev,
          attachmentPaths: [...prev.attachmentPaths, json.path],
        }));
      }
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload file");
    } finally {
      if (isDpiit) setUploadingDpiit(false);
      else setUploadingOptional(false);
    }
  };

  const handleNeedsChange = (option: string) => {
    if (isReadOnly) return;
    setFormData((prev) => {
      const current = prev.needsFromDepartment;
      let updated: string[];
      if (option === "Nothing beyond the budget") {
        updated = current.includes(option) ? [] : ["Nothing beyond the budget"];
      } else {
        const withoutNothing = current.filter((x: string) => x !== "Nothing beyond the budget");
        if (withoutNothing.includes(option)) {
          updated = withoutNothing.filter((x: string) => x !== option);
        } else {
          updated = [...withoutNothing, option];
        }
      }
      return { ...prev, needsFromDepartment: updated };
    });
  };

  const handleDemoFill = (variantIndex: number) => {
    if (isReadOnly) return;
    const variant = getStage1ApplicationDemoVariant(variantIndex, challenge);
    setFormData({
      eligibilityConfirmations: variant.eligibilityConfirmations,
      proposedApproach: variant.proposedApproach,
      relevantExperience: variant.relevantExperience,
      startWithinDays: variant.startWithinDays,
      needsFromDepartment: variant.needsFromDepartment,
      readinessNote: variant.readinessNote,
      dpiitCertificatePath: variant.dpiitCertificatePath,
      attachmentPaths: variant.attachmentPaths,
      declarations: variant.declarations,
    });
    setDpiitFileMeta({
      name: variant.dpiitCertificatePath,
      size: 850000,
      path: variant.dpiitCertificatePath,
    });
    setOptionalFilesMeta(
      variant.attachmentPaths.map((p) => ({
        name: p,
        size: 1200000,
        path: p,
      }))
    );
    setErrors({});
  };

  const handleSaveDraft = async () => {
    setIsSaving(true);
    setUploadError(null);
    try {
      await saveApplication(applicationId, formData);
      router.refresh();
    } catch (err: any) {
      setUploadError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;

    // Run client validation
    const result = Stage1ApplicationSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const path = issue.path[0] as string;
        fieldErrors[path] = issue.message;
      });
      setErrors(fieldErrors);
      // Scroll to top or first error
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setUploadError(null);

    try {
      await submitApplication(applicationId, formData);
      router.push(`/applications/${applicationId}`);
      router.refresh();
    } catch (err: any) {
      setUploadError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
      
      {/* 1. FIXED HEADER */}
      <div className="px-6 py-4 border-b border-slate-200/80 bg-[#F6F5F2] flex items-center justify-between shrink-0 z-20">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-orange-100 text-orange-800 px-2 py-0.5 rounded border border-orange-200">
              Stage 1 Proposal
            </span>
            {status === "NEEDS_CORRECTION" && (
              <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded border border-amber-300">
                Action Required: Correction
              </span>
            )}
            {isReadOnly && (
              <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                Read-Only (Window Closed)
              </span>
            )}
          </div>
          <h1 className="text-xl font-black text-[#10334A] mt-1 truncate max-w-xl">
            {challenge?.title || "Application Formulation"}
          </h1>
        </div>

        {/* Header Demo Fill Button */}
        {!isReadOnly && (
          <div className="flex items-center gap-2">
            <DemoFillButton onFill={handleDemoFill} />
          </div>
        )}
      </div>

      {/* 2. SCROLLABLE CONTENT BODY */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6">
        
        {/* NEEDS_CORRECTION Alert Banner */}
        {status === "NEEDS_CORRECTION" && (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 text-amber-950 space-y-2 animate-in fade-in">
            <div className="flex items-center gap-2 font-black text-amber-900 text-sm">
              <ShieldAlert size={20} className="text-amber-700 shrink-0" />
              <span>Challenge Owner Correction Request</span>
            </div>
            {eligibilityReasonCodes.length > 0 && (
              <div className="text-xs font-bold text-amber-800">
                Identified Deficiencies: {eligibilityReasonCodes.join(", ")}
              </div>
            )}
            <p className="text-xs text-amber-900 leading-relaxed font-medium bg-white/70 p-3 rounded-xl border border-amber-200">
              {eligibilityRemark ||
                "Please review the indicated discrepancies, update your submission, and resubmit before the application window closes."}
            </p>
            <div className="text-[11px] text-amber-800 font-semibold">
              You can edit and resubmit this proposal until {formatIST(challenge?.applicationsCloseAt)}.
            </div>
          </div>
        )}

        {/* Upload Error Banner */}
        {uploadError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs font-semibold text-red-800 flex items-center gap-2">
            <AlertCircle size={16} className="text-red-600 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* CARD A: "Challenge at a glance" (Read-Only) */}
        <div className="bg-[#F8F9FA] border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <Building size={16} className="text-orange-600" />
              <span>Challenge at a glance</span>
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <Clock size={13} className="text-slate-400" />
              <span>Closes: <strong className="text-slate-800">{formatIST(challenge?.applicationsCloseAt)}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-white rounded-xl border border-slate-200/80">
              <span className="text-slate-400 block font-medium mb-1">Target Measure</span>
              <span className="font-bold text-slate-800 text-sm">
                {challenge?.measureName || "Performance Metric"}
              </span>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200/80">
              <span className="text-slate-400 block font-medium mb-1">Baseline &rarr; Target</span>
              <span className="font-bold text-slate-800 text-sm">
                {challenge?.baselineValue ?? "N/A"} &rarr; {challenge?.targetValue ?? "N/A"}{" "}
                <span className="text-slate-500 font-medium text-xs">({challenge?.measureUnit || "units"})</span>
              </span>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200/80 sm:col-span-2 lg:col-span-1">
              <span className="text-slate-400 block font-medium mb-1">Operational Guardrails</span>
              {challenge?.guardrails && challenge.guardrails.length > 0 ? (
                <ul className="space-y-0.5 text-[11px] text-slate-700 font-semibold">
                  {challenge.guardrails.map((g: any) => (
                    <li key={g.id}>
                      {g.name}: {g.direction === "AT_LEAST" ? "≥" : "≤"} {g.value} {g.unit}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-slate-500 italic">None specified</span>
              )}
            </div>
          </div>

          {/* Fixed Rule Sentence */}
          <div className="pt-2 border-t border-slate-200/80">
            <p className="text-xs font-semibold text-slate-600 italic">
              &ldquo;All startups marked eligible by the Challenge Owner advance to the Stage 2 longlist in order of submission timestamp.&rdquo;
            </p>
          </div>
        </div>

        {/* CARD B: Profile Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
          <div>
            <h2 className="text-sm font-black text-[#10334A] uppercase tracking-wider">
              Startup Identity
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              From your profile. Recognition is checked by the department.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 block font-medium mb-1">Registered Entity Name</span>
              <span className="font-bold text-slate-800 text-sm">{startup?.name || "Startup Name"}</span>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 block font-medium mb-1">DPIIT Recognition Number</span>
              <span className="font-bold text-slate-800 text-sm font-mono">
                {startup?.dpiitNumber || "Pending"}
              </span>
            </div>
          </div>
        </div>

        {/* FORM SECTION 1: Generated Eligibility Checkbox */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-2">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              disabled={isReadOnly}
              checked={formData.eligibilityConfirmations}
              onChange={(e) => {
                setFormData({ ...formData, eligibilityConfirmations: e.target.checked });
                if (e.target.checked) {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.eligibilityConfirmations;
                    return next;
                  });
                }
              }}
              className="mt-1 w-4 h-4 text-orange-600 rounded border-slate-300 focus:ring-orange-500"
            />
            <span className="text-xs font-bold text-slate-800 leading-relaxed">
              I confirm this startup is DPIIT-recognised and works in one of this challenge&apos;s areas:{" "}
              <span className="text-orange-700 underline">{areaTagsText}</span>.
            </span>
          </label>
          {errors.eligibilityConfirmations && (
            <p className="text-xs font-semibold text-red-600 pl-7">{errors.eligibilityConfirmations}</p>
          )}
        </div>

        {/* FORM SECTION 2: Proposed Approach */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-2">
          <div className="flex justify-between items-baseline">
            <label className="text-sm font-bold text-[#10334A]">
              Proposed Technical Approach <span className="text-red-500">*</span>
            </label>
            <span
              className={`text-xs font-mono font-bold ${
                formData.proposedApproach.length < 200 || formData.proposedApproach.length > 1500
                  ? "text-amber-600"
                  : "text-emerald-700"
              }`}
            >
              {formData.proposedApproach.length} / 1500 chars (min 200)
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Say which measure you will improve, how you will measure it, and the main risk.
          </p>
          <textarea
            disabled={isReadOnly}
            rows={5}
            value={formData.proposedApproach}
            onChange={(e) => {
              setFormData({ ...formData, proposedApproach: e.target.value });
              if (e.target.value.length >= 200 && e.target.value.length <= 1500) {
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.proposedApproach;
                  return next;
                });
              }
            }}
            placeholder="Describe your technical methodology, sensor/algorithmic architecture, how you will measure the target metric, and your strategy for the primary operational risk..."
            className="w-full p-3.5 border border-slate-300 rounded-xl text-xs leading-relaxed focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all disabled:bg-slate-50"
          />
          {errors.proposedApproach && (
            <p className="text-xs font-semibold text-red-600">{errors.proposedApproach}</p>
          )}
        </div>

        {/* FORM SECTION 3: Team and Delivery Capability */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-2">
          <div className="flex justify-between items-baseline">
            <label className="text-sm font-bold text-[#10334A]">
              Team and Delivery Capability <span className="text-red-500">*</span>
            </label>
            <span
              className={`text-xs font-mono font-bold ${
                formData.relevantExperience.length < 100 || formData.relevantExperience.length > 1000
                  ? "text-amber-600"
                  : "text-emerald-700"
              }`}
            >
              {formData.relevantExperience.length} / 1000 chars (min 100)
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Who will do the work and why they can. Prior government work is not required.
          </p>
          <textarea
            disabled={isReadOnly}
            rows={4}
            value={formData.relevantExperience}
            onChange={(e) => {
              setFormData({ ...formData, relevantExperience: e.target.value });
              if (e.target.value.length >= 100 && e.target.value.length <= 1000) {
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.relevantExperience;
                  return next;
                });
              }
            }}
            placeholder="Detail the technical competencies of your core engineering and field personnel, relevant technology delivery background, and capacity to execute this sandbox trial..."
            className="w-full p-3.5 border border-slate-300 rounded-xl text-xs leading-relaxed focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all disabled:bg-slate-50"
          />
          {errors.relevantExperience && (
            <p className="text-xs font-semibold text-red-600">{errors.relevantExperience}</p>
          )}
        </div>

        {/* FORM SECTION 4: Structured Pilot Readiness */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-sm font-black text-[#10334A] uppercase tracking-wider">
              Pilot Deployment Readiness
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Structured parameters to schedule sandbox setup and departmental dependencies.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Days to Begin Trial After Authorization (7–120 days) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={7}
                max={120}
                disabled={isReadOnly}
                value={formData.startWithinDays}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 0;
                  setFormData({ ...formData, startWithinDays: val });
                  if (val >= 7 && val <= 120) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.startWithinDays;
                      return next;
                    });
                  }
                }}
                className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all disabled:bg-slate-50"
              />
              {errors.startWithinDays && (
                <p className="text-xs font-semibold text-red-600 mt-1">{errors.startWithinDays}</p>
              )}
            </div>

            <div>
              <div className="flex justify-between items-baseline mb-1">
                <label className="text-xs font-bold text-slate-700">
                  Readiness Note <span className="text-slate-400 font-normal">(optional, max 400 chars)</span>
                </label>
                <span className="text-[10px] font-mono text-slate-400">
                  {formData.readinessNote.length} / 400
                </span>
              </div>
              <textarea
                rows={2}
                disabled={isReadOnly}
                maxLength={400}
                value={formData.readinessNote}
                onChange={(e) => setFormData({ ...formData, readinessNote: e.target.value })}
                placeholder="Mention hardware fabrication status, pre-testing, or liaison details..."
                className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Department Requirements Checkbox Group */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Dependencies Needed from Department <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {DEPARTMENT_NEEDS_OPTIONS.map((opt) => {
                const checked = formData.needsFromDepartment.includes(opt);
                return (
                  <label
                    key={opt}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      checked
                        ? "bg-orange-50/80 border-orange-300 text-orange-950 shadow-2xs"
                        : "bg-slate-50/60 border-slate-200 text-slate-700 hover:bg-slate-100/60"
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={isReadOnly}
                      checked={checked}
                      onChange={() => handleNeedsChange(opt)}
                      className="w-3.5 h-3.5 text-orange-600 rounded border-slate-300 focus:ring-orange-500"
                    />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
            {errors.needsFromDepartment && (
              <p className="text-xs font-semibold text-red-600 mt-1">{errors.needsFromDepartment}</p>
            )}
          </div>
        </div>

        {/* FORM SECTION 5: Attachments (Required DPIIT + Up to 4 Optional) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-sm font-black text-[#10334A] uppercase tracking-wider">
              Verification Documents & Attachments
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Securely stored in isolated local repository accessible only to you and the Challenge Owner. Max 10 MB per file.
            </p>
          </div>

          {/* Slot 1: Required DPIIT Certificate */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">
                1. DPIIT Recognition Certificate <span className="text-red-500">*</span>{" "}
                <span className="text-slate-400 font-normal">(PDF, JPG, PNG)</span>
              </label>
              {dpiitFileMeta && (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 size={12} /> Certificate Attached
                </span>
              )}
            </div>

            {dpiitFileMeta ? (
              <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText size={18} className="text-orange-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{dpiitFileMeta.name}</p>
                    {dpiitFileMeta.size && (
                      <span className="text-[10px] text-slate-400 font-mono">
                        {formatFileSize(dpiitFileMeta.size)}
                      </span>
                    )}
                  </div>
                </div>
                {!isReadOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      setDpiitFileMeta(null);
                      setFormData((prev) => ({ ...prev, dpiitCertificatePath: "" }));
                    }}
                    className="p-1 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ) : (
              <div>
                <input
                  type="file"
                  ref={dpiitInputRef}
                  accept=".pdf,image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f, true);
                  }}
                />
                <button
                  type="button"
                  disabled={isReadOnly || uploadingDpiit}
                  onClick={() => dpiitInputRef.current?.click()}
                  className="w-full py-3 px-4 border border-dashed border-orange-300 hover:border-orange-500 bg-orange-50/50 hover:bg-orange-50 rounded-xl text-xs font-bold text-orange-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {uploadingDpiit ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Uploading Certificate...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={14} />
                      <span>Upload DPIIT Certificate (Required)</span>
                    </>
                  )}
                </button>
              </div>
            )}
            {errors.dpiitCertificatePath && (
              <p className="text-xs font-semibold text-red-600">{errors.dpiitCertificatePath}</p>
            )}
          </div>

          {/* Slot 2: Optional Supporting Attachments (up to 4) */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">
                2. Additional Supporting Documents{" "}
                <span className="text-slate-400 font-normal">(Optional, up to 4 files)</span>
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                {optionalFilesMeta.length} / 4 attached
              </span>
            </div>

            {optionalFilesMeta.length > 0 && (
              <div className="space-y-2">
                {optionalFilesMeta.map((file, idx) => (
                  <div
                    key={file.path || idx}
                    className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Paperclip size={14} className="text-slate-500 shrink-0" />
                      <span className="font-bold text-slate-700 truncate">{file.name}</span>
                      {file.size && (
                        <span className="text-[10px] text-slate-400 font-mono">
                          ({formatFileSize(file.size)})
                        </span>
                      )}
                    </div>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => {
                          setOptionalFilesMeta((prev) => prev.filter((_: any, i: number) => i !== idx));
                          setFormData((prev) => ({
                            ...prev,
                            attachmentPaths: prev.attachmentPaths.filter((_: string, i: number) => i !== idx),
                          }));
                        }}
                        className="p-1 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {optionalFilesMeta.length < 4 && !isReadOnly && (
              <div>
                <input
                  type="file"
                  ref={optionalInputRef}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f, false);
                  }}
                />
                <button
                  type="button"
                  disabled={uploadingOptional}
                  onClick={() => optionalInputRef.current?.click()}
                  className="w-full py-2.5 px-4 border border-slate-300 hover:border-slate-400 bg-white rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {uploadingOptional ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Uploading File...</span>
                    </>
                  ) : (
                    <>
                      <Paperclip size={14} />
                      <span>Add Supporting Document ({4 - optionalFilesMeta.length} remaining)</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* FORM SECTION 6: Declarations */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-2">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              disabled={isReadOnly}
              checked={formData.declarations}
              onChange={(e) => {
                setFormData({ ...formData, declarations: e.target.checked });
                if (e.target.checked) {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.declarations;
                    return next;
                  });
                }
              }}
              className="mt-1 w-4 h-4 text-orange-600 rounded border-slate-300 focus:ring-orange-500"
            />
            <span className="text-xs font-bold text-slate-800 leading-relaxed">
              I certify that all statements made in this submission are accurate and that this startup is prepared to undertake the trial under state sandbox terms and Article 14 non-nomination procurement rules.
            </span>
          </label>
          {errors.declarations && (
            <p className="text-xs font-semibold text-red-600 pl-7">{errors.declarations}</p>
          )}
        </div>

      </div>

      {/* 3. FIXED FOOTER */}
      <div className="px-6 py-4 border-t border-slate-200/80 bg-white flex items-center justify-between shrink-0 z-20">
        <div className="text-xs text-slate-500 font-medium hidden sm:block">
          {isReadOnly ? (
            <span className="text-slate-400 font-bold">Applications Closed</span>
          ) : (
            <span>All submissions validated against GFR Rule 173(i)</span>
          )}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          {!isReadOnly && (
            <>
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSaving || isSubmitting}
                className="px-5 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save Draft"}
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSaving || isSubmitting}
                className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm hover:shadow cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <span>{status === "NEEDS_CORRECTION" ? "Resubmit Application" : "Submit Stage 1 Proposal"}</span>
                )}
              </button>
            </>
          )}

          {isReadOnly && (
            <button
              type="button"
              onClick={() => router.push(`/applications/${applicationId}`)}
              className="px-6 py-2.5 bg-slate-800 text-white font-bold text-xs rounded-xl"
            >
              Back to Overview
            </button>
          )}
        </div>
      </div>

    </div>
  );
}
