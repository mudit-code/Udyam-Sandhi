"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Calendar, Landmark, Coins, ArrowRight, Sparkles } from "lucide-react";
import { formatIST } from "@/lib/challengeValidation";

export interface PublicChallengeItem {
  id: string;
  title: string;
  domain: string | null;
  problemDescription?: string | null;
  problemBackground?: string | null;
  budgetCeiling: number | null;
  applicationsOpenAt: Date | string | null;
  applicationsCloseAt: Date | string | null;
  department: {
    id: string;
    name: string;
  } | null;
}

interface PublicChallengesClientProps {
  challenges: PublicChallengeItem[];
}

export function PublicChallengesClient({ challenges }: PublicChallengesClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("ALL");

  // Extract unique domains
  const domains = useMemo(() => {
    const set = new Set<string>();
    challenges.forEach((c) => {
      if (c.domain && c.domain.trim()) {
        set.add(c.domain.trim());
      }
    });
    return Array.from(set);
  }, [challenges]);

  // Filtered challenges
  const filteredChallenges = useMemo(() => {
    return challenges.filter((c) => {
      const matchesFilter =
        selectedFilter === "ALL" ||
        c.domain?.toLowerCase() === selectedFilter.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.department?.name?.toLowerCase().includes(q) ||
        c.domain?.toLowerCase().includes(q) ||
        c.problemDescription?.toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [challenges, selectedFilter, searchQuery]);

  const formatBudget = (val: number | null) => {
    if (!val) return "Open Budget";
    return `₹${val.toLocaleString("en-IN")}`;
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* Filter Tabs & Search Bar */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* Domain Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-600 self-start overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setSelectedFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              selectedFilter === "ALL"
                ? "bg-white text-slate-900 shadow-xs font-semibold"
                : "hover:text-slate-900"
            }`}
          >
            All <span className="opacity-70 ml-1">({challenges.length})</span>
          </button>
          {domains.map((dom) => {
            const count = challenges.filter(
              (c) => c.domain?.toLowerCase() === dom.toLowerCase()
            ).length;
            const isSelected = selectedFilter.toLowerCase() === dom.toLowerCase();
            return (
              <button
                key={dom}
                type="button"
                onClick={() => setSelectedFilter(dom)}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "bg-white text-orange-700 shadow-xs font-semibold"
                    : "hover:text-slate-900"
                }`}
              >
                {dom} <span className="opacity-70 ml-1">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search challenges..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 shadow-2xs"
          />
        </div>
      </div>

      {/* Tabular Card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col">
        {/* Table Header Row (Pinned) */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          <div className="col-span-5">Challenge Topic</div>
          <div className="col-span-2">Department</div>
          <div className="col-span-2">Budget Ceiling</div>
          <div className="col-span-2">Deadline</div>
          <div className="col-span-1 text-right">Action</div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-slate-200 flex flex-col">
          {filteredChallenges.map((challenge) => {
            const isClosed = challenge.applicationsCloseAt
              ? new Date(challenge.applicationsCloseAt).getTime() < Date.now()
              : false;

            return (
              <div
                key={challenge.id}
                className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/40 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-4 md:items-center"
              >
                {/* Topic & Title */}
                <div className="md:col-span-5 flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isClosed ? "bg-slate-300" : "bg-emerald-500"
                    }`}
                    title={isClosed ? "Submission window closed" : "Active challenge"}
                  />

                  <div className="min-w-0 flex-1 flex items-center gap-2">
                    <Link
                      href={`/challenges/${challenge.id}`}
                      className="text-left font-medium text-slate-900 hover:text-orange-600 transition-colors text-sm truncate cursor-pointer font-semibold"
                      title={challenge.title}
                    >
                      {challenge.title}
                    </Link>

                    {challenge.domain && (
                      <span className="hidden lg:inline-flex shrink-0 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200/60 font-mono">
                        {challenge.domain}
                      </span>
                    )}
                  </div>
                </div>

                {/* Department */}
                <div className="md:col-span-2 flex items-center min-w-0 text-xs text-slate-700">
                  <span className="truncate" title={challenge.department?.name || "Government Department"}>
                    {challenge.department?.name || "Government Department"}
                  </span>
                </div>

                {/* Budget Ceiling */}
                <div className="md:col-span-2 flex items-center text-xs font-semibold text-[#10334A]">
                  <span className="truncate">{formatBudget(challenge.budgetCeiling)}</span>
                </div>

                {/* Deadline */}
                <div className="md:col-span-2 flex items-center min-w-0 text-xs text-slate-600">
                  {challenge.applicationsCloseAt ? (
                    <div className="flex items-center gap-1.5 truncate">
                      <Calendar size={13} className="text-orange-500 shrink-0" />
                      <span className="font-medium text-slate-800">
                        {formatIST(challenge.applicationsCloseAt)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Open Window
                    </span>
                  )}
                </div>

                {/* Action Button */}
                <div className="md:col-span-1 flex items-center justify-end pt-1 md:pt-0">
                  <Link
                    href={`/challenges/${challenge.id}`}
                    className="inline-flex items-center justify-center px-3.5 py-1.5 bg-slate-100 hover:bg-orange-600 text-slate-700 hover:text-white text-xs font-semibold rounded-lg transition-colors border border-slate-200 hover:border-orange-600 shadow-2xs"
                  >
                    <span>View</span>
                  </Link>
                </div>
              </div>
            );
          })}

          {/* Empty State */}
          {filteredChallenges.length === 0 && (
            <div className="text-center py-16 px-4 bg-white">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Search size={18} />
              </div>
              <p className="text-sm font-semibold text-slate-700">
                {challenges.length === 0
                  ? "No active challenges available right now."
                  : "No challenges match your search filter."}
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {challenges.length === 0
                  ? "Check back soon as new government problem statements are published regularly."
                  : "Try clearing your search query or choosing another domain tab."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
