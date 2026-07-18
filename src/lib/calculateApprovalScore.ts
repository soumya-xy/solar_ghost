export interface ApprovalScoreParams {
  congestionTier: "low" | "medium" | "high";
  netMeteringCapExists: boolean;
  capacityKW: number;
  lastReviewedDate?: string;
}

export interface ApprovalScoreResult {
  score: number;
  label: "Good" | "Moderate" | "Slow";
  congestionTier: "low" | "medium" | "high";
  netMeteringCapExists: boolean;
  lastReviewedDate: string;
}

/**
 * Calculates the DISCOM Net-Metering Approval Probability Score.
 * 
 * Score logic:
 * - Base score: 100
 * - Medium congestion: -20
 * - High congestion: -40
 * - Net-metering cap exists: -15
 * - Capacity > 3 kW: -10 (larger systems face technical & transformer load scrutiny)
 * - Minimum score: 10 (never 0, always leave room for "apply and find out")
 */
export function calculateApprovalScore({
  congestionTier = "medium",
  netMeteringCapExists = false,
  capacityKW = 3,
  lastReviewedDate = "2026-07"
}: ApprovalScoreParams): ApprovalScoreResult {
  let score = 100;

  if (congestionTier === "medium") score -= 20;
  if (congestionTier === "high") score -= 40;
  if (netMeteringCapExists) score -= 15;
  if (capacityKW > 3) score -= 10;

  score = Math.max(score, 10);

  let label: "Good" | "Moderate" | "Slow" = "Good";
  if (score >= 80) {
    label = "Good";
  } else if (score >= 50) {
    label = "Moderate";
  } else {
    label = "Slow";
  }

  return {
    score,
    label,
    congestionTier,
    netMeteringCapExists,
    lastReviewedDate
  };
}
