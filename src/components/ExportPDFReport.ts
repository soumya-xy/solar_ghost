import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { SolarPotentialResult } from "../lib/calculateSolarPotential";

interface ExportPDFProps {
  result: SolarPotentialResult;
  rawAreaSqFt: number;
  shadowLevel: string;
  dustLevel: string;
  selectedState: string;
  selectedDiscom: string;
  centroidLat: number;
  centroidLon: number;
  address: string;
  solarSource: string;
  inputMethod?: "traced" | "manual";
}

export function generatePreFeasibilityPDF({
  result,
  rawAreaSqFt,
  shadowLevel,
  dustLevel,
  selectedState,
  selectedDiscom,
  centroidLat,
  centroidLon,
  address,
  solarSource,
  inputMethod = "traced"
}: ExportPDFProps) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  // Helper formatting values
  const formatCurrency = (val: number) => {
    return `INR ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(val)}`;
  };

  const shadowPercentMap: Record<string, string> = { low: "0%", medium: "20%", high: "40%" };
  const dustPercentMap: Record<string, string> = { low: "5%", medium: "8%", high: "12%" };

  // Page dimensions (A4: 210 x 297mm)
  const pageWidth = 210;
  const margin = 15;
  let currentY = 15;

  // 1. HEADER HERO BAND (Gold/Slate)
  doc.setFillColor(15, 23, 42); // slate-900 background
  doc.rect(margin, currentY, pageWidth - margin * 2, 25, "F");
  
  doc.setFillColor(245, 158, 11); // Amber gold stripe accent
  doc.rect(margin, currentY + 23, pageWidth - margin * 2, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("PM SURYA GHAR — ROOFTOP SOLAR PRE-FEASIBILITY", margin + 6, currentY + 10);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(253, 230, 138); // amber-200 text color
  doc.text(`SOLARGHOST PROTO REPORT • GENERATED UNDER PM SURYA GHAR: MUFT BIJLI YOJANA BENCHMARKS`, margin + 6, currentY + 17);
  
  currentY += 32;

  // 2. SITE DETAILS TABLE
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text("1. SITE CHARACTERISTICS & GEOLOCATION", margin, currentY);
  
  // Underline
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.5);
  doc.line(margin, currentY + 2, pageWidth - margin, currentY + 2);
  currentY += 6;

  const siteDetailsData = [
    ["Target Address:", address || "Roof Site Centroid (no postal address provided)"],
    ["GPS Coordinates:", `Latitude: ${centroidLat.toFixed(5)}° N, Longitude: ${centroidLon.toFixed(5)}° E`],
    ["Grid Distribution (DISCOM):", `${selectedDiscom} (${selectedState} State)`],
    ["Gross Rooftop Area:", `${Math.round(rawAreaSqFt).toLocaleString()} Sq Ft`],
    ["Roof Area Source:", inputMethod === "manual" ? "Manually entered by user" : "Traced from satellite imagery"],
    ["Shading Area Derating Loss:", `${shadowLevel.toUpperCase()} shading (${shadowPercentMap[shadowLevel] || "0%"} Usable Area Receded)`],
    ["Net Available Sizing Area:", `${Math.round(result.usableAreaSqFt).toLocaleString()} Sq Ft (Available for panels)`]
  ];

  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    theme: "striped",
    head: [],
    body: siteDetailsData,
    styles: { fontSize: 8.5, cellPadding: 2, font: "helvetica" },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 55, textColor: [100, 116, 139] },
      1: { textColor: [15, 23, 42] }
    },
    didDrawPage: (data) => {
      currentY = data.cursor?.y || currentY;
    }
  });

  currentY += 10;

  // 3. TECHNICAL METRICS & METEOROLOGY
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text("2. ENGINEERING DESIGN & RETRIEVED SOLAR YIELD", margin, currentY);
  doc.line(margin, currentY + 2, pageWidth - margin, currentY + 2);
  currentY += 6;

  const technicalDetailsData = [
    ["Optimized Sizing Size:", `${result.capacityKW} kW`, "Dust & Soiling Factor:", `${dustLevel.toUpperCase()} (${dustPercentMap[dustLevel]} yield loss)`],
    ["Meteorological Data Base:", solarSource, "System Standard Loss:", "25% (Inverter, Wiring, Temp)"],
    ["Annual Energy Potential:", `${result.netAnnualGenerationKWh.toLocaleString()} kWh (Units)`, "Electricity Grid Offset:", `${result.offsetPercentage}% of annual load`]
  ];

  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    theme: "plain",
    head: [],
    body: technicalDetailsData,
    styles: { fontSize: 8.5, cellPadding: 2.2, font: "helvetica" },
    columnStyles: {
      0: { fontStyle: "bold", textColor: [100, 116, 139] },
      1: { fontStyle: "bold", textColor: [15, 23, 42] },
      2: { fontStyle: "bold", textColor: [100, 116, 139] },
      3: { textColor: [15, 23, 42] }
    },
    didDrawPage: (data) => {
      currentY = data.cursor?.y || currentY;
    }
  });

  currentY += 6;

  // Monthly yield sub-table to show seasonal variation (monsoon dip)
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text("Retrieved Climatological Monthly Energy Yield Profile (kWh):", margin, currentY);
  currentY += 4;

  const mData = result.monthlyGenerationKWh;
  const mHeaders = [["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]];
  const mRow = [[
    mData.JAN?.toString() || "0", mData.FEB?.toString() || "0", mData.MAR?.toString() || "0",
    mData.APR?.toString() || "0", mData.MAY?.toString() || "0", mData.JUN?.toString() || "0",
    mData.JUL?.toString() || "0", mData.AUG?.toString() || "0", mData.SEP?.toString() || "0",
    mData.OCT?.toString() || "0", mData.NOV?.toString() || "0", mData.DEC?.toString() || "0"
  ]];

  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    theme: "grid",
    head: mHeaders,
    body: mRow,
    styles: { fontSize: 8, cellPadding: 1.5, halign: "center", font: "helvetica" },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold" },
    didDrawPage: (data) => {
      currentY = data.cursor?.y || currentY;
    }
  });

  currentY += 10;

  // 4. FINANCIAL METRICS
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text("3. INVESTMENT CAPEX & SUBSIDY RECOUPMENT", margin, currentY);
  doc.line(margin, currentY + 2, pageWidth - margin, currentY + 2);
  currentY += 6;

  const financialDetailsData = [
    ["Benchmark Installation Cost:", formatCurrency(result.grossCostINR), "Recoupment Payback period:", `${result.paybackYears} Years`],
    ["Eligible Central Govt Subsidy:", formatCurrency(result.subsidyINR), "Calculated Grid Unit Rate:", `${result.unitRateINR} ₹/kWh`],
    ["Net Out-of-Pocket Outlay:", formatCurrency(result.netCostINR), "Recurrent Annual Savings:", formatCurrency(result.annualSavingsINR)]
  ];

  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    theme: "plain",
    head: [],
    body: financialDetailsData,
    styles: { fontSize: 8.5, cellPadding: 2, font: "helvetica" },
    columnStyles: {
      0: { fontStyle: "bold", textColor: [100, 116, 139] },
      1: { fontStyle: "bold", textColor: [15, 23, 42] },
      2: { fontStyle: "bold", textColor: [100, 116, 139] },
      3: { fontStyle: "bold", textColor: [234, 88, 12] } // accent payback
    },
    didDrawPage: (data) => {
      currentY = data.cursor?.y || currentY;
    }
  });

  currentY += 4;

  // 5-Year Cumulative Savings Subtable
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text("5-Year Cumulative Cashrecoupment Projections:", margin, currentY);
  currentY += 4;

  const savingsRow = result.fiveYearSavings.map((s, idx) => {
    const isRecouped = s >= result.netCostINR;
    return [
      `Year ${idx + 1}`,
      formatCurrency(s),
      isRecouped ? "RECUPERATED (PURE REVENUE)" : `${formatCurrency(result.netCostINR - s)} remaining`
    ];
  });

  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    theme: "striped",
    head: [["Year Intervals", "Cumulative Financial Savings (INR)", "Cost Recoupment Status"]],
    body: savingsRow,
    styles: { fontSize: 8, cellPadding: 1.8, font: "helvetica" },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: "bold" },
    columnStyles: {
      0: { fontStyle: "bold" },
      1: { fontStyle: "bold", textColor: [22, 163, 74] },
      2: { fontStyle: "italic" }
    },
    didDrawPage: (data) => {
      currentY = data.cursor?.y || currentY;
    }
  });

  currentY += 12;

  // 5. STAMP BOX WITH SCHEME POLICY WARNINGS
  const stampWidth = pageWidth - margin * 2;
  const stampHeight = 22;
  
  doc.setDrawColor(245, 158, 11); // Amber
  doc.setLineWidth(0.8);
  // Dashed lines
  doc.setLineDashPattern([2, 2], 0);
  doc.setFillColor(254, 243, 199); // amber-100 bg fill
  doc.rect(margin, currentY, stampWidth, stampHeight, "FD");

  // Reset line dash
  doc.setLineDashPattern([], 0);

  doc.setTextColor(217, 119, 6); // amber-600 dark amber text
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("OFFICIAL ESTIMATED SUBSIDY APPLICABILITY STAMP", margin + stampWidth / 2, currentY + 6, { align: "center" });
  
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(`Eligible Central Assistance Subsidy: ${formatCurrency(result.subsidyINR)}`, margin + stampWidth / 2, currentY + 11, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("Verify grid integration load capacities and formal structural clearances at pmsuryaghar.gov.in before signing.", margin + stampWidth / 2, currentY + 16, { align: "center" });

  // Save the PDF file
  doc.save(`SolarGhost_Report_${Math.round(result.capacityKW)}kW.pdf`);
}
