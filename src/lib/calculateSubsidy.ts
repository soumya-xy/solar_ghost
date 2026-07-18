/**
 * Calculates the eligible PM Surya Ghar: Muft Bijli Yojana subsidy in INR.
 * Official scheme rules:
 * - ₹30,000 per kW for systems up to 2 kW.
 * - ₹18,000 per kW for additional capacity up to 3 kW.
 * - Capped at 3 kW (Maximum subsidy of ₹78,000).
 * 
 * @param capacityKW System size in kW
 * @returns Subsidy amount in INR
 */
export function calculateSubsidy(capacityKW: number): number {
  const c = Math.min(capacityKW, 3); // subsidy maxes out at 3kW regardless of actual system size
  if (c <= 0) return 0;
  if (c <= 1) return c * 30000;
  if (c <= 2) return 30000 + (c - 1) * 30000;
  return 60000 + (c - 2) * 18000;
}
