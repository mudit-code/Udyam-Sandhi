"use client";

import { useState } from "react";
import { shortlistApplication } from "@/app/actions/evaluation";
import { useRouter } from "next/navigation";
import { Rocket, CheckCircle2, XCircle, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";

interface PilotShortlistCardProps {
  applicationId: string;
  status: string;
  pilotId?: string;
  isPilotManager?: boolean;
}

export function PilotShortlistCard({
  applicationId,
  status,
  pilotId,
  isPilotManager = false,
}: PilotShortlistCardProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDecision = async (shortlist: boolean) => {
    setLoading(true);
    try {
      await shortlistApplication(applicationId, shortlist);
      router.refresh();
    } catch (err: any) {
      alert(err.message || "Failed to submit shortlist decision");
    } finally {
      setLoading(false);
    }
  };

  if (status === "SHORTLISTED_FOR_PILOT") {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-100 text-emerald-800 rounded-xl flex items-center justify-center shrink-0">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-emerald-900">Shortlisted for Pilot</h4>
            <p className="text-xs text-emerald-700 mt-0.5">
              This startup is approved for deployment. Pilot workspace and milestones have been provisioned.
            </p>
          </div>
        </div>
        {isPilotManager && pilotId && (
          <Link
            href={`/pilots/${pilotId}`}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shrink-0 shadow-2xs"
          >
            <span>Open Pilot Workspace</span>
            <ArrowRight size={14} />
          </Link>
        )}
      </div>
    );
  }

  if (status === "NOT_SHORTLISTED") {
    return (
      <div className="bg-slate-100 border border-slate-200 rounded-2xl p-5 flex items-center gap-3">
        <XCircle size={20} className="text-slate-400 shrink-0" />
        <div>
          <h4 className="text-sm font-bold text-slate-700">Not Shortlisted for Pilot</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            This proposal concluded at the evaluation stage and was not selected for pilot deployment.
          </p>
        </div>
      </div>
    );
  }

  if (status === "EVALUATION_COMPLETED") {
    return (
      <div className="bg-white border-2 border-orange-200 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-orange-100 text-orange-800 rounded-xl flex items-center justify-center shrink-0">
            <Rocket size={20} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#10334A]">Pilot Selection Decision</h4>
            <p className="text-xs text-slate-600 mt-0.5">
              Evaluation scoring is complete. Choose whether to advance this startup into an active pilot workspace with contract milestone templates.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            onClick={() => handleDecision(false)}
            disabled={loading}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            Do Not Shortlist
          </button>
          <button
            onClick={() => handleDecision(true)}
            disabled={loading}
            className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs disabled:opacity-50"
          >
            {loading ? <Loader2 size={13} className="animate-spin" /> : <Rocket size={13} />}
            <span>Shortlist for Pilot Deployment</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
}
