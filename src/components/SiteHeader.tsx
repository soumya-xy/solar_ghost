import React, { useState, useEffect } from "react";
import { Sun, Landmark, Menu, X } from "lucide-react";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "../context/LanguageContext";

export default function SiteHeader() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: "#features", label: t("nav_features") },
    { href: "#how-it-works", label: t("nav_how_it_works") },
    { href: "#calculator", label: t("nav_calculator") },
    { href: "#context", label: t("nav_context") },
  ];

  const scrollTo = (href: string) => {
    setMobileOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  const onHero = !scrolled;

  return (
    <header
      id="app_header_bar"
      className={`fixed top-0 left-0 right-0 z-[1010] transition-all duration-300 ${
        onHero
          ? "bg-transparent border-b border-transparent"
          : "bg-[#091413]/90 backdrop-blur-md border-b border-emerald-800/65 shadow-md"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
        <div className="flex items-center justify-between h-16 lg:h-[4.5rem]">
          <a href="#" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-500 flex items-center justify-center shadow-md text-[#091413]">
              <Sun className="h-6 w-6 font-bold text-[#091413] stroke-[2.5]" />
            </div>
            <div>
              <span className="font-display font-extrabold text-lg tracking-tight leading-none block text-emerald-200 group-hover:text-white transition-colors">
                {t("app_title")}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300/75 block">
                {t("app_subtitle")}
              </span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-1 font-mono">
            {navLinks.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => scrollTo(link.href)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  onHero
                    ? "text-emerald-300/80 hover:text-white hover:bg-emerald-900/40"
                    : "text-emerald-200 hover:text-white hover:bg-emerald-900/60"
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle variant="dark" />
            <a
              href="https://pmsuryaghar.gov.in"
              target="_blank"
              rel="noreferrer"
              className={`hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl transition-all shadow-sm bg-emerald-900/60 hover:bg-emerald-850 border border-emerald-600 text-emerald-200 hover:text-white`}
            >
              <Landmark className="h-4 w-4" />
              {t("official_portal")}
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg cursor-pointer text-emerald-300 hover:text-white hover:bg-emerald-900/40"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="lg:hidden pb-4 pt-3 space-y-1 rounded-b-xl bg-[#091413] border-t border-emerald-800/40 font-mono">
            {navLinks.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => scrollTo(link.href)}
                className="w-full text-left px-4 py-2.5 text-sm font-medium rounded-lg cursor-pointer text-emerald-300 hover:text-white hover:bg-emerald-900/40"
              >
                {link.label}
              </button>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
