"use client";

import { LogOut } from "lucide-react";
import { logoutSimulationUser } from "@/app/actions/auth";
import { useState } from "react";

export function LogoutButton({ className }: { className?: string }) {
  const [showModal, setShowModal] = useState(false);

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

      {showModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={(e) => {
            e.stopPropagation();
            setShowModal(false);
          }}
        >
          <div 
            className="bg-white rounded-lg p-6 max-w-sm w-full mx-4 shadow-xl border border-slate-200 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Log out</h3>
            <p className="text-slate-600 mb-6">Are you sure you want to log out?</p>
            <div className="flex justify-end space-x-3">
              <button 
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowModal(false);
                }}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <form action={logoutSimulationUser}>
                <button 
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
                >
                  Log out
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
