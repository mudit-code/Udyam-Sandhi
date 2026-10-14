"use client";

import { LogOut, X, AlertTriangle } from "lucide-react";
import { logoutSimulationUser } from "@/app/actions/auth";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

export function LogoutButton({ 
  className,
  buttonText = "Logout",
  showIcon = true,
  children,
}: { 
  className?: string;
  buttonText?: string;
  showIcon?: boolean;
  children?: React.ReactNode;
}) {
  const [showModal, setShowModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!showModal) return;
    
    // Prevent background scrolling while modal is open
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowModal(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showModal]);

  const modalContent = (
    <div 
      id="logout-modal"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setShowModal(false);
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-dialog-title"
    >
      <div 
        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
              <LogOut size={20} className="translate-x-0.5" />
            </div>
            <div>
              <h3 id="logout-dialog-title" className="text-base font-bold text-[#10334A] leading-tight">
                Log Out
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Confirm session termination
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          <p className="text-sm font-medium text-slate-700 leading-relaxed">
            Are you sure you want to log out of Udyam Sandhi?
          </p>

          <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <span className="leading-relaxed font-medium">
              Any unsaved changes or active draft form entries will be lost once logged out.
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button 
            type="button"
            onClick={() => setShowModal(false)}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          
          <form action={logoutSimulationUser}>
            <button 
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2 text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl shadow-xs hover:shadow transition-all cursor-pointer"
            >
              <LogOut size={14} />
              <span>Log Out</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button 
        type="button" 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setShowModal(true);
        }}
        className={className || "text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 px-4 py-2 rounded-xl flex items-center transition-colors cursor-pointer"}
      >
        {children || (
          <>
            {showIcon && <LogOut size={16} className="mr-2" />}
            <span>{buttonText}</span>
          </>
        )}
      </button>

      {mounted && showModal && typeof document !== "undefined" && createPortal(modalContent, document.body)}
    </>
  );
}
