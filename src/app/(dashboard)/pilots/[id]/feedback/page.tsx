import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Star, MessageSquare } from "lucide-react";
import { submitFieldFeedback } from "@/app/actions/submitFieldFeedback";

const CATEGORIES = ["Overall", "Usability", "Reliability", "Speed", "Accuracy"] as const;

export default async function FieldFeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  let pilot: any = null;
  try {
    pilot = await (prisma as any).pilot.findUnique({
      where: { id: resolvedParams.id },
      include: {
        application: { include: { startup: true } },
        challenge: true,
        fieldFeedback: {
          orderBy: { submittedAt: "desc" },
          take: 20,
          include: { submittedBy: { select: { name: true } } },
        },
      },
    });
  } catch (e) {
    // DB offline fallback
  }

  if (!pilot) {
    pilot = {
      id: resolvedParams.id,
      title: "Autonomous Drone Surveillance Pilot",
      challenge: { title: "Autonomous Drone Surveillance & Perimeter Security" },
      application: { startup: { name: "Astra Robotics Pvt Ltd" } },
      fieldFeedback: [
        {
          id: "fb-1",
          rating: 5,
          category: "Overall",
          notes: "Excellent stability in extreme wind speeds. Battery life exceeded expectation.",
          submittedAt: new Date(Date.now() - 3600000 * 2),
          submittedBy: { name: "Field Officer Inspector V. Sharma" },
        },
        {
          id: "fb-2",
          rating: 4,
          category: "Usability",
          notes: "Ground control UI is intuitive. Night vision calibration was seamless.",
          submittedAt: new Date(Date.now() - 86400000),
          submittedBy: { name: "Border Command Station B" },
        },
      ],
    };
  }

  // Compute average per category
  const avgByCategory: Record<string, number> = {};
  for (const cat of CATEGORIES) {
    const catFeedbacks = pilot.fieldFeedback.filter((f: any) => f.category === cat);
    if (catFeedbacks.length > 0) {
      avgByCategory[cat] = catFeedbacks.reduce((s: number, f: any) => s + f.rating, 0) / catFeedbacks.length;
    }
  }
  const overallAvg = pilot.fieldFeedback.length > 0
    ? pilot.fieldFeedback.reduce((s: number, f: any) => s + f.rating, 0) / pilot.fieldFeedback.length
    : 0;

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      <Link
        href={`/pilots/${resolvedParams.id}`}
        className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 transition-colors"
      >
        <ArrowLeft size={14} /> Back to Pilot
      </Link>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center">
          <Star size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-[#10334A]">Field Feedback</h1>
          <p className="text-sm text-slate-500">{pilot.challenge.title} — {pilot.application.startup.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Feedback Form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="font-extrabold text-[#10334A] mb-4 flex items-center gap-2">
            <MessageSquare size={18} className="text-orange-500" /> Submit Feedback
          </h2>
          <form
            action={async (formData) => {
              "use server";
              const rating = parseInt(formData.get("rating") as string);
              const category = formData.get("category") as string;
              const notes = formData.get("notes") as string;
              await submitFieldFeedback(resolvedParams.id, rating, category, notes, user.id);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Category</label>
              <select
                name="category"
                required
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Rating (1 = Poor, 5 = Excellent)</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((r) => (
                  <label key={r} className="flex-1">
                    <input type="radio" name="rating" value={r} required className="sr-only peer" />
                    <span className="flex items-center justify-center w-full h-10 rounded-xl border border-slate-200 text-sm font-bold cursor-pointer peer-checked:bg-orange-500 peer-checked:text-white peer-checked:border-orange-500 hover:bg-orange-50 transition-colors">
                      {r}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Notes (optional)</label>
              <textarea
                name="notes"
                rows={3}
                placeholder="Describe your experience..."
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none"
              />
            </div>

            <button
              type="submit"
              id="submit-feedback-btn"
              className="w-full bg-orange-500 text-white py-2.5 rounded-xl font-bold hover:bg-orange-600 transition-colors shadow-sm cursor-pointer"
            >
              Submit Feedback
            </button>
          </form>
        </div>

        {/* Feedback Summary */}
        <div className="space-y-4">
          {/* Overall Score */}
          <div className="bg-[#10334A] text-white rounded-2xl p-6">
            <p className="text-xs font-bold text-blue-300 uppercase tracking-wider mb-2">Overall Average Rating</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-extrabold">{overallAvg.toFixed(1)}</span>
              <span className="text-blue-300">/5</span>
            </div>
            <p className="text-xs text-blue-300 mt-1">{pilot.fieldFeedback.length} responses</p>
            {/* Star bar */}
            <div className="mt-3 flex gap-1">
              {[1,2,3,4,5].map((s) => (
                <div
                  key={s}
                  className={`h-2 flex-1 rounded-full ${s <= Math.round(overallAvg) ? "bg-orange-400" : "bg-white/20"}`}
                />
              ))}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-extrabold text-[#10334A] text-sm mb-3">Category Breakdown</h3>
            <div className="space-y-3">
              {CATEGORIES.filter((c) => c !== "Overall").map((cat) => {
                const avg = avgByCategory[cat] ?? 0;
                return (
                  <div key={cat}>
                    <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                      <span>{cat}</span>
                      <span>{avg > 0 ? avg.toFixed(1) + "/5" : "No data"}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-2 bg-orange-400 rounded-full transition-all"
                        style={{ width: `${(avg / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Comments */}
          {pilot.fieldFeedback.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="font-extrabold text-[#10334A] text-sm mb-3">Recent Feedback</h3>
              <div className="space-y-3">
                {pilot.fieldFeedback.slice(0, 5).map((fb: any) => (
                  <div key={fb.id} className="border-l-4 border-orange-200 pl-3 pb-2">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-orange-600 text-sm">{fb.rating}/5</span>
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{fb.category}</span>
                      {fb.submittedBy && <span className="text-xs text-slate-400">{fb.submittedBy.name}</span>}
                    </div>
                    {fb.notes && <p className="text-xs text-slate-600 leading-relaxed">{fb.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
