import React from "react";
import {
  ArrowDown,
  MapPin,
  IndianRupee,
  ShieldCheck,
  Satellite,
  FileText,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function HeroSection() {
  const { t } = useLanguage();

  const scrollToCalculator = () => {
    document.querySelector("#calculator")?.scrollIntoView({ behavior: "smooth" });
  };

  const stats = [
    { value: "1 Cr+", label: t("hero_stat_households"), icon: MapPin },
    { value: "₹78K", label: t("hero_stat_subsidy"), icon: IndianRupee },
    { value: "11+", label: t("hero_stat_states"), icon: ShieldCheck },
  ];

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#060e0d] text-emerald-200 border-b border-emerald-700/40"
    >
      {/* 1. Deep Rich Radial & Conic Ambient Glow Auras */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-gradient-to-r from-emerald-500/25 via-teal-400/20 to-emerald-400/25 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-[550px] h-[550px] bg-gradient-to-bl from-emerald-400/15 via-emerald-600/10 to-transparent rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-gradient-to-tr from-teal-500/15 via-emerald-800/10 to-transparent rounded-full blur-[120px] pointer-events-none" />

      {/* 2. Geometric Mesh Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(52,211,153,.2) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,.2) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* 3. Subtle Horizontal Radiant Beam Divider */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20 lg:pt-28 lg:pb-24">
        <div className="max-w-3xl">
          
          {/* Glowing Badge */}
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-emerald-950/90 via-emerald-900/90 to-emerald-950/90 border border-emerald-400/50 text-emerald-300 mb-6 backdrop-blur-md font-mono shadow-[0_0_20px_rgba(52,211,153,0.18)]">
            <Satellite className="h-4 w-4 text-emerald-400 animate-pulse" />
            <span>{t("hero_badge")}</span>
          </span>

          {/* Dual-Tone Gradient Title */}
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.1] tracking-tight text-white mb-6">
            <span className="block">{t("hero_title")}</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-emerald-200/85 leading-relaxed mb-8 max-w-2xl font-sans">
            {t("hero_subtitle")}
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 mb-14">
            <button
              type="button"
              onClick={scrollToCalculator}
              className="px-7 py-3.5 rounded-2xl font-display font-extrabold text-sm text-emerald-950 bg-gradient-to-r from-emerald-400 via-teal-350 to-emerald-400 hover:from-emerald-350 hover:to-teal-300 shadow-[0_0_30px_rgba(52,211,153,0.35)] transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer border border-emerald-300/60"
            >
              <span>{t("hero_cta_primary")}</span>
              <ArrowDown className="h-4.5 w-4.5 stroke-[2.5]" />
            </button>
            
            <a
              href="https://pmsuryaghar.gov.in"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3.5 rounded-2xl font-display font-bold text-sm text-emerald-200 hover:text-white bg-gradient-to-r from-emerald-950/80 to-emerald-900/80 border border-emerald-500/40 hover:border-emerald-400/80 backdrop-blur-md shadow-md transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2.5"
            >
              <FileText className="h-4.5 w-4.5 text-emerald-400" />
              <span>{t("hero_cta_secondary")}</span>
            </a>
          </div>
        </div>

        {/* Illuminated Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4.5 max-w-3xl">
          {stats.map(({ value, label, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-b from-emerald-900/50 via-emerald-950/60 to-emerald-950/80 border border-emerald-500/40 hover:border-emerald-400/80 shadow-[0_4px_25px_rgba(16,185,129,0.12)] backdrop-blur-md transition-all hover:scale-[1.02]"
            >
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-400/20 to-emerald-950/90 flex items-center justify-center shrink-0 border border-emerald-400/50 shadow-inner">
                <Icon className="h-5.5 w-5.5 text-emerald-400" />
              </div>
              <div>
                <div className="font-display font-extrabold text-2xl text-white tracking-tight leading-none">
                  {value}
                </div>
                <div className="text-xs text-emerald-300/75 mt-1 font-sans font-medium">{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust strip with Glowing Accents */}
        <div className="mt-12 pt-8 border-t border-emerald-800/60 flex flex-wrap gap-x-8 gap-y-3 text-xs text-emerald-300/70 font-mono">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            {t("hero_trust_almm")}
          </span>
          <span className="flex items-center gap-2">
            <Satellite className="h-4 w-4 text-emerald-400" />
            {t("hero_trust_nasa")}
          </span>
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-400" />
            {t("hero_trust_discom")}
          </span>
        </div>
      </div>
    </section>
  );
}
