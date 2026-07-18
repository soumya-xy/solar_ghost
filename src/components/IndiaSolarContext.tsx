import React, { useEffect, useState } from "react";
import { 
  TrendingUp, 
  Sparkles, 
  Loader2, 
  Globe2, 
  PieChart, 
  MapPin
} from "lucide-react";
import { 
  fetchLiveSolarContext, 
  DEFAULT_SOLAR_CONTEXT_DATA,
  SolarContextData
} from "../lib/indiaSolarContextData";
import { useLanguage } from "../context/LanguageContext";

export default function IndiaSolarContext() {
  const { t } = useLanguage();
  const [data, setData] = useState<SolarContextData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      try {
        const result = await fetchLiveSolarContext();
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (isMounted) {
          setData(DEFAULT_SOLAR_CONTEXT_DATA);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div id="india_context_loading_state" className="mt-10 bg-emerald-800 border border-emerald-600 rounded-2xl p-8 text-center text-emerald-200 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
        <p className="font-sans text-xs text-emerald-300 font-medium">
          {t("retrieving_national_context")}
        </p>
        <p className="font-mono text-[10px] text-emerald-350/60">
          {t("downloading_owid_stats")}
        </p>
      </div>
    );
  }

  if (!data) return null;

  // Compute maximum values for bar chart scaling
  const maxCapacity = Math.max(...data.nationalCapacityGrowth.map(d => d.capacityGW), 1);
  const maxRooftop = Math.max(...data.stateRooftopSolar.map(d => d.capacityMW), 1);
  const latestCleanShare = data.cleanEnergyShareTrend[data.cleanEnergyShareTrend.length - 1] || { solarShare: 12.5, renewableShare: 24.5 };

  return (
    <div id="india_solar_macro_context_panel" className="mt-10 bg-emerald-800 border border-emerald-600 rounded-2xl p-6 sm:p-8 shadow-sm">
      
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-emerald-600 pb-6 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-200 border border-emerald-600 mb-2.5 uppercase tracking-wider font-display">
            <Globe2 className="h-3.5 w-3.5" /> {t("macro_climatology_targets")}
          </span>
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-emerald-200 tracking-tight leading-none flex items-center gap-2">
            {t("india_solar_landscape")}
          </h2>
          <p className="font-sans text-xs text-emerald-350/70 mt-1 max-w-2xl leading-relaxed">
            {t("india_landscape_desc")}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span id="badge_owid_live" className="px-3 py-1.5 bg-emerald-950/60 text-emerald-300 border border-emerald-600 rounded-xl text-[10px] font-mono font-bold">
            {t("connected_live_owid")}
          </span>
          <span className="px-3 py-1.5 bg-emerald-950 text-emerald-350/80 border border-emerald-600 rounded-xl text-[10px] font-mono">
            {t("ref_date", { date: data.asOfDate })}
          </span>
        </div>
      </div>

      {/* 3-COLUMN MACRO DASHBOARD GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* CHART 1: National Capacity Growth (GW) */}
        <div id="macro_chart_national_trajectory" className="lg:col-span-4 bg-emerald-950/40 border border-emerald-600/60 rounded-2xl p-5 shadow-inner">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-sm text-emerald-200 tracking-tight flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-emerald-400" /> {t("national_growth")}
              </h3>
              <span className="text-[10px] font-mono text-emerald-350/60 uppercase">{t("in_gw")}</span>
            </div>
          </div>
          <p className="font-sans text-[11px] text-emerald-350/70 mb-5 leading-normal">
            {t("decade_trajectory_desc")}
          </p>

          <div className="space-y-3">
            {data.nationalCapacityGrowth.slice(-6).map((item, idx) => {
              const pct = (item.capacityGW / maxCapacity) * 100;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono font-medium">
                    <span className="text-emerald-300">{item.year}</span>
                    <span className="text-emerald-200 font-bold">{item.capacityGW} GW</span>
                  </div>
                  <div className="h-2.5 w-full bg-emerald-900 rounded-full overflow-hidden border border-emerald-600">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-3 border-t border-emerald-600/40 text-[10px] font-mono text-emerald-350/50 flex justify-between">
            <span>{t("source_owid")}</span>
            <span>{t("last_updated_q1")}</span>
          </div>
        </div>

        {/* CHART 2: State-wise Rooftop Leaderboard (MW) */}
        <div id="macro_chart_state_leaderboard" className="lg:col-span-4 bg-emerald-950/40 border border-emerald-600/60 rounded-2xl p-5 shadow-inner">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-sm text-emerald-200 tracking-tight flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-emerald-400" /> {t("state_wise_rooftop")}
              </h3>
              <span className="text-[10px] font-mono text-emerald-350/60 uppercase">{t("in_mw")}</span>
            </div>
          </div>
          <p className="font-sans text-[11px] text-emerald-350/70 mb-5 leading-normal">
            {t("leading_states_desc")}
          </p>

          <div className="space-y-3">
            {data.stateRooftopSolar.map((item, idx) => {
              const pct = (item.capacityMW / maxRooftop) * 100;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-sans">
                    <span className="font-semibold text-emerald-200">{item.state}</span>
                    <span className="font-mono text-emerald-300 font-bold">{item.capacityMW.toLocaleString()} MW</span>
                  </div>
                  <div className="h-2.5 w-full bg-emerald-900 rounded-full overflow-hidden border border-emerald-600">
                    <div 
                      className="h-full bg-emerald-400 rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-3 border-t border-emerald-600/40 text-[10px] font-mono text-emerald-350/50 flex justify-between">
            <span>{t("source_mnre")}</span>
            <span>{t("as_of_dec")}</span>
          </div>
        </div>

        {/* CHART 3: Clean Energy Share Breakdown */}
        <div id="macro_chart_clean_share" className="lg:col-span-4 bg-emerald-950/40 border border-emerald-600/60 rounded-2xl p-5 shadow-inner flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display font-bold text-sm text-emerald-200 tracking-tight flex items-center gap-1.5">
                  <PieChart className="h-4 w-4 text-emerald-400" /> {t("clean_share_grid")}
                </h3>
                <span className="text-[10px] font-mono text-emerald-350/60 uppercase">{t("pct_power_gen")}</span>
              </div>
            </div>
            <p className="font-sans text-[11px] text-emerald-350/70 mb-5 leading-normal">
              {t("solar_renewable_contrib_desc")}
            </p>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-emerald-900/60 border border-emerald-600/50 p-4 rounded-xl text-center">
                <span className="font-display font-extrabold text-2xl text-emerald-200 block leading-none">
                  {latestCleanShare.solarShare}%
                </span>
                <span className="text-[10px] font-mono text-emerald-300/70 uppercase block mt-1.5 font-semibold">
                  {t("solar_share")}
                </span>
              </div>

              <div className="bg-emerald-900/60 border border-emerald-600/50 p-4 rounded-xl text-center">
                <span className="font-display font-extrabold text-2xl text-emerald-200 block leading-none">
                  {latestCleanShare.renewableShare}%
                </span>
                <span className="text-[10px] font-mono text-emerald-300/70 uppercase block mt-1.5 font-semibold">
                  {t("total_renewable")}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-emerald-900/40 border border-emerald-600/50 p-4 rounded-xl">
            <h4 className="font-display font-bold text-xs text-emerald-200 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" /> {t("national_targets_title")}
            </h4>
            <p className="font-sans text-[11px] text-emerald-350/80 leading-relaxed">
              {t("national_targets_body")}
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
