import React from "react";
import { Sun, ExternalLink } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer id="app_footer_section" className="bg-[#091413] border-t border-emerald-800/40 text-emerald-300/70 py-12 px-4 sm:px-6 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-lg bg-emerald-500 flex items-center justify-center text-[#091413]">
                <Sun className="h-4 w-4 text-[#091413]" />
              </div>
              <span className="font-display font-bold text-white">{t("app_title")}</span>
            </div>
            <p className="text-sm leading-relaxed">{t("footer_text")}</p>
          </div>

          <div>
            <h4 className="font-semibold text-emerald-200 text-sm mb-3">{t("footer_resources")}</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://pmsuryaghar.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  {t("scheme_benefits")} <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmsuryaghar.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  {t("vendor_guidelines")} <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://mnre.gov.in/almm/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  MNRE ALMM List <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-emerald-200 text-sm mb-3">{t("footer_disclaimer_title")}</h4>
            <p className="text-xs leading-relaxed text-emerald-400/50">{t("footer_disclaimer_body")}</p>
          </div>
        </div>

        <div className="pt-6 border-t border-emerald-800/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
          <span>© {new Date().getFullYear()} SolarGhost · {t("phase_tag")}</span>
          <span className="text-emerald-450">{t("footer_data_note")}</span>
        </div>
      </div>
    </footer>
  );
}
