"use client";

import { useState } from "react";
import { saveApplication, submitApplication } from "@/app/actions/application";
import { useRouter } from "next/navigation";

export default function ApplicationForm({ applicationId, startup, initialData }: any) {
  const router = useRouter();
  const [formData, setFormData] = useState(initialData);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-card border rounded-lg p-6 shadow-sm">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold border-b pb-2">1. Startup Profile (Pre-filled)</h2>
        <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground bg-muted p-4 rounded">
          <div><strong className="block text-foreground">Name</strong> {startup.name}</div>
          <div><strong className="block text-foreground">DPIIT Number</strong> {startup.dpiitNumber || 'N/A'}</div>
          <div className="col-span-2"><strong className="block text-foreground">Sectors</strong> {startup.sectorTags?.join(', ')}</div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold border-b pb-2">2. Eligibility Confirmations</h2>
        <label className="flex items-start space-x-3">
          <input 
            type="checkbox" 
            className="mt-1"
            checked={formData.eligibilityConfirmations}
            onChange={(e) => setFormData({...formData, eligibilityConfirmations: e.target.checked})}
            required
          />
          <span className="text-sm">I confirm that this startup meets all the challenge-specific eligibility criteria, including DPIIT registration status, turnover, and sector requirements.</span>
        </label>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold border-b pb-2">3. Proposed Approach</h2>
        <div>
          <label className="block text-sm font-medium mb-1">How do you propose to solve this challenge? *</label>
          <textarea 
            className="w-full border rounded p-3 text-sm bg-background min-h-[100px]"
            required
            value={formData.proposedApproach}
            onChange={(e) => setFormData({...formData, proposedApproach: e.target.value})}
            placeholder="Short solution/approach summary..."
          />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold border-b pb-2">4. Relevant Experience</h2>
        <div>
          <label className="block text-sm font-medium mb-1">Relevant deployments, government experience, or capabilities *</label>
          <textarea 
            className="w-full border rounded p-3 text-sm bg-background min-h-[100px]"
            required
            value={formData.relevantExperience}
            onChange={(e) => setFormData({...formData, relevantExperience: e.target.value})}
            placeholder="Describe past experience relevant to this challenge..."
          />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold border-b pb-2">5. Pilot Readiness</h2>
        <div>
          <label className="block text-sm font-medium mb-1">Proposed implementation approach and readiness *</label>
          <textarea 
            className="w-full border rounded p-3 text-sm bg-background min-h-[100px]"
            required
            value={formData.pilotReadiness}
            onChange={(e) => setFormData({...formData, pilotReadiness: e.target.value})}
            placeholder="How quickly can you implement a pilot? What are the dependencies?"
          />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold border-b pb-2">6. Declarations</h2>
        <label className="flex items-start space-x-3">
          <input 
            type="checkbox" 
            className="mt-1"
            checked={formData.declarations}
            onChange={(e) => setFormData({...formData, declarations: e.target.checked})}
            required
          />
          <span className="text-sm">I declare that the information submitted is accurate and I accept the challenge/pilot conditions.</span>
        </label>
      </div>

      <div className="pt-6 border-t flex justify-end space-x-4">
        <button 
          type="button" 
          onClick={handleSaveDraft}
          disabled={isSaving || isSubmitting}
          className="px-6 py-2 border rounded font-medium hover:bg-muted transition-colors disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save Draft'}
        </button>
        <button 
          type="submit"
          disabled={isSaving || isSubmitting}
          className="px-6 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Application'}
        </button>
      </div>
    </form>
  );
}
