import React from "react";
import { Sun, Compass, Maximize, Clock } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function RooftopQuickTips() {
  const { t } = useLanguage();

  return (
    <div id="rooftop_quick_tips_card" className="mt-4 bg-emerald-900/35 border border-emerald-600/60 rounded-2xl p-4.5 shadow-sm backdrop-blur-sm">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-emerald-800/60">
        <Sun className="h-4 w-4 text-emerald-400" />
        <h4 className="font-display font-bold text-lg text-white uppercase tracking-wider">
          {t("map_tips_title")}
        </h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Tip 1 */}
        <div className="bg-emerald-950/70 border border-emerald-800/50 p-3 rounded-xl flex flex-col justify-between">
          <div className="flex items-center gap-1.5 mb-1.5 text-emerald-300 font-display font-bold text-xs">
            <Maximize className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>{t("map_tip1_title")}</span>
          </div>
          <p className="font-sans text-[11px] text-emerald-300/75 leading-relaxed">
            {t("map_tip1_desc")}
          </p>
        </div>

        {/* Tip 2 */}
        <div className="bg-emerald-950/70 border border-emerald-800/50 p-3 rounded-xl flex flex-col justify-between">
          <div className="flex items-center gap-1.5 mb-1.5 text-emerald-300 font-display font-bold text-xs">
            <Compass className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>{t("map_tip2_title")}</span>
          </div>
          <p className="font-sans text-[11px] text-emerald-300/75 leading-relaxed">
            {t("map_tip2_desc")}
          </p>
        </div>

        {/* Tip 3 */}
        <div className="bg-emerald-950/70 border border-emerald-800/50 p-3 rounded-xl flex flex-col justify-between">
          <div className="flex items-center gap-1.5 mb-1.5 text-emerald-300 font-display font-bold text-xs">
            <Clock className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>{t("map_tip3_title")}</span>
          </div>
          <p className="font-sans text-[11px] text-emerald-300/75 leading-relaxed">
            {t("map_tip3_desc")}
          </p>
        </div>
      </div>
    </div>
  );
}
