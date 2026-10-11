"use client";

import { useState } from "react";
import Link from "next/link";
import { GitCompare } from "lucide-react";

interface Assignment {
  id: string;
  applicationId: string;
  application: {
    startup: { id: string; name: string };
    challenge: { id: string; title: string };
  };
  submitted: boolean;
  conflictDeclared: boolean;
}

export function CompareSelectionUI({ assignments }: { assignments: Assignment[] }) {
  const [selected, setSelected] = useState<string[]>([]);

  function toggleSelect(startupId: string) {
    setSelected((prev) =>
      prev.includes(startupId)
        ? prev.filter((id) => id !== startupId)
        : prev.length < 3
        ? [...prev, startupId]
        : prev
    );
  }

  // Group by challenge
  const challengeGroups: Record<string, Assignment[]> = {};
  for (const a of assignments) {
    const key = a.application.challenge.id + "|" + a.application.challenge.title;
    if (!challengeGroups[key]) challengeGroups[key] = [];
    challengeGroups[key].push(a);
  }

  const challengeWithMultiple = Object.entries(challengeGroups).filter(
    ([, list]) => list.length >= 2
  );

  if (challengeWithMultiple.length === 0) return null;

  const compareUrl =
    selected.length >= 2
      ? `/evaluations/compare?ids=${selected.join(",")}`
      : null;

  return (
    <div className="bg-white border border-indigo-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center">
          <GitCompare size={18} className="text-indigo-600" />
        </div>
        <div>
          <h2 className="font-extrabold text-slate-800 text-sm">Compare Startup Proposals</h2>
          <p className="text-xs text-slate-500">Select 2-3 startups from the same challenge to compare side-by-side</p>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        {challengeWithMultiple.map(([key, list]) => {
          const [, challengeTitle] = key.split("|");
          return (
            <div key={key}>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{challengeTitle}</p>
              <div className="flex flex-wrap gap-2">
                {list.map((a) => {
                  const sid = a.application.startup.id;
                  const isChecked = selected.includes(sid);
                  return (
                    <button
                      key={a.id}
                      id={`compare-select-${sid}`}
                      onClick={() => toggleSelect(sid)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        isChecked
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300"
                      } ${!isChecked && selected.length >= 3 ? "opacity-50 cursor-not-allowed" : ""}`}
                      disabled={!isChecked && selected.length >= 3}
                    >
                      {a.application.startup.name}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <Link
          href={compareUrl || "#"}
          id="compare-startups-btn"
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
            compareUrl
              ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm"
              : "bg-slate-100 text-slate-400 pointer-events-none"
          }`}
        >
          <GitCompare size={16} />
          Compare Selected ({selected.length})
        </Link>
        {selected.length > 0 && (
          <button
            onClick={() => setSelected([])}
            className="text-xs text-slate-400 hover:text-slate-600 underline cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
