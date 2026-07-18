import React from "react";
import { ShieldAlert, Zap, Landmark, HelpCircle, SunDim, Eye } from "lucide-react";
import discomData from "../lib/discomStaticData.json";
import { useLanguage } from "../context/LanguageContext";

export interface EnvironmentalState {
  shadowLevel: "low" | "medium" | "high";
  dustLevel: "low" | "medium" | "high";
  monthlyBill: number;
  customUnitRate: string;
  selectedState: string;
  selectedDiscom: string;
}

interface ShadowDustSlidersProps {
  state: EnvironmentalState;
  onChange: (updates: Partial<EnvironmentalState>) => void;
}

export default function ShadowDustSliders({
  state,
  onChange
}: ShadowDustSlidersProps) {
  const { t } = useLanguage();

  // Find current state details and list of DISCOMs
  const currentStateObj = discomData.states.find(s => s.name === state.selectedState);
  const currentDiscomObj = currentStateObj?.discoms.find(d => d.name === state.selectedDiscom);

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextState = e.target.value;
    const nextStateObj = discomData.states.find(s => s.name === nextState);
    const nextDiscom = nextStateObj && nextStateObj.discoms.length > 0 
      ? nextStateObj.discoms[0].name 
      : "";
    
    onChange({
      selectedState: nextState,
      selectedDiscom: nextDiscom
    });
  };

  return (
    <div id="environmental_loss_panel" className="card-premium flex flex-col gap-6">
      
      {/* SECTION 1: Electricity Context */}
      <div>
        <div className="flex items-center gap-2 mb-4 border-b border-emerald-600 pb-2">
          <Zap className="h-5 w-5 text-emerald-400" />
          <h3 className="font-display font-bold text-emerald-200 text-lg">{t("utility_settings")}</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Monthly Bill */}
          <div>
            <label htmlFor="monthly_bill_input" className="block text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5 font-display">
              {t("avg_monthly_bill")}
              <span className="text-emerald-450/70 lowercase font-normal">{t("required_label")}</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-emerald-300 text-sm font-semibold">₹</span>
              <input
                id="monthly_bill_input"
                type="number"
                min="0"
                className="w-full pl-7 pr-3 py-2 border border-emerald-600 rounded-xl font-mono text-sm text-emerald-200 bg-emerald-900/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                placeholder="e.g. 2500"
                value={state.monthlyBill || ""}
                onChange={(e) => onChange({ monthlyBill: Math.max(0, parseInt(e.target.value) || 0) })}
              />
            </div>
          </div>

          {/* Custom Unit Rate */}
          <div>
            <label htmlFor="custom_unit_rate_input" className="block text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5 font-display">
              {t("custom_unit_rate")}
              <span className="text-emerald-450/70 lowercase font-normal">{t("optional_label")}</span>
            </label>
            <div className="relative">
              <input
                id="custom_unit_rate_input"
                type="number"
                step="0.1"
                min="0"
                className="w-full px-3 py-2 border border-emerald-600 rounded-xl font-mono text-sm text-emerald-200 bg-emerald-900/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                placeholder={t("auto_estimated")}
                value={state.customUnitRate}
                onChange={(e) => onChange({ customUnitRate: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: DISCOM Selection */}
      <div className="border-t border-emerald-600 pt-5">
        <div className="flex items-center gap-2 mb-4 border-b border-emerald-600 pb-2">
          <Landmark className="h-5 w-5 text-emerald-400" />
          <h3 className="font-display font-bold text-emerald-200 text-lg">{t("discom_selection")}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
          {/* State */}
          <div>
            <label htmlFor="state_selector" className="block text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-1.5 font-display">
              {t("home_state")}
            </label>
            <select
              id="state_selector"
              className="w-full px-3 py-2 border border-emerald-600 bg-emerald-800 rounded-xl font-sans text-sm text-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all cursor-pointer"
              value={state.selectedState}
              onChange={handleStateChange}
            >
              {discomData.states.map((s, idx) => (
                <option key={idx} value={s.name} className="bg-emerald-800">{s.name}</option>
              ))}
            </select>
          </div>

          {/* DISCOM */}
          <div>
            <label htmlFor="discom_selector" className="block text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-1.5 font-display">
              {t("discom_company")}
            </label>
            <select
              id="discom_selector"
              className="w-full px-3 py-2 border border-emerald-600 bg-emerald-800 rounded-xl font-sans text-sm text-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all cursor-pointer"
              value={state.selectedDiscom}
              onChange={(e) => onChange({ selectedDiscom: e.target.value })}
            >
              {currentStateObj?.discoms.map((d, idx) => (
                <option key={idx} value={d.name} className="bg-emerald-800">{d.name}</option>
              )) || <option value="" className="bg-emerald-800">{t("no_discoms_found")}</option>}
            </select>
          </div>
        </div>

        {/* Real-time DISCOM notes & warnings */}
        {currentDiscomObj && (
          <div id="discom_approval_warning_card" className="bg-amber-950/20 border border-amber-900/30 p-4 rounded-xl flex gap-3 mt-3 animate-fade-in">
            <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="flex-grow">
              <div className="flex flex-wrap gap-x-2 items-center">
                <span className="font-display font-semibold text-[10px] text-amber-400 uppercase tracking-wider">
                  {t("approval_timeline")}
                </span>
                <span className="font-mono font-bold text-sm text-amber-200">
                  {currentDiscomObj.approvalDays} {t("days")}
                </span>
              </div>
              <p className="font-sans text-xs text-amber-300/85 mt-1 leading-normal">
                {currentDiscomObj.notes}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3: Shading & Environmental Variables */}
      <div className="border-t border-emerald-600 pt-5">
        <div className="flex items-center gap-2 mb-1">
          <SunDim className="h-5 w-5 text-emerald-400" />
          <h3 className="font-display font-bold text-emerald-200 text-lg">{t("solar_shading_loss")}</h3>
        </div>
        <p className="font-sans text-xs text-emerald-450/70 mb-5 leading-normal">
          {t("shading_desc")}
        </p>

        {/* Shading Input Buttons */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1 font-display">
              {t("roof_shading_level")}
              <HelpCircle className="h-3.5 w-3.5 text-emerald-400" title={t("shading_tooltip")} />
            </span>
            <span className={`text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full border ${
              state.shadowLevel === "low" ? "bg-emerald-950 text-emerald-200 border-emerald-600/50" :
              state.shadowLevel === "medium" ? "bg-amber-950 text-amber-400 border-amber-900/50" : "bg-red-950 text-red-400 border-red-900/50"
            }`}>
              {state.shadowLevel === "low" ? t("area_loss_0") :
               state.shadowLevel === "medium" ? t("area_loss_20") : t("area_loss_40")}
            </span>
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            {[
              { level: "low", titleKey: "low_shading_title", descKey: "low_shading_desc" },
              { level: "medium", titleKey: "medium_shading_title", descKey: "medium_shading_desc" },
              { level: "high", titleKey: "high_shading_title", descKey: "high_shading_desc" }
            ].map((sh, idx) => (
              <button
                id={`shadow_btn_${sh.level}`}
                key={idx}
                type="button"
                onClick={() => onChange({ shadowLevel: sh.level as any })}
                className={`p-3 border rounded-xl text-left transition-all cursor-pointer flex flex-col justify-between h-24 ${
                  state.shadowLevel === sh.level
                    ? "border-emerald-400 bg-emerald-700/40 ring-2 ring-emerald-600/40 font-semibold text-emerald-200"
                    : "border-emerald-600 bg-emerald-900/30 text-emerald-300 hover:bg-emerald-900/60"
                }`}
              >
                <span className="font-display font-bold text-xs text-white">{t(sh.titleKey)}</span>
                <span className="font-sans text-[10px] text-emerald-300/70 leading-tight block mt-1 shrink-0">
                  {t(sh.descKey)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Dust Soiling Input Buttons */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1 font-display">
              {t("dust_soiling_rate")}
              <HelpCircle className="h-3.5 w-3.5 text-emerald-400" title={t("dust_tooltip")} />
            </span>
            <span className={`text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full border ${
              state.dustLevel === "low" ? "bg-emerald-950 text-emerald-200 border-emerald-600/50" :
              state.dustLevel === "medium" ? "bg-amber-950 text-amber-400 border-amber-900/50" : "bg-red-950 text-red-400 border-red-900/50"
            }`}>
              {state.dustLevel === "low" ? t("yield_loss_5") :
               state.dustLevel === "medium" ? t("yield_loss_8") : t("yield_loss_12")}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { level: "low", titleKey: "clean_dust_title", descKey: "clean_dust_desc" },
              { level: "medium", titleKey: "standard_dust_title", descKey: "standard_dust_desc" },
              { level: "high", titleKey: "industrial_dust_title", descKey: "industrial_dust_desc" }
            ].map((ds, idx) => (
              <button
                id={`dust_btn_${ds.level}`}
                key={idx}
                type="button"
                onClick={() => onChange({ dustLevel: ds.level as any })}
                className={`p-3 border rounded-xl text-left transition-all cursor-pointer flex flex-col justify-between h-24 ${
                  state.dustLevel === ds.level
                    ? "border-emerald-400 bg-emerald-700/40 ring-2 ring-emerald-600/40 font-semibold text-emerald-200"
                    : "border-emerald-600 bg-emerald-900/30 text-emerald-300 hover:bg-emerald-900/60"
                }`}
              >
                <span className="font-display font-bold text-xs text-white">{t(ds.titleKey)}</span>
                <span className="font-sans text-[10px] text-emerald-300/70 leading-tight block mt-1 shrink-0">
                  {t(ds.descKey)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Informative pitch bullet explaining Shadow vs Dust */}
        <div className="mt-5 p-3.5 bg-emerald-900/40 border border-emerald-600 rounded-xl flex items-start gap-2.5">
          <Eye className="h-4.5 w-4.5 text-emerald-300 shrink-0 mt-0.5" />
          <p className="font-sans text-[11px] text-emerald-200 leading-relaxed">
            <strong className="text-white font-display">{t("sizing_vs_yield_title")}</strong> {t("sizing_vs_yield_desc")}
          </p>
        </div>

      </div>

    </div>
  );
}
