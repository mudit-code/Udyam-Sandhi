"use client";

import { useState } from "react";
import { submitEvaluation } from "@/app/actions/evaluation";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function EvaluationForm({ assignmentId, criteria, application }: any) {
  const router = useRouter();
  const [scores, setScores] = useState<Record<string, { score: number, notes: string }>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openDetailId, setOpenDetailId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(scores).length !== criteria.length) {
      alert("Please score all criteria.");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitEvaluation(assignmentId, scores);
      router.refresh();
    } catch (err: any) {
      alert("Error: " + err.message);
      setIsSubmitting(false);
    }
  };

  const totalScore = criteria.reduce((sum: number, c: any) => {
    const s = scores[c.id]?.score || 0;
    return sum + (s * (c.weight / 100));
  }, 0);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h3 className="text-xl font-extrabold text-[#10334A] border-b border-slate-200 pb-3">Evaluation Criteria</h3>
      {criteria.map((c: any) => (
        <div key={c.id} className="p-6 border border-slate-200 rounded-2xl bg-white shadow-sm space-y-4 hover:border-orange-200 transition-colors">
          <div className="flex justify-between items-center">
            <strong className="text-lg text-[#10334A]">{c.name}</strong>
            <span className="text-sm bg-blue-50 text-blue-700 px-3 py-1 rounded-lg font-bold">Weight: {c.weight}%</span>
          </div>
          {c.description && <p className="text-sm text-slate-500 leading-relaxed">{c.description}</p>}
          
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setOpenDetailId(openDetailId === c.id ? null : c.id)}
              className="inline-flex items-center gap-2 text-sm font-bold text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 px-4 py-2 rounded-xl transition-colors"
            >
              {openDetailId === c.id ? <EyeOff size={16} /> : <Eye size={16} />}
              {openDetailId === c.id ? "Hide Startup Application" : "View Startup Application"}
            </button>
          </div>

          {openDetailId === c.id && (
            <div className="bg-[#F6F5F2] border border-slate-200 rounded-2xl p-5 space-y-5 my-4 animate-in fade-in slide-in-from-top-2">
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Proposed Approach</h4>
                <p className="text-sm text-[#10334A] whitespace-pre-wrap leading-relaxed">{application.proposedApproach || "No proposed approach provided."}</p>
              </div>
              <div className="border-t border-slate-200 pt-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Relevant Experience</h4>
                <p className="text-sm text-[#10334A] whitespace-pre-wrap leading-relaxed">{application.relevantExperience || "No relevant experience provided."}</p>
              </div>
              <div className="border-t border-slate-200 pt-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Pilot Readiness</h4>
                <p className="text-sm text-[#10334A] whitespace-pre-wrap leading-relaxed">{application.pilotReadiness || "No pilot readiness details provided."}</p>
              </div>
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row gap-4 sm:space-x-4 items-start pt-2">
            <div className="w-full sm:w-32">
              <label className="block text-xs font-bold text-[#10334A] mb-1.5">Score (0-100)</label>
              <input 
                type="number" min="0" max="100" required
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm font-medium transition-all bg-slate-50 focus:bg-white"
                value={scores[c.id]?.score || ''}
                onChange={e => setScores({
                  ...scores, 
                  [c.id]: { ...scores[c.id], score: parseInt(e.target.value) || 0 }
                })}
              />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-xs font-bold text-[#10334A] mb-1.5">Evaluator Notes</label>
              <textarea 
                required
                placeholder="Justify score..."
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm h-11 resize-y transition-all bg-slate-50 focus:bg-white"
                value={scores[c.id]?.notes || ''}
                onChange={e => setScores({
                  ...scores, 
                  [c.id]: { ...scores[c.id], notes: e.target.value }
                })}
              />
            </div>
          </div>
        </div>
      ))}

      <div className="flex flex-col sm:flex-row justify-between items-center p-6 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm mt-8 gap-6">
        <div className="text-center sm:text-left">
          <span className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Weighted Final Score</span>
          <span className="text-4xl font-extrabold text-[#10334A]">{totalScore.toFixed(1)} <span className="text-xl text-slate-400 font-medium">/ 100</span></span>
        </div>
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full sm:w-auto bg-orange-600 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-orange-700 focus:ring-4 focus:ring-orange-600/30 transition-all shadow-lg shadow-orange-600/20 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? "Submitting..." : "Submit Evaluation"}
        </button>
      </div>
    </form>
  );
}
