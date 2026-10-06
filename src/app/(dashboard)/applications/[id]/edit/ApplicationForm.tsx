"use client";

import { useState, useRef } from "react";
import { saveApplication, submitApplication } from "@/app/actions/application";
import { useRouter } from "next/navigation";
import { Paperclip, Upload, X, FileText } from "lucide-react";

export default function ApplicationForm({ applicationId, startup, initialData }: any) {
  const router = useRouter();
  const demoDefaults = {
    eligibilityConfirmations: true,
    proposedApproach: 'We propose an AI-powered real-time water quality monitoring system using IoT sensor arrays deployed across key municipal water supply points. Our platform ingests multi-parameter sensor data (pH, turbidity, dissolved oxygen, heavy metals) via edge gateways, runs anomaly detection models on-device, and streams results to a centralized cloud dashboard accessible to PCRA and municipal officials. The solution also includes an automated alert pipeline that notifies field teams within 60 seconds of threshold violations, enabling rapid remediation.',
    relevantExperience: 'TechInnovate Solutions has successfully deployed smart environmental monitoring systems across 3 municipal corporations:\n\n• Nagpur Municipal Corporation – Real-time air quality monitoring (12 stations, operational since 2024)\n• Pune Smart City SPV – IoT-based stormwater drainage monitoring (deployed Q3 2024)\n• PCRA Pilot – Energy usage optimization platform for 15 government buildings\n\nWe hold ISO 27001 certification and are DPIIT-recognized (DIPP12345). Our engineering team includes ex-ISRO and IIT alumni with deep expertise in sensor fusion and edge computing.',
    pilotReadiness: 'We can begin the pilot within 2 weeks of contract signing. Our implementation plan:\n\nWeek 1-2: Site survey and sensor installation at 5 designated water treatment plants in Zone A\nWeek 3-4: Edge gateway deployment, API integration with existing SCADA systems\nWeek 5-6: Dashboard customization, user training for 10 field supervisors\nWeek 7-12: Monitored operation with weekly progress reports\n\nDependencies: Access to water treatment plant premises, existing SCADA API documentation, and 1 designated government liaison officer.',
    declarations: true,
  };

  const mergedInitial = {
    ...demoDefaults,
    ...Object.fromEntries(
      Object.entries(initialData).filter(([, v]) => v !== '' && v !== false && v !== null && v !== undefined)
    ),
  };

  const [formData, setFormData] = useState(mergedInitial);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachments, setAttachments] = useState<{ name: string; size: number; type: string }[]>([
    { name: 'TechInnovate_Pitch_Deck_2025.pdf', size: 2_450_000, type: 'application/pdf' },
    { name: 'DPIIT_Registration_Certificate.pdf', size: 845_000, type: 'application/pdf' },
    { name: 'ISO_27001_Certification.pdf', size: 1_230_000, type: 'application/pdf' },
    { name: 'Nagpur_Case_Study_Report.docx', size: 3_100_000, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  ]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const newFiles = Array.from(files).map(f => ({ name: f.name, size: f.size, type: f.type }));
    setAttachments(prev => [...prev, ...newFiles]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveDraft = async () => {
    setIsSaving(true);
    try {
      await saveApplication(applicationId, formData);
      alert("Draft saved successfully.");
    } catch (e: any) {
      alert("Error saving draft: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.eligibilityConfirmations || !formData.declarations) {
      alert("Please confirm eligibility and declarations.");
      return;
    }
    if (!formData.proposedApproach || !formData.relevantExperience || !formData.pilotReadiness) {
      alert("Please fill all required text fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      await saveApplication(applicationId, formData);
      await submitApplication(applicationId);
      router.push(`/applications/${applicationId}`);
    } catch (e: any) {
      alert("Error submitting: " + e.message);
      setIsSubmitting(false);
    }
  };

  const inputClasses = "w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm bg-white";
  const labelClasses = "block text-sm font-bold text-slate-700 mb-1.5";
  const sectionTitleClasses = "text-2xl font-extrabold text-[#10334A] mb-5";

  return (
    <form onSubmit={handleSubmit} className="bg-[#F6F5F2] p-6 sm:p-10 rounded-3xl shadow-sm border border-slate-200 space-y-8 animate-in fade-in duration-300">
      <section className="space-y-5">
        <h2 className={sectionTitleClasses}>1. Startup Profile (Pre-filled)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 border border-slate-200 p-6 rounded-2xl shadow-sm text-sm">
          <div><strong className="block text-slate-500 mb-1">Name</strong><span className="font-bold text-[#10334A] text-base">{startup.name}</span></div>
          <div><strong className="block text-slate-500 mb-1">DPIIT Number</strong><span className="font-bold text-[#10334A] text-base">{startup.dpiitNumber || 'N/A'}</span></div>
          <div className="sm:col-span-2"><strong className="block text-slate-500 mb-1">Sectors</strong><span className="font-bold text-[#10334A] text-base">{startup.sectorTags?.join(', ') || 'N/A'}</span></div>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className={sectionTitleClasses}>2. Eligibility Confirmations</h2>
        <label className="flex items-start space-x-3 cursor-pointer p-4 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 transition-colors">
          <input 
            type="checkbox" 
            className="mt-1 w-4 h-4 text-orange-600 rounded border-slate-300 focus:ring-orange-500"
            checked={formData.eligibilityConfirmations}
            onChange={(e) => setFormData({...formData, eligibilityConfirmations: e.target.checked})}
            required
          />
          <span className="text-sm font-medium text-slate-700 leading-relaxed">I confirm that this startup meets all the challenge-specific eligibility criteria, including DPIIT registration status, turnover, and sector requirements.</span>
        </label>
      </section>

      <section className="space-y-5">
        <h2 className={sectionTitleClasses}>3. Proposed Approach</h2>
        <div>
          <label className={labelClasses}>How do you propose to solve this challenge? *</label>
          <textarea 
            className={`${inputClasses} h-32 resize-y`}
            required
            value={formData.proposedApproach}
            onChange={(e) => setFormData({...formData, proposedApproach: e.target.value})}
            placeholder="Short solution/approach summary..."
          />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className={sectionTitleClasses}>4. Relevant Experience</h2>
        <div>
          <label className={labelClasses}>Relevant deployments, government experience, or capabilities *</label>
          <textarea 
            className={`${inputClasses} h-32 resize-y`}
            required
            value={formData.relevantExperience}
            onChange={(e) => setFormData({...formData, relevantExperience: e.target.value})}
            placeholder="Describe past experience relevant to this challenge..."
          />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className={sectionTitleClasses}>5. Pilot Readiness</h2>
        <div>
          <label className={labelClasses}>Proposed implementation approach and readiness *</label>
          <textarea 
            className={`${inputClasses} h-32 resize-y`}
            required
            value={formData.pilotReadiness}
            onChange={(e) => setFormData({...formData, pilotReadiness: e.target.value})}
            placeholder="How quickly can you implement a pilot? What are the dependencies?"
          />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className={sectionTitleClasses}>
          <span className="inline-flex items-center gap-2"><Paperclip size={24} className="text-orange-600" /> 6. Attachments</span>
        </h2>
        <p className="text-sm text-slate-500 font-medium -mt-2">Upload supporting documents such as pitch decks, certifications, case studies, or DPIIT registration proof.</p>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setIsDragOver(false); handleFiles(e.dataTransfer.files); }}
          onClick={() => fileInputRef.current?.click()}
          className={`relative flex flex-col items-center justify-center gap-3 p-8 sm:p-10 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 ${
            isDragOver
              ? 'border-orange-500 bg-orange-50/60'
              : 'border-slate-300 bg-white hover:border-orange-400 hover:bg-orange-50/30'
          }`}
        >
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
            isDragOver ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500'
          }`}>
            <Upload size={22} strokeWidth={2.2} />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-slate-700">Drag & drop files here, or <span className="text-orange-600 underline underline-offset-2">browse</span></p>
            <p className="text-xs text-slate-400 mt-1">PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, PNG, JPG — Max 10 MB each</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        {/* File List */}
        {attachments.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{attachments.length} file{attachments.length > 1 ? 's' : ''} attached</p>
            <div className="space-y-2">
              {attachments.map((file, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl group hover:border-orange-200 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                    <FileText size={16} strokeWidth={2.2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{file.name}</p>
                    <p className="text-xs text-slate-400">{formatFileSize(file.size)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); removeAttachment(i); }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X size={16} strokeWidth={2.5} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="space-y-5">
        <h2 className={sectionTitleClasses}>7. Declarations</h2>
        <label className="flex items-start space-x-3 cursor-pointer p-4 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 transition-colors">
          <input 
            type="checkbox" 
            className="mt-1 w-4 h-4 text-orange-600 rounded border-slate-300 focus:ring-orange-500"
            checked={formData.declarations}
            onChange={(e) => setFormData({...formData, declarations: e.target.checked})}
            required
          />
          <span className="text-sm font-medium text-slate-700 leading-relaxed">I declare that the information submitted is accurate and I accept the challenge/pilot conditions.</span>
        </label>
      </section>

      <div className="pt-8 border-t border-slate-200 flex justify-end gap-3">
        <button 
          type="button" 
          onClick={handleSaveDraft}
          disabled={isSaving || isSubmitting}
          className="px-6 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50 text-sm shadow-sm cursor-pointer"
        >
          {isSaving ? 'Saving...' : 'Save Draft'}
        </button>
        <button 
          type="submit"
          disabled={isSaving || isSubmitting}
          className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition-colors shadow-sm text-sm cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Application'}
        </button>
      </div>
    </form>
  );
}
