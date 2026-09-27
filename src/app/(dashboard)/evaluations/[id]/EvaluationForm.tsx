"use client";

import { useState } from "react";
import { submitEvaluation } from "@/app/actions/evaluation";
import { useRouter } from "next/navigation";

export default function EvaluationForm({ assignmentId, criteria }: any) {
  const router = useRouter();
  const [scores, setScores] = useState<Record<string, { score: number, notes: string }>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      <h3 className="text-lg font-bold border-b pb-2">Evaluation Criteria</h3>
      {criteria.map((c: any) => (
        <div key={c.id} className="p-4 border rounded-lg bg-background space-y-3">
          <div className="flex justify-between items-center">
            <strong className="text-foreground">{c.name}</strong>
            <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">Weight: {c.weight}%</span>
          </div>
          {c.description && <p className="text-sm text-muted-foreground">{c.description}</p>}
          
          <div className="flex space-x-4 items-start">
            <div className="w-32">
              <label className="block text-xs font-medium mb-1">Score (0-100)</label>
              <input 
                type="number" min="0" max="100" required
                className="w-full border rounded p-2 text-sm"
                value={scores[c.id]?.score || ''}
                onChange={e => setScores({
                  ...scores, 
                  [c.id]: { ...scores[c.id], score: parseInt(e.target.value) || 0 }
                })}
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium mb-1">Evaluator Notes</label>
              <textarea 
                required
                placeholder="Justify score..."
                className="w-full border rounded p-2 text-sm h-10"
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

      <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg border">
        <div>
          <span className="block text-sm text-muted-foreground">Weighted Final Score</span>
          <span className="text-2xl font-bold text-blue-700">{totalScore.toFixed(1)} / 100</span>
        </div>
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? "Submitting..." : "Submit Evaluation"}
        </button>
      </div>
    </form>
  );
}
