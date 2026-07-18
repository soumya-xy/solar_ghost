import React, { useState, useRef, useEffect } from "react";
import { Search, CheckCircle2, AlertTriangle, ShieldCheck, ExternalLink } from "lucide-react";
import almmData from "../data/almm-snapshot.json";
import { useLanguage } from "../context/LanguageContext";

const POPULAR_CHIPS = ["Waaree Energies", "Tata Power Solar", "Adani Solar", "Vikram Solar", "Premier Energies"];

export default function AlmmVerifierField() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmed = searchTerm.trim().toLowerCase();
  const matched =
    trimmed.length > 0
      ? almmData.approvedManufacturers.filter((m) => m.toLowerCase().includes(trimmed))
      : [];

  const isEligible = matched.length > 0;
  const suggestions = matched.slice(0, 8);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (name: string) => {
    setSearchTerm(name);
    setShowSuggestions(false);
  };

  return (
    <div id="almm_verifier_card" className="bg-emerald-900/20 border border-emerald-600/50 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
          <h3 className="font-display font-bold text-emerald-200 text-sm tracking-tight">{t("almm_title")}</h3>
        </div>
        <a
          href={almmData.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="text-[10px] font-mono text-emerald-400/70 hover:text-emerald-200 flex items-center gap-1 transition-colors"
        >
          <span>{t("mnre_almm_portal")}</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <p className="font-sans text-xs text-emerald-300/70 mb-4 leading-relaxed">{t("almm_subtitle")}</p>

      <div className="relative mb-3" ref={containerRef}>
        <input
          id="almm_vendor_search_input"
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder={t("almm_placeholder")}
          autoComplete="off"
          role="combobox"
          aria-expanded={showSuggestions && suggestions.length > 0}
          aria-controls="almm_autocomplete_list"
          className="w-full pl-10 pr-4 py-2.5 bg-emerald-950/70 border border-emerald-600/60 rounded-xl font-sans text-xs text-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all placeholder-emerald-400/40"
        />
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-emerald-400/60 pointer-events-none" />

        {showSuggestions && trimmed.length > 0 && suggestions.length > 0 && (
          <ul
            id="almm_autocomplete_list"
            role="listbox"
            className="absolute z-20 left-0 right-0 top-full mt-1 bg-[#091413] border border-emerald-600 rounded-xl shadow-xl max-h-48 overflow-y-auto"
          >
            {suggestions.map((name) => (
              <li key={name} role="option">
                <button
                  type="button"
                  onClick={() => handleSelect(name)}
                  className="w-full text-left px-3 py-2.5 hover:bg-emerald-950/60 border-b border-emerald-600/40 last:border-0 font-sans text-xs text-emerald-200 transition-colors cursor-pointer"
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {searchTerm.trim().length > 0 && (
        <div className="mb-4 animate-fade-in">
          {isEligible ? (
            <div
              id="almm_status_eligible"
              className="bg-emerald-950/80 border border-emerald-500/50 p-3 rounded-xl flex items-start gap-2.5 text-emerald-200"
            >
              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-display font-bold text-xs text-emerald-300 block">{t("almm_eligible")}</span>
                <span className="font-sans text-[11px] text-emerald-300/70 mt-0.5 block">
                  {t("matching_manufacturer")} <strong>{matched[0]}</strong>
                </span>
              </div>
            </div>
          ) : (
            <div
              id="almm_status_not_found"
              className="bg-amber-950/50 border border-amber-900/50 p-3 rounded-xl flex items-start gap-2.5 text-amber-200"
            >
              <AlertTriangle className="h-4.5 w-4.5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-sans text-xs text-amber-300 block">
                  {t("almm_not_found", { date: almmData.asOfDate })}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <div>
        <span className="text-[10px] font-mono font-semibold text-emerald-400/60 uppercase block mb-1.5">
          {t("almm_popular_chips")}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleSelect(chip)}
              className="px-2.5 py-1 bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-600/40 rounded-lg text-[10px] font-mono text-emerald-300 transition-colors cursor-pointer"
            >
              + {chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
