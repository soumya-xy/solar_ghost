import { calculateSubsidy } from "./calculateSubsidy";
import { MonthlyIrradiance } from "./nasaPowerClient";

export interface SolarPotentialInput {
  rawAreaSqFt: number;
  lat: number;
  lon: number;
  shadowLevel: "low" | "medium" | "high";
  dustLevel: "low" | "medium" | "high";
  monthlyBillINR: number;
  unitRateINR?: number;
  irradianceData: MonthlyIrradiance;
  benchmarkCostPerKW?: number; // default ₹60,000/kW
}

export interface SolarPotentialResult {
  usableAreaSqFt: number;
  rawCapacityKW: number;
  capacityKW: number;
  supportsMoreThanCap: boolean;
  grossCostINR: number;
  subsidyINR: number;
  netCostINR: number;
  unitRateINR: number;
  monthlyGenerationKWh: Record<string, number>;
  netAnnualGenerationKWh: number;
  annualSavingsINR: number;
  paybackYears: number;
  estimatedMonthlyConsumptionKWh: number;
  offsetPercentage: number;
  fiveYearSavings: number[];
  timeline: { year: number; cumulativeSavings: number }[];
  hitMaxYearsWithoutPayback: boolean;
}

const SHADOW_AREA_LOSS = { low: 0.0, medium: 0.20, high: 0.40 }; // % of roof area unusable
const DUST_SOILING_LOSS = { low: 0.05, medium: 0.08, high: 0.12 }; // output efficiency loss
const SYSTEM_LOSS = 0.25; // inverter, wiring, temperature coefficient losses

const DAYS_IN_MONTH: Record<string, number> = {
  JAN: 31, FEB: 28, MAR: 31, APR: 30, MAY: 31, JUN: 30,
  JUL: 31, AUG: 31, SEP: 30, OCT: 31, NOV: 30, DEC: 31
};

/**
 * Estimates the typical power unit rate (₹/kWh) in India based on average monthly bill.
 * Slabs approximation including fixed charges and taxes.
 */
export function estimateUnitRateFromBill(monthlyBillINR: number): number {
  if (monthlyBillINR <= 0) return 7.0;
  if (monthlyBillINR <= 500) return 5.0;
  if (monthlyBillINR <= 1500) return 6.0;
  if (monthlyBillINR <= 3000) return 7.0;
  if (monthlyBillINR <= 6000) return 8.0;
  return 9.2;
}

export function calculateSolarPotential({
  rawAreaSqFt,
  lat,
  lon,
  shadowLevel,
  dustLevel,
  monthlyBillINR,
  unitRateINR,
  irradianceData,
  benchmarkCostPerKW = 60000
}: SolarPotentialInput): SolarPotentialResult {
  // 1. Usable capacity (shadow affects AREA, not generation efficiency)
  const usableAreaSqFt = rawAreaSqFt * (1 - SHADOW_AREA_LOSS[shadowLevel]);
  
  // Rule of thumb: 1 kW needs ~100 sq ft of unobstructed roof
  const rawCapacityKW = usableAreaSqFt / 100;
  
  // Apply residential MVP cap of 10kW
  const capacityKW = Math.min(rawCapacityKW, 10);
  const supportsMoreThanCap = rawCapacityKW > 10;

  // 2. Dust/soiling loss (affects panel output efficiency, separate from shadow)
  const totalLossFactor = (1 - DUST_SOILING_LOSS[dustLevel]) * (1 - SYSTEM_LOSS);

  // 3. Generation Calculation (by month, factoring in local days and irradiance)
  const monthlyGenerationKWh: Record<string, number> = {};
  let netAnnualGenerationKWh = 0;

  const monthsKeys = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  
  monthsKeys.forEach(m => {
    const avgDailyIrradiance = irradianceData[m as keyof MonthlyIrradiance] || irradianceData.ANN || 4.9;
    const days = DAYS_IN_MONTH[m] || 30.4;
    // monthly generation = capacity (kW) * irradiance (kWh/m2/day) * days * efficiency factor
    const monthlyGen = capacityKW * avgDailyIrradiance * days * totalLossFactor;
    monthlyGenerationKWh[m] = Math.round(monthlyGen);
    netAnnualGenerationKWh += monthlyGen;
  });

  // Round annual sum
  netAnnualGenerationKWh = Math.round(netAnnualGenerationKWh);

  // 4. PM Surya Ghar Subsidy & Financial Engine
  const grossCostINR = capacityKW * benchmarkCostPerKW;
  const subsidyINR = calculateSubsidy(capacityKW);
  const netCostINR = Math.max(0, grossCostINR - subsidyINR);

  // Determine electricity rate
  const resolvedUnitRate = unitRateINR && unitRateINR > 0 ? unitRateINR : estimateUnitRateFromBill(monthlyBillINR);
  
  // Monthly and annual consumption estimate based on bill
  const estimatedMonthlyConsumptionKWh = monthlyBillINR / resolvedUnitRate;
  const estimatedAnnualConsumptionKWh = estimatedMonthlyConsumptionKWh * 12;

  // Percentage of power offset by solar
  const offsetPercentage = estimatedAnnualConsumptionKWh > 0 
    ? Math.min(100, Math.round((netAnnualGenerationKWh / estimatedAnnualConsumptionKWh) * 100))
    : 0;

  // Annual Financial Savings
  const annualSavingsINR = Math.round(netAnnualGenerationKWh * resolvedUnitRate);
  
  // Payback period
  const paybackYears = annualSavingsINR > 0 ? netCostINR / annualSavingsINR : 0;

  // Dynamic payback period trajectory builder
  const timeline: { year: number; cumulativeSavings: number }[] = [];
  let cumulative = 0;
  let year = 0;
  const MAX_YEARS = 25; // panel warranty ceiling — safety cap so near-zero generation doesn't loop forever
  
  if (annualSavingsINR > 0 && netCostINR > 0) {
    while (cumulative < netCostINR && year < MAX_YEARS) {
      year += 1;
      cumulative += annualSavingsINR;
      timeline.push({ year, cumulativeSavings: Math.round(cumulative) });
    }

    // Add ONE extra year past payback so the UI can show the "pure profit begins" moment clearly
    if (year < MAX_YEARS) {
      year += 1;
      cumulative += annualSavingsINR;
      timeline.push({ year, cumulativeSavings: Math.round(cumulative) });
    }
  }

  const hitMaxYearsWithoutPayback = annualSavingsINR <= 0 || cumulative < netCostINR;

  // Keep fiveYearSavings for backwards compatibility
  const fiveYearSavings: number[] = [];
  let tempCumulative = 0;
  for (let y = 1; y <= 5; y++) {
    tempCumulative += annualSavingsINR;
    fiveYearSavings.push(tempCumulative);
  }

  return {
    usableAreaSqFt: Math.round(usableAreaSqFt * 100) / 100,
    rawCapacityKW: Math.round(rawCapacityKW * 100) / 100,
    capacityKW: Math.round(capacityKW * 100) / 100,
    supportsMoreThanCap,
    grossCostINR: Math.round(grossCostINR),
    subsidyINR: Math.round(subsidyINR),
    netCostINR: Math.round(netCostINR),
    unitRateINR: resolvedUnitRate,
    monthlyGenerationKWh,
    netAnnualGenerationKWh: Math.round(netAnnualGenerationKWh),
    annualSavingsINR,
    paybackYears: Math.round(paybackYears * 10) / 10,
    estimatedMonthlyConsumptionKWh: Math.round(estimatedMonthlyConsumptionKWh),
    offsetPercentage,
    fiveYearSavings,
    timeline,
    hitMaxYearsWithoutPayback
  };
}
