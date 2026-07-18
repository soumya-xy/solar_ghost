import React, { useState } from "react";
import { 
  TrendingUp, 
  Leaf, 
  FileDown, 
  Coins, 
  Zap, 
  Calendar,
  CheckCircle,
  AlertTriangle,
  Info,
  Loader2
} from "lucide-react";
import { SolarPotentialResult } from "../lib/calculateSolarPotential";
import discomData from "../lib/discomStaticData.json";
import { useLanguage } from "../context/LanguageContext";

interface DashboardMetricsProps {
  result: SolarPotentialResult | null;
  onGeneratePDF: () => void;
  isGeneratingPDF: boolean;
  rawAreaSqFt: number;
  selectedDiscom: string;
  solarSource: string;
  inputMethod?: "traced" | "manual";
}

export default function DashboardMetrics({
  result,
  onGeneratePDF,
  isGeneratingPDF,
  rawAreaSqFt,
  selectedDiscom,
  solarSource,
  inputMethod = "traced"
}: DashboardMetricsProps) {
  const { t } = useLanguage();
  const [hoveredMonth, setHoveredMonth] = useState<{ month: string; value: number } | null>(null);
  const [showFullTimeline, setShowFullTimeline] = useState(false);

  // Look up current state and DISCOM details from static database
  const currentStateObj = discomData.states.find(s => s.discoms.some(d => d.name === selectedDiscom));

  if (!result) {
    return (
      <div id="dashboard_empty_state" className="card-premium h-full flex flex-col items-center justify-center text-center py-16 px-8 animate-fade-in">
        <div className="h-16 w-16 rounded-full bg-emerald-950/60 flex items-center justify-center mb-6">
          <Zap className="h-8 w-8 text-emerald-200 animate-pulse" />
        </div>
        <h3 className="font-display font-bold text-white text-xl mb-2">{t("dashboard_empty_title")}</h3>
        <p className="font-sans text-sm text-emerald-300/70 max-w-sm leading-relaxed mb-6">
          {t("dashboard_empty_desc")}
        </p>
        <div className="flex gap-2.5 items-center px-4 py-2 bg-emerald-950/40 border border-emerald-600 rounded-xl text-xs text-emerald-200 font-mono">
          <span>{t("mumbai_default_note")}</span>
        </div>
      </div>
    );
  }

  // Calculate environmental impacts
  const co2OffsetTonnes = Math.round((result.netAnnualGenerationKWh * 0.82) / 10) / 100;
  const treesEquivalent = Math.round((result.netAnnualGenerationKWh * 0.82) / 22);

  const monthsList = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const maxGenValue = Math.max(...Object.values(result.monthlyGenerationKWh), 100);

  // Format currency helpers
  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div id="solar_ghost_dashboard" className="flex flex-col gap-6">
      
      {/* 1. CAPACITY HERO HEADER */}
      <div id="dashboard_hero_block" className="bg-emerald-900 text-emerald-200 rounded-2xl p-6 relative overflow-hidden shadow-lg border border-emerald-600">
        {/* Glow ambient background element */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-950/80 text-emerald-250 border border-emerald-600/60 mb-3 uppercase tracking-wider font-display">
              <TrendingUp className="h-3.5 w-3.5" /> {t("pm_surya_ghar_match")}
            </span>
            <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
              <h2 className="font-display font-bold text-2xl text-emerald-200 tracking-tight leading-none">
                {t("usable_solar_power")}
              </h2>
              {inputMethod === "manual" ? (
                <span id="badge_manual_entry" className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/60 text-emerald-200 border border-emerald-600 font-mono">
                  📐 {t("manual_input_badge")}
                </span>
              ) : (
                <span id="badge_traced_entry" className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 font-mono">
                  🛰️ {t("satellite_traced_badge")}
                </span>
              )}
            </div>
            <p className="font-sans text-xs text-emerald-300/70">
              {t("computed_for_area", { area: Math.round(rawAreaSqFt).toLocaleString(), source: solarSource })}
            </p>
          </div>
          
          <div className="text-left md:text-right">
            <div className="font-display font-extrabold text-4xl md:text-5xl text-emerald-200 leading-none flex items-baseline gap-1">
              {result.capacityKW} <span className="text-lg font-bold text-emerald-400 uppercase font-sans">kW</span>
            </div>
            <p className="font-sans text-[10px] text-emerald-300 mt-1 font-medium">
              {result.supportsMoreThanCap 
                ? t("capped_note", { capacity: result.rawCapacityKW })
                : t("optimized_sizing_completed")}
            </p>
          </div>
        </div>
      </div>

      {/* 2. PRIMARY BENTO GRID METRICS */}
      <div id="financial_metric_grid" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Gross Cost */}
        <div className="bg-emerald-800 border border-emerald-600 p-5 rounded-2xl flex flex-col justify-between shadow-sm hover:border-emerald-400 transition-all text-emerald-200">
          <span className="text-[10px] font-bold text-emerald-300/70 uppercase tracking-wider font-display">{t("gross_cost")}</span>
          <div className="mt-2">
            <div className="font-mono font-bold text-lg text-emerald-200 truncate">
              {formatINR(result.grossCostINR)}
            </div>
            <span className="text-[10px] text-emerald-400/60 block mt-1 font-sans">
              {t("benchmark_cost_sub")}
            </span>
          </div>
        </div>

        {/* Subsidy Eligible */}
        <div className="bg-emerald-800 border border-emerald-600 p-5 rounded-2xl flex flex-col justify-between shadow-sm border-l-4 border-l-emerald-400 hover:border-emerald-400 transition-all text-emerald-200">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider font-display font-semibold">{t("eligible_subsidy")}</span>
            <span className="bg-emerald-950 text-emerald-200 text-[8px] font-bold px-1.5 py-0.5 rounded leading-none shrink-0 font-display border border-emerald-600">
              {t("govt_aid_badge")}
            </span>
          </div>
          <div className="mt-2">
            <div className="font-mono font-bold text-lg text-emerald-200 truncate">
              {formatINR(result.subsidyINR)}
            </div>
            <span className="text-[10px] text-emerald-400/60 block mt-1 font-sans">
              {t("pm_subsidy_sub")}
            </span>
          </div>
        </div>

        {/* Net Cost */}
        <div className="bg-emerald-800 border border-emerald-600 p-5 rounded-2xl flex flex-col justify-between shadow-sm hover:border-emerald-400 transition-all text-emerald-200">
          <span className="text-[10px] font-bold text-emerald-300/70 uppercase tracking-wider font-display">{t("net_investment")}</span>
          <div className="mt-2">
            <div className="font-mono font-bold text-lg text-emerald-200 truncate">
              {formatINR(result.netCostINR)}
            </div>
            <span className="text-[10px] text-emerald-400/60 block mt-1 font-sans">
              {t("self_funded_sub")}
            </span>
          </div>
        </div>

        {/* Payback Period */}
        <div className="bg-emerald-950/40 border border-emerald-600/85 p-5 rounded-2xl flex flex-col justify-between shadow-sm hover:border-emerald-400 transition-all text-emerald-200">
          <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider font-display">{t("payback_period")}</span>
          <div className="mt-2">
            <div className="font-mono font-bold text-2xl text-emerald-200 flex items-baseline gap-1">
              {result.paybackYears} <span className="text-xs font-bold text-emerald-300 uppercase font-sans">{t("years")}</span>
            </div>
            <span className="text-[10px] text-emerald-400/60 block mt-1 font-sans">
              {t("net_payback_sub")}
            </span>
          </div>
        </div>

      </div>

      {/* 3. CO2 OFFSET & PERFORMANCE HIGHLIGHTS */}
      <div id="performance_highlights" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Gen Stats */}
        <div className="bg-emerald-800 border border-emerald-600 p-4.5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-emerald-950/60 text-emerald-200 flex items-center justify-center shrink-0 shadow-inner">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="font-mono font-bold text-sm text-emerald-200">
              {result.netAnnualGenerationKWh.toLocaleString()} {t("units_per_yr")}
            </div>
            <p className="font-sans text-xs text-emerald-300/70 mt-0.5">{t("clean_generation")}</p>
          </div>
        </div>

        {/* Financial Savings */}
        <div className="bg-emerald-800 border border-emerald-600 p-4.5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-emerald-950/80 text-emerald-200 flex items-center justify-center shrink-0 shadow-inner">
            <Coins className="h-5 w-5" />
          </div>
          <div>
            <div className="font-mono font-bold text-sm text-emerald-200">
              {formatINR(result.annualSavingsINR)} {t("per_yr")}
            </div>
            <p className="font-sans text-xs text-emerald-300/70 mt-0.5">
              {t("annual_savings")}
            </p>
          </div>
        </div>

        {/* Environmental Offset */}
        <div className="bg-emerald-800 border border-emerald-600 p-4.5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-emerald-950/60 text-emerald-200 flex items-center justify-center shrink-0 shadow-inner">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <div className="font-mono font-bold text-sm text-emerald-200 flex items-center gap-1">
              {co2OffsetTonnes} {t("co2_tons")} <span className="text-[9px] bg-emerald-950 text-emerald-250 px-1 py-0.2 rounded font-sans font-normal border border-emerald-600">-{treesEquivalent} {t("trees")}</span>
            </div>
            <p className="font-sans text-xs text-emerald-300/70 mt-0.5">{t("carbon_offset")}</p>
          </div>
        </div>

      </div>

      {/* 4. PERFORMANCE BAR CHART & CUMULATIVE SAVINGS (SIDE-BY-SIDE IN FULL WIDTH) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        
        {/* Seasonal Bar Chart (Real Monsoon Dip Visualization) */}
        <div id="seasonal_chart_card" className="bg-emerald-800 border border-emerald-600 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div>
                <h3 className="font-display font-bold text-emerald-250 text-base flex items-center gap-2">
                  <Calendar className="h-4.5 w-4.5 text-emerald-400" /> {t("monthly_gen_profile")}
                </h3>
                <p className="font-sans text-xs text-emerald-300/70 mt-0.5">
                  {t("nasa_profile_sub")}
                </p>
              </div>
              
              <div className="bg-emerald-950/60 border border-emerald-600 text-emerald-300 px-2.5 py-1 rounded-lg text-[9px] font-mono leading-none flex items-center gap-1 self-start">
                <Info className="h-3 w-3 shrink-0" />
                <span>{t("physically_accurate_derating")}</span>
              </div>
            </div>

            {/* Custom SVG Responsive Bar Chart */}
            <div className="relative w-full h-52 pt-4">
              <svg className="w-full h-full" viewBox="0 0 600 160" preserveAspectRatio="none">
                {/* Horizontal Grid lines */}
                <line x1="40" y1="20" x2="580" y2="20" stroke="#1d3e35" strokeWidth="1" />
                <line x1="40" y1="55" x2="580" y2="55" stroke="#1d3e35" strokeWidth="1" />
                <line x1="40" y1="90" x2="580" y2="90" stroke="#1d3e35" strokeWidth="1" />
                <line x1="40" y1="125" x2="580" y2="125" stroke="#1d3e35" strokeWidth="1" />
                <line x1="40" y1="140" x2="580" y2="140" stroke="#408a71" strokeWidth="1.5" opacity="0.3" />

                {/* Render Bars */}
                {monthsList.map((m, idx) => {
                  const val = result.monthlyGenerationKWh[m] || 0;
                  const barHeight = maxGenValue > 0 ? (val / maxGenValue) * 110 : 0;
                  const xPos = 40 + idx * 45;
                  const yPos = 140 - barHeight;
                  
                  // Highlight monsoon months
                  const isMonsoon = ["JUN", "JUL", "AUG", "SEP"].includes(m);
                  
                  return (
                    <g 
                      key={idx} 
                      className="cursor-pointer group"
                      onMouseEnter={() => setHoveredMonth({ month: m, value: val })}
                      onMouseLeave={() => setHoveredMonth(null)}
                    >
                      <rect 
                        x={xPos - 5} 
                        y="10" 
                        width="40" 
                        height="140" 
                        fill="transparent" 
                      />
                      <rect
                        x={xPos + 5}
                        y={yPos}
                        width="20"
                        height={barHeight}
                        rx="3"
                        className={`transition-all duration-300 ${
                          isMonsoon 
                            ? "fill-emerald-650 hover:fill-emerald-700 opacity-90" 
                            : "fill-emerald-400 hover:fill-emerald-300"
                        }`}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* X Axis Labels */}
              <div className="flex justify-between pl-[45px] pr-[15px] mt-2 border-t border-[#1d3e35] pt-2">
                {monthsList.map((m, idx) => {
                  const isMonsoon = ["JUN", "JUL", "AUG", "SEP"].includes(m);
                  return (
                    <span 
                      key={idx} 
                      className={`text-[9px] font-mono text-center font-bold w-[20px] ${
                        isMonsoon ? "text-emerald-300" : "text-emerald-400/60"
                      }`}
                      title={isMonsoon ? t("monsoon") : ""}
                    >
                      {m}
                    </span>
                  );
                })}
              </div>

              {/* Dynamic Floating Tooltip */}
              {hoveredMonth && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 bg-emerald-950 text-emerald-250 px-3 py-1.5 rounded-lg text-xs font-mono shadow-md z-10 flex gap-2 items-center border border-emerald-600">
                  <span className="font-bold text-emerald-400">{hoveredMonth.month}:</span>
                  <span>{hoveredMonth.value} kWh</span>
                  {["JUN", "JUL", "AUG", "SEP"].includes(hoveredMonth.month) && (
                    <span className="text-[9px] text-emerald-300 font-semibold">({t("monsoon")})</span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 5. Cumulative Savings Until Payback */}
        <div id="savings_five_year_card" className="bg-emerald-800 border border-emerald-600 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-emerald-250 text-base mb-1.5">
              {t("cumulative_savings")}
            </h3>
            <p className="font-sans text-xs text-emerald-350/70 mb-4">
              {t("linear_savings_sub")}
            </p>

            {result.hitMaxYearsWithoutPayback ? (
              <div id="payback_warranty_warning_card" className="bg-amber-950/20 border border-amber-900/30 rounded-xl p-4.5 flex gap-3.5">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-display font-bold text-xs text-amber-450 uppercase tracking-wider mb-1">
                    {t("prolonged_payback_warning")}
                  </h4>
                  <p className="font-sans text-xs text-amber-200 leading-relaxed">
                    {t("prolonged_payback_desc", { capacity: result.capacityKW })}
                  </p>
                  <p className="font-sans text-xs text-amber-400 mt-2 leading-relaxed">
                    {t("prolonged_payback_tip")}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {(() => {
                  const timeline = result.timeline || [];
                  const needsTruncation = timeline.length > 10;
                  const visibleTimeline = (needsTruncation && !showFullTimeline) 
                    ? timeline.slice(0, 5) 
                    : timeline;

                  return (
                    <>
                      {visibleTimeline.map((item, idx) => {
                        const yearNum = item.year;
                        const cumulativeSaving = item.cumulativeSavings;
                        const paybackAchieved = cumulativeSaving >= result.netCostINR;
                        
                        const previousYearSaving = yearNum > 1 ? timeline[yearNum - 2]?.cumulativeSavings : 0;
                        const isPaybackYear = previousYearSaving < result.netCostINR && cumulativeSaving >= result.netCostINR;

                        return (
                          <div 
                            id={`savings_year_${yearNum}`}
                            key={idx} 
                            className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                              isPaybackYear 
                                ? "border-emerald-450 bg-emerald-950/50 ring-2 ring-emerald-900/60" 
                                : paybackAchieved 
                                ? "border-emerald-600/40 bg-emerald-950/20" 
                                : "border-emerald-605 bg-emerald-800/30"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`h-6.5 w-6.5 rounded-full flex items-center justify-center text-[10px] font-bold font-mono ${
                                paybackAchieved 
                                  ? "bg-emerald-950 text-emerald-200 border border-emerald-900" 
                                  : "bg-emerald-800 text-emerald-400 border border-emerald-600/50"
                              }`}>
                                Y{yearNum}
                              </div>
                              <div>
                                <span className="text-xs font-bold text-emerald-250 block leading-none font-display">
                                  {t("year_savings_title", { year: yearNum })}
                                </span>
                                {isPaybackYear && (
                                  <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-400 uppercase mt-1">
                                    <CheckCircle className="h-3 w-3" /> {t("payback_target_achieved")}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="text-right">
                              <div className="font-mono font-bold text-xs text-emerald-200">
                                {formatINR(cumulativeSaving)}
                              </div>
                              <span className="text-[10px] text-emerald-300/60 block mt-0.5">
                                {paybackAchieved ? t("pure_profit") : t("remaining_to_recoup", { remaining: formatINR(result.netCostINR - cumulativeSaving) })}
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {needsTruncation && !showFullTimeline && (
                        <div className="pt-2 text-center">
                          <button
                            id="btn_expand_savings_timeline"
                            type="button"
                            onClick={() => setShowFullTimeline(true)}
                            className="px-4 py-2 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-200 font-display font-bold text-xs rounded-xl cursor-pointer transition-all border border-emerald-800/80"
                          >
                            {t("view_full_timeline", { total: timeline.length, remaining: timeline.length - 5 })}
                          </button>
                        </div>
                      )}

                      {needsTruncation && showFullTimeline && (
                        <div className="pt-2 text-center">
                          <button
                            id="btn_collapse_savings_timeline"
                            type="button"
                            onClick={() => setShowFullTimeline(false)}
                            className="px-4 py-2 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-200 font-display font-bold text-xs rounded-xl cursor-pointer transition-all border border-emerald-800/80"
                          >
                            {t("collapse_timeline")}
                          </button>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 5. POLICY BREAKDOWN & PDF REPORT EXPORT ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* PM Surya Ghar Policy Info */}
        <div id="subsidy_policy_details_card" className="lg:col-span-6 bg-emerald-800/30 border border-emerald-600/65 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h4 className="font-display font-bold text-emerald-250 uppercase tracking-wider mb-3">
              {t("subsidized_capacity_breakdown")}
            </h4>
            <ul className="space-y-2 text-xs text-emerald-300/80 list-disc list-inside leading-relaxed">
              <li>{t("capacity_supports", { capacity: result.capacityKW })}</li>
              <li>{t("subsidy_cap_3kw")}</li>
              {result.capacityKW > 3 ? (
                <li className="text-amber-400 font-semibold">
                  {t("remaining_self_funded", { remaining: (result.capacityKW - 3).toFixed(2) })}
                </li>
              ) : (
                <li className="text-emerald-300 font-semibold">{t("fully_eligible")}</li>
              )}
              <li>{t("discom_netmeter_days", { discom: selectedDiscom, days: currentStateObj?.discoms.find(d => d.name === selectedDiscom)?.approvalDays || "10-25" })}</li>
            </ul>
          </div>
        </div>

        {/* PDF Generation CTA & Official Disclaimer */}
        <div id="pdf_generation_action_box" className="lg:col-span-6 flex flex-col justify-between gap-4 bg-emerald-900/30 border border-emerald-600/60 rounded-2xl p-6">
          <div>
            <h4 className="font-display font-bold text-emerald-250 uppercase tracking-wider mb-2">
              Export Dossier
            </h4>
            <p className="font-sans text-xs text-emerald-300/70 mb-4">
              Download the complete client-side PDF report with engineering sizing, financial breakdowns, DISCOM scores, and ALMM compliance verification.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <button
              id="generate_pdf_cta_button"
              type="button"
              disabled={isGeneratingPDF}
              onClick={onGeneratePDF}
              className="w-full py-4 px-6 bg-emerald-400 hover:bg-emerald-300 active:bg-emerald-500 text-emerald-950 font-display font-extrabold text-base rounded-2xl shadow-lg border border-transparent hover:scale-[1.01] transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {isGeneratingPDF ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>{t("building_pdf")}</span>
                </>
              ) : (
                <>
                  <FileDown className="h-5 w-5" />
                  <span>{t("generate_pdf_report")}</span>
                </>
              )}
            </button>

            <div id="closing_disclaimer_box" className="border border-dashed border-emerald-600/50 bg-emerald-950/40 p-3 rounded-xl text-center">
              <p className="font-sans text-[10.5px] text-emerald-350/80 leading-relaxed">
                🛡️ <strong className="text-emerald-200 font-display">{t("official_disclaimer_title")}</strong> {t("official_disclaimer_body", { subsidy: formatINR(result.subsidyINR) })} <a href="https://pmsuryaghar.gov.in" target="_blank" rel="noreferrer" className="text-emerald-300 underline font-semibold">pmsuryaghar.gov.in</a>.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
