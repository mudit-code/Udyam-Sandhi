"use client";

import { useState } from "react";
import { 
  X, 
  Upload, 
  Video, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sparkles,
  Presentation,
  ShieldCheck,
  Send
} from "lucide-react";
import { submitStage2ApplicationAction } from "@/app/actions/application";

interface Stage2SubmissionModalProps {
  application: any;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function Stage2SubmissionModal({
  application,
  isOpen,
  onClose,
  onSuccess,
}: Stage2SubmissionModalProps) {
  const [formData, setFormData] = useState({
    executiveSummary: "",
    techArchitecture: "",
    deckFileName: "",
    demoUrl: "",
    specsFileName: "",
    trialPlanFileName: "",
    keyDeliverables: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  if (!isOpen) return null;

  const sName = application?.startup?.name || "Startup";

  const handleDemoFill = () => {
    setFormData({
      executiveSummary: `Detailed Stage 2 Technical Proposal for "${application?.challenge?.title || "Problem Statement"}". Our team has engineered a low-latency edge-inference module coupled with resilient cloud analytics. The solution satisfies all published technical parameters, latency thresholds, and municipal security standards.`,
      techArchitecture: `Hardware: Edge micro-controllers with integrated cellular IoT failover. Software: Containerized microservices, Kafka event streams, AES-256 data encryption at rest and in transit, and standardized OpenAPI REST endpoints for departmental integration.`,
      deckFileName: `${sName.replace(/\s+/g, "_")}_Stage2_Technical_Pitch_Deck.pptx`,
      demoUrl: `https://demo.sandbox.gov.in/preview/${application?.startupId || "s-01"}`,
      specsFileName: `${sName.replace(/\s+/g, "_")}_Bill_Of_Materials_Specs.pdf`,
      trialPlanFileName: `${sName.replace(/\s+/g, "_")}_90Day_Municipal_Trial_Plan.pdf`,
      keyDeliverables: `Phase 1 (Day 15): Staging bench test & API handshake. Phase 2 (Day 45): Live sandbox deployment & field sensor stream. Phase 3 (Day 90): Full acceptance telemetry report and handover.`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.executiveSummary.trim()) {
      setMessage({ type: "error", text: "Please provide an executive summary of your Stage 2 proposal." });
      return;
    }

    setLoading(true);
    setMessage(null);
    try {
      await submitStage2ApplicationAction({
        applicationId: application.id,
        data: formData,
      });
      setMessage({
        type: "success",
        text: "Stage 2 Dossier submitted successfully! Your proposal is now forwarded to the Challenge Owner for technical evaluation.",
      });
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1500);
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to submit Stage 2 proposal." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-[#F6F5F2] flex justify-between items-center shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-900 px-2.5 py-0.5 rounded-lg border border-purple-200 font-mono">
                Stage 2 Technical Proposal Form
              </span>
              <button
                type="button"
                onClick={handleDemoFill}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-2.5 py-0.5 rounded-lg transition-colors cursor-pointer"
              >
                <Sparkles size={11} />
                <span>Auto-Fill Demo</span>
              </button>
            </div>
            <h3 className="text-xl font-bold text-[#10334A] mt-1 truncate max-w-xl">
              {application?.startup?.name || "Startup"} &bull; {application?.challenge?.title || "Challenge"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {message && (
            <div
              className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                message.type === "success"
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              {message.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              <span>{message.text}</span>
            </div>
          )}

          {/* Announcement Banner */}
          <div className="p-4 bg-purple-50/80 border border-purple-200/90 rounded-2xl flex items-start gap-3">
            <Presentation size={20} className="text-purple-700 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-purple-950 block">
                Stage 2 Detailed Proposal & Demonstration Dossier
              </span>
              <span className="text-purple-800 leading-relaxed block mt-0.5">
                Your proposal has passed statutory eligibility and been longlisted. Submit your comprehensive technical presentation deck, prototype demo video URL, architecture specifications, and trial milestones for scoring by the Department Evaluators.
              </span>
            </div>
          </div>

          {/* Field 1: Technical Executive Summary */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              1. Technical Executive Summary & Solution Approach <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={formData.executiveSummary}
              onChange={(e) => setFormData({ ...formData, executiveSummary: e.target.value })}
              placeholder="Outline your detailed engineering architecture, edge/cloud pipeline, and how you achieve the target metric..."
              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-1 focus:ring-orange-500 outline-none text-slate-800 resize-none"
            />
          </div>

          {/* Field 2: Architecture & Technical Constraints */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              2. Technical Architecture & Security Adherence
            </label>
            <textarea
              rows={2}
              value={formData.techArchitecture}
              onChange={(e) => setFormData({ ...formData, techArchitecture: e.target.value })}
              placeholder="Describe encryption standards, latency guarantees, API endpoints, and sandbox compliance..."
              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-1 focus:ring-orange-500 outline-none text-slate-800 resize-none"
            />
          </div>

          {/* Attachments Section */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-4">
            <span className="text-xs font-bold text-[#10334A] block uppercase tracking-wider">
              Stage 2 Required Attachments & Links
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              {/* Attachment 1: PPT Pitch Deck */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <Presentation size={14} className="text-orange-600" />
                  <span>Technical Presentation Deck (.pdf / .ppt)</span>
                </div>
                <input
                  type="text"
                  value={formData.deckFileName}
                  onChange={(e) => setFormData({ ...formData, deckFileName: e.target.value })}
                  placeholder="e.g. Pitch_Deck_v2.pdf"
                  className="w-full text-xs p-2 border border-slate-200 rounded-lg outline-none font-mono"
                />
              </div>

              {/* Attachment 2: Demo Screencast URL */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <Video size={14} className="text-blue-600" />
                  <span>Prototype Demo / Video Screencast URL</span>
                </div>
                <input
                  type="url"
                  value={formData.demoUrl}
                  onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                  placeholder="https://youtu.be/... or demo sandbox link"
                  className="w-full text-xs p-2 border border-slate-200 rounded-lg outline-none font-mono"
                />
              </div>

              {/* Attachment 3: System Architecture & BOM */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <FileText size={14} className="text-emerald-600" />
                  <span>System Architecture Specs & BOM</span>
                </div>
                <input
                  type="text"
                  value={formData.specsFileName}
                  onChange={(e) => setFormData({ ...formData, specsFileName: e.target.value })}
                  placeholder="e.g. System_Specs_BOM.pdf"
                  className="w-full text-xs p-2 border border-slate-200 rounded-lg outline-none font-mono"
                />
              </div>

              {/* Attachment 4: Field Trial & Sandbox Plan */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <ShieldCheck size={14} className="text-purple-600" />
                  <span>90-Day Field Trial Deployment Plan</span>
                </div>
                <input
                  type="text"
                  value={formData.trialPlanFileName}
                  onChange={(e) => setFormData({ ...formData, trialPlanFileName: e.target.value })}
                  placeholder="e.g. 90Day_Trial_Deployment.pdf"
                  className="w-full text-xs p-2 border border-slate-200 rounded-lg outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Field 3: Key Milestone Commitments */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              3. Pilot Milestone Commitments & Delivery Roadmap
            </label>
            <input
              type="text"
              value={formData.keyDeliverables}
              onChange={(e) => setFormData({ ...formData, keyDeliverables: e.target.value })}
              placeholder="e.g. 15d Staging Setup, 45d Municipal Sandbox Deployment, 90d Performance Acceptance"
              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-1 focus:ring-orange-500 outline-none text-slate-800"
            />
          </div>

          {/* Footer Submit Button */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              {loading ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
              <span>Submit Stage 2 Dossier</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
