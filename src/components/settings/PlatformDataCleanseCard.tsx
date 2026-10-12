"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Trash2, 
  AlertTriangle, 
  X, 
  ShieldAlert, 
  CheckCircle2, 
  Loader2,
  Database
} from "lucide-react";
import { cleanAllPlatformDataAction } from "@/app/actions/systemReset";

export function PlatformDataCleanseCard() {
  const router = useRouter();
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleCleanData = async () => {
    setIsDeleting(true);
    setStatusMessage(null);

    try {
      // Clear client-side task storage
      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem("co_tasks_store_v2");
          localStorage.removeItem("pm_tasks_store_v2");
          localStorage.removeItem("po_tasks_store_v2");
          localStorage.setItem("co_tasks_store_v2", "[]");
          localStorage.setItem("pm_tasks_store_v2", "[]");
          localStorage.setItem("po_tasks_store_v2", "[]");
        } catch (e) {
          console.warn("Local storage clear warning:", e);
        }
      }

      // Execute server-side database cleanse
      const res = await cleanAllPlatformDataAction();

      if (res.success) {
        setStatusMessage({
          type: "success",
          text: "Platform wiped clean! All challenges, applications, pilots, and audit reports have been permanently removed.",
        });
        setIsWarningOpen(false);
        router.refresh();
      } else {
        setStatusMessage({
          type: "error",
          text: res.error || "Failed to clean platform data.",
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err?.message || "An unexpected error occurred during platform cleanse.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Status banner after action */}
      {statusMessage && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-sm animate-in fade-in ${
            statusMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {statusMessage.type === "success" ? (
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle size={18} className="text-red-600 shrink-0" />
            )}
            <span className="font-semibold">{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="p-1 hover:bg-black/5 rounded-lg text-slate-500 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Danger Zone Cleanse Setting Card */}
      <div className="bg-red-50/40 border-2 border-red-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs hover:shadow-xs transition-all">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-red-100 text-red-600 shrink-0 border border-red-200">
            <Trash2 size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-red-950 text-sm sm:text-base">
                Clean All Demo & Operational Data
              </h3>
              <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-200">
                Dept Admin Only
              </span>
            </div>
            <p className="text-xs sm:text-sm text-red-800/80 mt-0.5">
              Permanently delete every challenge, application, pilot workspace, and audit report to reset the platform to a pristine state.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsWarningOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow transition-all shrink-0 cursor-pointer"
        >
          <Trash2 size={16} />
          <span>Clean Platform Data</span>
        </button>
      </div>

      {/* Warning Card Modal */}
      {isWarningOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-red-200 overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col">
            
            {/* Modal Header */}
            <div className="px-6 py-5 bg-red-50/70 border-b border-red-100 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
                  <ShieldAlert size={22} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-red-950">
                    Warning: Irreversible Platform Cleanse
                  </h3>
                  <p className="text-xs text-red-700 font-medium">
                    Please confirm before wiping platform records
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => !isDeleting && setIsWarningOpen(false)}
                disabled={isDeleting}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-40"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs sm:text-sm text-slate-700">
              <p className="font-semibold text-slate-900 leading-relaxed">
                Are you sure you want to clean all demo data and platform records?
              </p>

              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 space-y-2 text-xs text-amber-900">
                <p className="font-bold flex items-center gap-1.5 text-amber-950">
                  <AlertTriangle size={15} className="text-amber-600" />
                  <span>The following records will be permanently deleted:</span>
                </p>
                <ul className="list-disc pl-5 space-y-1 text-amber-900/90 font-medium">
                  <li><strong>Every Challenge</strong> and associated formulation dossiers</li>
                  <li><strong>Every Application</strong>, technical proposal, and startup rating</li>
                  <li><strong>Every Pilot Workspace</strong>, telemetry feed, and milestone record</li>
                  <li><strong>Every Audit Report</strong> and chronological ledger history</li>
                  <li><strong>All queued tasks</strong> across CO, PM, and PO role dashboards</li>
                </ul>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600">
                <strong>Preserved:</strong> User logins, department profiles, and government role assignments will remain completely intact.
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsWarningOpen(false)}
                disabled={isDeleting}
                className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCleanData}
                disabled={isDeleting}
                className="w-full sm:w-auto px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Wiping Platform Data...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    <span>Yes, Delete Everything</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
