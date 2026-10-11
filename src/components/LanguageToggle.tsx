"use client";

import { useLanguage, type Lang } from "@/lib/i18n/LanguageContext";

const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "hi", label: "HI" },
  { code: "mr", label: "MR" },
];

export function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex items-center bg-slate-100 border border-slate-200 rounded-xl p-0.5 gap-0.5">
      {LANGS.map((l) => (
        <button
          key={l.code}
          id={`lang-toggle-${l.code}`}
          onClick={() => setLang(l.code)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            lang === l.code
              ? "bg-white text-[#10334A] shadow-sm border border-slate-200"
              : "text-slate-500 hover:text-slate-700"
          }`}
          title={l.code === "en" ? "English" : l.code === "hi" ? "Hindi" : "Marathi"}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
