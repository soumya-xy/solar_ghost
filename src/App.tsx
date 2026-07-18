import React, { useState, useEffect } from "react";
import { Zap, Sun, GraduationCap, Landmark, ShieldCheck } from "lucide-react";
import SolarMap from "./components/SolarMap";
import ShadowDustSliders, { EnvironmentalState } from "./components/ShadowDustSliders";
import DashboardMetrics from "./components/DashboardMetrics";
import IndiaSolarContext from "./components/IndiaSolarContext";
import ApprovalScoreBadge from "./components/ApprovalScoreBadge";
import AlmmVerifierField from "./components/AlmmVerifierField";
import GrievanceDraftButton from "./components/GrievanceDraftButton";
import LanguageToggle from "./components/LanguageToggle";
import { LanguageProvider, useLanguage } from "./context/LanguageContext";
import { calculateSolarPotential } from "./lib/calculateSolarPotential";
import { fetchNasaIrradiance, getFallbackIrradiance, MonthlyIrradiance } from "./lib/nasaPowerClient";
import { generatePreFeasibilityPDF } from "./components/ExportPDFReport";
import discomData from "./lib/discomStaticData.json";

import SiteHeader from "./components/SiteHeader";
import HeroSection from "./components/HeroSection";
import FeaturesSection from "./components/FeaturesSection";
import SiteFooter from "./components/SiteFooter";
import RooftopQuickTips from "./components/RooftopQuickTips";

function AppContent() {
  const { t } = useLanguage();

  // Traced workspace area and centroid states
  const [rawAreaSqFt, setRawAreaSqFt] = useState<number | null>(null);
  const [centroidLat, setCentroidLat] = useState<number>(19.0760); // Default to Mumbai
  const [centroidLon, setCentroidLon] = useState<number>(72.8777);
  const [polygonCoords, setPolygonCoords] = useState<{ lat: number; lng: number }[]>([]);
  const [inputMethod, setInputMethod] = useState<"traced" | "manual">("traced");
  const [isExpanded, setIsExpanded] = useState(false);

  // Loss configuration and utility context states
  const [envState, setEnvState] = useState<EnvironmentalState>({
    shadowLevel: "low",
    dustLevel: "medium",
    monthlyBill: 2500,
    customUnitRate: "",
    selectedState: "Maharashtra",
    selectedDiscom: "MSEDCL (Mahadiscom)"
  });

  // Climatology weather engine states
  const [irradianceData, setIrradianceData] = useState<MonthlyIrradiance | null>(null);
  const [isIrradianceLoading, setIsIrradianceLoading] = useState(false);
  const [solarSource, setSolarSource] = useState("Standard Regional Climatology Fallback");
  const [addressName, setAddressName] = useState("");

  // Export triggers
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // Look up current DISCOM metadata for Phase 2 Trust & Risk Layer
  const currentStateObj = discomData.states.find(s => s.discoms.some(d => d.name === envState.selectedDiscom));
  const currentDiscomObj = currentStateObj?.discoms.find(d => d.name === envState.selectedDiscom);

  const congestionTier = (currentDiscomObj?.congestionTier as "low" | "medium" | "high") || "medium";
  const netMeteringCapExists = currentDiscomObj?.netMeteringCapExists ?? false;
  const lastReviewedDate = currentDiscomObj?.lastReviewedDate || "2026-07";
  const approvalDays = currentDiscomObj?.approvalDays || "15-30";

  // Initialize with standard regional fallback for Mumbai on boot to avoid blank layout shifts
  useEffect(() => {
    const fallback = getFallbackIrradiance(19.0760, 72.8777);
    setIrradianceData(fallback.months);
    setSolarSource("Default Heuristics: Western India Climatology");
  }, []);

  // Fetch true NASA POWER climatology whenever a new roof centroid is traced
  useEffect(() => {
    if (!rawAreaSqFt) return;

    const loadNasaData = async () => {
      setIsIrradianceLoading(true);
      try {
        const result = await fetchNasaIrradiance(centroidLat, centroidLon);
        setIrradianceData(result.data);
        setSolarSource(result.source);
      } catch (err) {
        console.error("Failed to load NASA Solar Irradiance:", err);
      } finally {
        setIsIrradianceLoading(false);
      }
    };

    loadNasaData();
  }, [centroidLat, centroidLon, rawAreaSqFt]);

  // Reactive state-driven mathematical engine invocation
  const potentialResult = rawAreaSqFt && irradianceData
    ? calculateSolarPotential({
        rawAreaSqFt,
        lat: centroidLat,
        lon: centroidLon,
        shadowLevel: envState.shadowLevel,
        dustLevel: envState.dustLevel,
        monthlyBillINR: envState.monthlyBill,
        unitRateINR: envState.customUnitRate ? parseFloat(envState.customUnitRate) : undefined,
        irradianceData
      })
    : null;

  // Handle map drawing callbacks
  const handlePolygonDrawn = (
    areaSqFt: number,
    lat: number,
    lon: number,
    coordinates: { lat: number; lng: number }[] | null,
    method: "traced" | "manual" = "traced"
  ) => {
    setRawAreaSqFt(areaSqFt);
    setCentroidLat(lat);
    setCentroidLon(lon);
    setPolygonCoords(coordinates || []);
    setInputMethod(method);

    const hasActiveSearchInput = (document.getElementById("map_address_input") as HTMLInputElement)?.value;
    setAddressName(hasActiveSearchInput || `Rooftop GPS Site [Lat: ${lat.toFixed(5)}, Lon: ${lon.toFixed(5)}]`);
  };

  const handlePolygonCleared = () => {
    setRawAreaSqFt(null);
    setPolygonCoords([]);
    setInputMethod("traced");
  };

  // Trigger Client-side PDF Generation
  const handleGeneratePDF = () => {
    if (!potentialResult) return;
    
    setIsGeneratingPDF(true);
    
    setTimeout(() => {
      try {
        generatePreFeasibilityPDF({
          result: potentialResult,
          rawAreaSqFt: rawAreaSqFt || 0,
          shadowLevel: envState.shadowLevel,
          dustLevel: envState.dustLevel,
          selectedState: envState.selectedState,
          selectedDiscom: envState.selectedDiscom,
          centroidLat,
          centroidLon,
          address: addressName,
          solarSource,
          inputMethod
        });
      } catch (error) {
        console.error("PDF generation aborted:", error);
        alert("Could not generate PDF. Please ensure all details are fully set and try again.");
      } finally {
        setIsGeneratingPDF(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#091413] flex flex-col font-sans antialiased text-emerald-200">
      
      {/* 1. BRANDING BANNER HEADER WITH NAVIGATION */}
      <SiteHeader />

      {/* 2. EXPLANATORY HERO SECTION */}
      <HeroSection />

      {/* 3. KEY FEATURES & STEPS SECTION */}
      <FeaturesSection />

      {/* 4. MAIN WORKSPACE / CALCULATOR PORTAL */}
      <main id="calculator" className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 pt-12 lg:pt-16 scroll-mt-20">
        
        {/* Intro Hackathon Banner Header */}
        <div className="mb-10 bg-emerald-900/40 border border-emerald-800/60 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex gap-3.5 items-start">
            <div className="p-2.5 bg-emerald-950/60 text-emerald-400 rounded-xl shrink-0 mt-0.5 border border-emerald-800/30">
              <GraduationCap className="h-5.5 w-5.5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-emerald-100 text-sm tracking-tight">
                {t("banner_heading")}
              </h4>
              <p className="font-sans text-xs text-emerald-350/80 mt-0.5 leading-relaxed max-w-3xl">
                {t("banner_desc")}
              </p>
            </div>
          </div>
          
          <span className="text-[10px] font-mono font-semibold bg-emerald-950 text-emerald-300 border border-emerald-700 px-3 py-1.5 rounded-xl shrink-0">
            {t("phase_tag")}
          </span>
        </div>

        {/* TIER 1: ROOFTOP STUDIO & UTILITY PARAMETERS (7:5 SPLIT) */}
        <section id="step1_rooftop_studio_section" className="mb-14">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-emerald-400 text-emerald-950 font-display font-extrabold text-sm shadow-md">
              1
            </div>
            <div>
              <h3 className="font-display font-bold text-xl text-white tracking-tight">
                {t("calc_step1_title")}
              </h3>
              <p className="text-xs text-emerald-300/70 font-sans mt-0.5">
                {t("calc_step1_subtitle")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left: Wide Map Canvas Studio (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="h-[600px] w-full">
                <SolarMap 
                  onPolygonDrawn={handlePolygonDrawn}
                  onPolygonCleared={handlePolygonCleared}
                  initialLat={centroidLat}
                  initialLon={centroidLon}
                  isExpanded={isExpanded}
                  setIsExpanded={setIsExpanded}
                />
              </div>
              <RooftopQuickTips />
            </div>

            {/* Right: Environmental & Utility Inputs Form (5 cols) */}
            <div className="lg:col-span-5 flex flex-col">
              <ShadowDustSliders 
                state={envState}
                onChange={(updates) => setEnvState(prev => ({ ...prev, ...updates }))}
              />
            </div>
          </div>
        </section>

        {/* TIER 2: REAL-TIME SOLAR POTENTIAL & FINANCIAL INTELLIGENCE */}
        <section id="step2_analytics_section" className="mb-14 pt-8 border-t border-emerald-800/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-emerald-400 text-emerald-950 font-display font-extrabold text-sm shadow-md">
              2
            </div>
            <div>
              <h3 className="font-display font-bold text-xl text-white tracking-tight">
                {t("calc_step2_title")}
              </h3>
              <p className="text-xs text-emerald-300/70 font-sans mt-0.5">
                {t("calc_step2_subtitle")}
              </p>
            </div>
          </div>

          <DashboardMetrics 
            result={potentialResult}
            onGeneratePDF={handleGeneratePDF}
            isGeneratingPDF={isGeneratingPDF}
            rawAreaSqFt={rawAreaSqFt || 0}
            selectedDiscom={envState.selectedDiscom}
            solarSource={solarSource}
            inputMethod={inputMethod}
          />
        </section>

        {/* TIER 3: GRID COMPLIANCE & REGULATORY TRUST PORTAL */}
        <section id="step3_compliance_trust_section" className="mb-16 pt-8 border-t border-emerald-800/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-emerald-400 text-emerald-950 font-display font-extrabold text-sm shadow-md">
              3
            </div>
            <div>
              <h3 className="font-display font-bold text-xl text-white tracking-tight">
                {t("calc_step3_title")}
              </h3>
              <p className="text-xs text-emerald-300/70 font-sans mt-0.5">
                {t("calc_step3_subtitle")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* Card 1: DISCOM Approval Score */}
            <ApprovalScoreBadge
              congestionTier={congestionTier}
              netMeteringCapExists={netMeteringCapExists}
              capacityKW={potentialResult?.capacityKW || 3}
              lastReviewedDate={lastReviewedDate}
              discomName={envState.selectedDiscom}
            />

            {/* Card 2: ALMM Module Verifier */}
            <AlmmVerifierField />

            {/* Card 3: Grievance Legal Generator */}
            <GrievanceDraftButton
              selectedDiscom={envState.selectedDiscom}
              selectedState={envState.selectedState}
              approvalDays={approvalDays}
            />
          </div>
        </section>

        {/* 5. INDIA SOLAR CONTEXT STATS & CHARTS */}
        <div id="context" className="scroll-mt-24 pt-4 border-t border-emerald-800/50">
          <IndiaSolarContext />
        </div>

      </main>

      {/* 6. SITE-WIDE FOOTER */}
      <SiteFooter />

    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
