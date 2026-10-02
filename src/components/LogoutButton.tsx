"use client";

import { LogOut, X } from "lucide-react";
import { logoutSimulationUser } from "@/app/actions/auth";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

export function LogoutButton({ className }: { className?: string }) {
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

  const modalContent = showModal && mounted ? (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200"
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
        className="relative w-full max-w-md bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-7 animate-in zoom-in-95 duration-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient background accent blobs */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top-right close button */}
        <button
          type="button"
          onClick={() => setShowModal(false)}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X size={16} strokeWidth={2.5} />
        </button>

        {/* Warning Icon Badge */}
        <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600 mb-4 shadow-2xs">
          <LogOut size={22} className="stroke-[2.2] translate-x-0.5" />
        </div>

        {/* Content */}
        <div className="pr-6 mb-6">
          <h3 id="logout-dialog-title" className="text-xl font-bold text-slate-900 tracking-tight mb-2">
            Log out
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed font-medium">
            Are you sure you want to log out? Any unsaved progress in your current workspace may be lost.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
          <button 
            type="button"
            onClick={() => setShowModal(false)}
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer text-center"
          >
            Cancel
          </button>
          
          <form action={logoutSimulationUser} className="w-full sm:w-auto">
            <button 
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl shadow-md shadow-red-600/20 transition-all cursor-pointer"
            >
              <LogOut size={15} />
              <span>Log out</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button 
        type="button" 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setShowModal(true);
        }}
        className={className || "text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 px-4 py-1.5 rounded-md flex items-center transition-colors"}
      >
        <LogOut size={16} className="mr-2" />
        Logout
      </button>

      {mounted && typeof document !== "undefined" && createPortal(modalContent, document.body)}
    </>
  );
}
