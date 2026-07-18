import React from "react";
import { ShieldCheck, ShieldAlert, AlertTriangle, Info } from "lucide-react";
import { calculateApprovalScore, ApprovalScoreParams } from "../lib/calculateApprovalScore";
import { useLanguage } from "../context/LanguageContext";

interface ApprovalScoreBadgeProps extends ApprovalScoreParams {
  discomName: string;
}

export default function ApprovalScoreBadge({
  congestionTier,
  netMeteringCapExists,
  capacityKW,
  lastReviewedDate = "2026-07",
  discomName
}: ApprovalScoreBadgeProps) {
  const { t } = useLanguage();

  const result = calculateApprovalScore({
    congestionTier,
    netMeteringCapExists,
    capacityKW,
    lastReviewedDate
  });

  const colorStyles = {
    Good: {
      badgeBg: "bg-emerald-950/80 text-emerald-200 border-emerald-600/60",
      icon: <ShieldCheck className="h-4 w-4 text-emerald-300" />
    },
    Moderate: {
      badgeBg: "bg-amber-950/80 text-amber-300 border-amber-800/60",
      icon: <AlertTriangle className="h-4 w-4 text-amber-400" />
    },
    Slow: {
      badgeBg: "bg-rose-950/80 text-rose-300 border-rose-800/60",
      icon: <ShieldAlert className="h-4 w-4 text-rose-400" />
    }
  };

  const style = colorStyles[result.label];
  const translatedLabel =
    result.label === "Good"
      ? t("outlook_good")
      : result.label === "Moderate"
      ? t("outlook_moderate")
      : t("outlook_slow");

  const congestionLabel =
    congestionTier === "low"
      ? t("congestion_tier_low")
      : congestionTier === "high"
      ? t("congestion_tier_high")
      : t("congestion_tier_medium");

  return (
    <div id="approval_score_badge_container" className="bg-emerald-900/20 border border-emerald-600/50 rounded-2xl p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          {style.icon}
          <h4 className="font-display font-bold text-xs text-white uppercase tracking-wider">
            {t("approval_outlook")}:
          </h4>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border ${style.badgeBg}`}>
            {translatedLabel}
          </span>
        </div>

        <div className="text-[10px] font-mono text-emerald-400/70 flex items-center gap-1">
          <span>{discomName}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-3 text-[11px] font-sans">
        <div className="bg-emerald-950/50 p-2 rounded-xl border border-emerald-600/30">
          <span className="text-emerald-400/60 block text-[9px] font-mono uppercase">{t("congestion_tier_label")}</span>
          <span className="font-semibold text-emerald-200">{congestionLabel}</span>
        </div>
        <div className="bg-emerald-950/50 p-2 rounded-xl border border-emerald-600/30">
          <span className="text-emerald-400/60 block text-[9px] font-mono uppercase">{t("cap_warning_label")}</span>
          <span className="font-semibold text-emerald-200">
            {netMeteringCapExists ? t("quota_yes") : t("standard_quota")}
          </span>
        </div>
        <div className="bg-emerald-950/50 p-2 rounded-xl border border-emerald-600/30 col-span-2 sm:col-span-1">
          <span className="text-emerald-400/60 block text-[9px] font-mono uppercase">{t("system_sizing_load")}</span>
          <span className="font-semibold text-emerald-200">
            {capacityKW} kW {capacityKW > 3 ? t("large_system_review") : t("standard_fast_track")}
          </span>
        </div>
      </div>

      <p className="font-sans text-[10.5px] text-emerald-300/65 leading-relaxed flex items-start gap-1.5 border-t border-emerald-600/30 pt-2.5">
        <Info className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
        <span>{t("approval_disclaimer", { date: result.lastReviewedDate })}</span>
      </p>
    </div>
  );
}
