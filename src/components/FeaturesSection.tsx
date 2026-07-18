import React from "react";
import {
  Map,
  Calculator,
  Shield,
  CloudSun,
  FileCheck,
  MessageSquareWarning,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function FeaturesSection() {
  const { t } = useLanguage();

  const features = [
    {
      icon: Map,
      title: t("feature_map_title"),
      desc: t("feature_map_desc"),
      accent: "bg-emerald-950/60 text-emerald-400 border-emerald-800/50",
    },
    {
      icon: Calculator,
      title: t("feature_subsidy_title"),
      desc: t("feature_subsidy_desc"),
      accent: "bg-emerald-950/60 text-emerald-400 border-emerald-800/50",
    },
    {
      icon: Shield,
      title: t("feature_trust_title"),
      desc: t("feature_trust_desc"),
      accent: "bg-emerald-950/60 text-emerald-400 border-emerald-800/50",
    },
    {
      icon: CloudSun,
      title: t("feature_climate_title"),
      desc: t("feature_climate_desc"),
      accent: "bg-emerald-950/60 text-emerald-400 border-emerald-800/50",
    },
    {
      icon: FileCheck,
      title: t("feature_almm_title"),
      desc: t("feature_almm_desc"),
      accent: "bg-emerald-950/60 text-emerald-400 border-emerald-800/50",
    },
    {
      icon: MessageSquareWarning,
      title: t("feature_grievance_title"),
      desc: t("feature_grievance_desc"),
      accent: "bg-emerald-950/60 text-emerald-405 border-emerald-800/50",
    },
  ];

  const steps = [
    { num: "01", title: t("step1_label"), desc: t("step1_short_desc"), icon: Map },
    { num: "02", title: t("step2_label"), desc: t("step2_short_desc"), icon: TrendingUp },
    { num: "03", title: t("step3_label"), desc: t("step3_short_desc"), icon: FileCheck },
  ];

  return (
    <>
      <section id="features" className="py-20 lg:py-24 bg-[#091413] border-t border-emerald-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3 block font-mono">
              {t("features_eyebrow")}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
              {t("features_title")}
            </h2>
            <p className="text-emerald-300/80 leading-relaxed">{t("features_subtitle")}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, title, desc, accent }) => (
              <div
                key={title}
                className="group p-6 rounded-2xl border border-emerald-800/40 bg-emerald-900/20 hover:bg-emerald-900/30 hover:border-emerald-600/80 hover:shadow-md transition-all duration-200"
              >
                <div className={`inline-flex p-3 rounded-xl border mb-4 ${accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display font-bold text-white mb-2">{title}</h3>
                <p className="text-sm text-emerald-300/70 leading-relaxed font-sans">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 bg-[#0c241e]/40 border-y border-emerald-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
              {t("how_it_works_title")}
            </h2>
            <p className="text-emerald-300/80">{t("how_it_works_subtitle")}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[16.67%] right-[16.67%] h-px bg-emerald-800/40" />
            {steps.map(({ num, title, desc, icon: Icon }) => (
              <div key={num} className="relative text-center">
                <div className="mx-auto w-24 h-24 rounded-2xl bg-emerald-950 border border-emerald-800/65 shadow-sm flex flex-col items-center justify-center mb-5 relative z-10">
                  <Icon className="h-7 w-7 text-emerald-400 mb-1" />
                  <span className="font-mono text-[10px] font-bold text-emerald-550">{num}</span>
                </div>
                <h3 className="font-display font-bold text-lg text-emerald-200 mb-2">{title}</h3>
                <p className="text-sm text-emerald-300/70 leading-relaxed max-w-xs mx-auto font-sans">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
