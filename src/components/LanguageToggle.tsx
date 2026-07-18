import React from "react";
import { useLanguage } from "../context/LanguageContext";

interface LanguageToggleProps {
  variant?: "light" | "dark";
}

export default function LanguageToggle({ variant = "dark" }: LanguageToggleProps) {
  const { language, setLanguage } = useLanguage();
  const isLight = variant === "light";

  return (
    <div
      className={`flex items-center gap-1 p-1 rounded-xl border ${
        isLight
          ? "bg-slate-100 border-slate-200"
          : "bg-emerald-900/60 border-emerald-800"
      }`}
    >
      <button
        id="lang_toggle_en"
        type="button"
        onClick={() => setLanguage("en")}
        className={`px-2.5 py-1 text-xs font-display font-bold rounded-lg transition-all cursor-pointer ${
          language === "en"
            ? isLight
              ? "bg-blue-800 text-white shadow-sm"
              : "bg-emerald-600 text-emerald-100 shadow-sm"
            : isLight
            ? "text-slate-600 hover:text-slate-900 hover:bg-white"
            : "text-emerald-300 hover:text-emerald-100 hover:bg-emerald-800/40"
        }`}
      >
        EN
      </button>
      <button
        id="lang_toggle_hi"
        type="button"
        onClick={() => setLanguage("hi")}
        className={`px-2.5 py-1 text-xs font-display font-bold rounded-lg transition-all cursor-pointer ${
          language === "hi"
            ? isLight
              ? "bg-blue-800 text-white shadow-sm"
              : "bg-emerald-600 text-emerald-100 shadow-sm"
            : isLight
            ? "text-slate-600 hover:text-slate-900 hover:bg-white"
            : "text-emerald-300 hover:text-emerald-100 hover:bg-emerald-800/40"
        }`}
      >
        हिं
      </button>
    </div>
  );
}
