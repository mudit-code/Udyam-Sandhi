"use client";

import { useState, useTransition } from "react";
import { parseStartupProfile } from "@/app/actions/parseStartupProfile";
import { Sparkles, ChevronDown, ChevronUp } from "lucide-react";

interface ParseResult {
  domain: string;
  trlLevel: number;
  trlJustification: string;
  technologyTags: string[];
  confidence: "HIGH" | "MEDIUM" | "LOW";
}

const TRL_LABELS: Record<number, string> = {
  1: "Basic Principles Observed",
  2: "Technology Concept Formulated",
  3: "Proof of Concept Demonstrated",
  4: "Technology Validated in Lab",
  5: "Technology Validated in Sandbox",
  6: "Technology Demonstrated in Pilot",
  7: "System Prototype Operational",
  8: "System Complete & Qualified",
  9: "System Proven in Production",
};

const CONFIDENCE_STYLES: Record<string, string> = {
  HIGH: "bg-green-100 text-green-800 border-green-300",
  MEDIUM: "bg-yellow-100 text-yellow-800 border-yellow-300",
  LOW: "bg-red-100 text-red-700 border-red-300",
};

export function AiProfileParserWidget({ startupId }: { startupId: string }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ParseResult | null>(null);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleParse() {
    startTransition(async () => {
      const res = await parseStartupProfile(startupId, text);
      setResult(res);
    });
  }

  return (
    <div className="bg-white border border-indigo-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Collapsible Header */}
      <button
        id="ai-parser-toggle"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 hover:bg-indigo-50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
            <Sparkles size={18} className="text-indigo-600" />
          </div>
          <div className="text-left">
            <p className="font-extrabold text-slate-800 text-sm">AI Profile & TRL Parser</p>
            <p className="text-xs text-slate-500">Auto-extract domain, TRL level, and tech tags from your pitch text</p>
          </div>
        </div>
        {open ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-4 border-t border-indigo-100">
          <div className="pt-4">
            <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wider">
              Paste your pitch deck text or describe your solution
            </label>
            <textarea
              id="pitch-deck-textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="E.g. We are building a solar-powered IoT irrigation system for farmers. Our MVP has been deployed in 3 pilot districts with 200 farmers. The system uses ML to predict crop water needs..."
              className="w-full h-32 px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
            />
            <p className="text-xs text-slate-400 mt-1">Minimum 50 characters for accurate results</p>
          </div>

          <button
            id="run-ai-parse-btn"
            onClick={handleParse}
            disabled={isPending || text.trim().length < 20}
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Sparkles size={15} />
            {isPending ? "Analysing..." : "Run AI Parse"}
          </button>

          {result && (
            <div className="space-y-3 pt-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Extracted Results — saved to your profile</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Domain */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-1">Domain</p>
                  <p className="font-extrabold text-blue-900 text-lg">{result.domain}</p>
                </div>

                {/* TRL */}
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-purple-500 uppercase tracking-wider mb-1">TRL Level</p>
                  <p className="font-extrabold text-purple-900 text-lg">TRL {result.trlLevel}</p>
                  <p className="text-xs text-purple-600 mt-0.5">{TRL_LABELS[result.trlLevel]}</p>
                </div>

                {/* Confidence */}
                <div className={`border rounded-xl p-4 ${CONFIDENCE_STYLES[result.confidence]}`}>
                  <p className="text-xs font-bold uppercase tracking-wider mb-1 opacity-70">Parse Confidence</p>
                  <p className="font-extrabold text-lg">{result.confidence}</p>
                </div>
              </div>

              {/* TRL Justification */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">TRL Justification</p>
                <p className="text-sm text-slate-700">{result.trlJustification}</p>
              </div>

              {/* Tech Tags */}
              {result.technologyTags.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detected Technology Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {result.technologyTags.map((tag) => (
                      <span
                        key={tag}
                        className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full text-xs font-bold"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-xs text-green-600 font-medium">
                Profile updated successfully. Tags and domain saved to your startup record.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
