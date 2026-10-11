"use client";

import { useState, useTransition } from "react";
import { createCitationAdoption } from "@/app/actions/createCitationAdoption";

interface Props {
  vprId: string;
  departmentId: string;
  officerUserId: string;
}

export function CitationAdoptionForm({ vprId, departmentId, officerUserId }: Props) {
  const [justification, setJustification] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit() {
    startTransition(async () => {
      try {
        await createCitationAdoption(vprId, departmentId, officerUserId, justification);
        setStatus("success");
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to submit request");
        setStatus("error");
      }
    });
  }

  if (status === "success") {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-green-800">
        <p className="font-bold">Citation Adoption Requested Successfully</p>
        <p className="text-sm mt-1">Your department's request has been submitted and logged in the audit trail. A Procurement Officer will review it shortly.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-bold text-slate-700">Justification Note</label>
      <textarea
        id="citation-justification"
        value={justification}
        onChange={(e) => setJustification(e.target.value)}
        rows={4}
        placeholder="Describe why your department wants to adopt this solution, and how it aligns with your operational needs..."
        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
      />
      {status === "error" && (
        <p className="text-xs text-red-600 font-medium">{errorMsg}</p>
      )}
      <button
        id="submit-citation-btn"
        onClick={handleSubmit}
        disabled={isPending || justification.trim().length < 10}
        className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isPending ? "Submitting..." : "Submit Citation Adoption Request"}
      </button>
    </div>
  );
}
