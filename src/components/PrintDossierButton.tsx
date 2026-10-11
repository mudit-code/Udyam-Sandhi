"use client";

import { Printer } from "lucide-react";

export function PrintDossierButton() {
  return (
    <button
      onClick={() => window.print()}
      id="print-dossier-btn"
      className="inline-flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-900 transition-colors shadow-sm cursor-pointer"
    >
      <Printer size={16} />
      Download / Print PDF
    </button>
  );
}
