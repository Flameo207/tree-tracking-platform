/**
 * Satellite Imagery Service
 * Handles satellite data processing, NDVI calculation, and vegetation health assessment
 */

import { InsertAlert } from "../drizzle/schema";

/**
 * Calculate NDVI (Normalized Difference Vegetation Index)
 * NDVI = (NIR - RED) / (NIR + RED)
 * Range: -1 to 1
 * Values > 0.5: Dense vegetation
 * Values 0.2-0.5: Moderate vegetation
 * Values < 0.2: Sparse vegetation or non-vegetated
 */
export function calculateNDVI(nirBand: number, redBand: number): number {
  if (nirBand + redBand === 0) return 0;
  return (nirBand - redBand) / (nirBand + redBand);
}

/**
 * Calculate NDMI (Normalized Difference Moisture Index)
 * NDMI = (NIR - SWIR) / (NIR + SWIR)
 * Indicates water content in vegetation
 */
export function calculateNDMI(nirBand: number, swirBand: number): number {
  if (nirBand + swirBand === 0) return 0;
  return (nirBand - swirBand) / (nirBand + swirBand);
}

/**
 * Calculate NDBI (Normalized Difference Built-up Index)
 * NDBI = (SWIR - NIR) / (SWIR + NIR)
 * Identifies built-up areas and bare soil
 */
export function calculateNDBI(swirBand: number, nirBand: number): number {
  if (swirBand + nirBand === 0) return 0;
  return (swirBand - nirBand) / (swirBand + nirBand);
}

/**
 * Convert NDVI to vegetation coverage percentage
 */
export function ndviToVegetationCoverage(ndvi: number): number {
  // Map NDVI (-1 to 1) to coverage (0 to 100%)
  const coverage = ((ndvi + 1) / 2) * 100;
  return Math.max(0, Math.min(100, coverage));
}

/**
 * Convert NDMI to moisture level percentage
 */
export function ndmiToMoistureLevel(ndmi: number): number {
  // Map NDMI (-1 to 1) to moisture (0 to 100%)
  const moisture = ((ndmi + 1) / 2) * 100;
  return Math.max(0, Math.min(100, moisture));
}

/**
 * Determine health status based on NDVI
 */
export function getHealthStatusFromNDVI(ndvi: number): "excellent" | "good" | "fair" | "poor" | "critical" {
  if (ndvi >= 0.7) return "excellent";
  if (ndvi >= 0.5) return "good";
  if (ndvi >= 0.3) return "fair";
  if (ndvi >= 0.1) return "poor";
  return "critical";
}

/**
 * Process satellite imagery and calculate metrics
 */
export async function processSatelliteImagery(
  plotId: number,
  ndvi: number,
  ndmi: number,
  ndbi: number,
  cloudCoverage: number,
  resolution: number
) {
  const vegetationCoverage = ndviToVegetationCoverage(ndvi);
  const moistureLevel = ndmiToMoistureLevel(ndmi);
  const healthStatus = getHealthStatusFromNDVI(ndvi);

  // Estimate canopy coverage based on NDVI and NDBI
  const canopyCoverage = Math.max(0, vegetationCoverage - Math.abs(ndbi) * 20);

  // Calculate stress indicators
  const stressIndicators = calculateStressIndicators(ndvi, ndmi, ndbi, cloudCoverage);

  return {
    ndvi,
    ndmi,
    ndbi,
    vegetationCoverage: Math.round(vegetationCoverage * 100) / 100,
    canopyCoverage: Math.round(canopyCoverage * 100) / 100,
    moistureLevel: Math.round(moistureLevel * 100) / 100,
    healthStatus,
    cloudCoverage,
    resolution,
    stressIndicators,
  };
}

/**
 * Calculate stress indicators for vegetation
 */
function calculateStressIndicators(
  ndvi: number,
  ndmi: number,
  ndbi: number,
  cloudCoverage: number
): Record<string, boolean | number | string> {
  const indicators: Record<string, boolean | number | string> = {};

  // Water stress
  if (ndmi < 0.2) {
    indicators.waterStress = true;
    indicators.waterStressSeverity = ndmi < 0 ? "high" : "moderate";
  } else {
    indicators.waterStress = false;
  }

  // Heat stress (low NDVI combined with low moisture)
  if (ndvi < 0.4 && ndmi < 0.3) {
    indicators.heatStress = true;
    indicators.heatStressSeverity = ndvi < 0.2 ? "high" : "moderate";
  } else {
    indicators.heatStress = false;
  }

  // Vegetation decline
  if (ndvi < 0.3) {
    indicators.vegetationDecline = true;
    indicators.vegetationDeclineSeverity = ndvi < 0.1 ? "critical" : "moderate";
  } else {
    indicators.vegetationDecline = false;
  }

  // Cloud coverage impact
  if (cloudCoverage > 50) {
    indicators.highCloudCoverage = true;
    indicators.cloudCoverageSeverity = cloudCoverage > 80 ? "high" : "moderate";
  } else {
    indicators.highCloudCoverage = false;
  }

  // Bare soil exposure (high NDBI)
  if (ndbi > 0.3) {
    indicators.bareSoilExposure = true;
    indicators.bareSoilSeverity = ndbi > 0.5 ? "high" : "moderate";
  } else {
    indicators.bareSoilExposure = false;
  }

  return indicators;
}

/**
 * Generate health recommendations based on metrics
 */
export function generateHealthRecommendations(
  metrics: any,
  stressIndicators: Record<string, any>
): string[] {
  const recommendations: string[] = [];

  if (stressIndicators.waterStress) {
    if (stressIndicators.waterStressSeverity === "high") {
      recommendations.push("URGENT: Implement irrigation system immediately");
      recommendations.push("Monitor soil moisture levels daily");
    } else {
      recommendations.push("Increase watering frequency");
      recommendations.push("Consider drip irrigation installation");
    }
  }

  if (stressIndicators.heatStress) {
    if (stressIndicators.heatStressSeverity === "high") {
      recommendations.push("URGENT: Provide shade structures or mulching");
      recommendations.push("Increase water availability");
    } else {
      recommendations.push("Apply mulch to reduce soil temperature");
      recommendations.push("Ensure adequate water supply");
    }
  }

  if (stressIndicators.vegetationDecline) {
    if (stressIndicators.vegetationDeclineSeverity === "critical") {
      recommendations.push("CRITICAL: Assess for disease or pest infestation");
      recommendations.push("Consider tree replacement if recovery unlikely");
    } else {
      recommendations.push("Conduct health assessment for disease/pests");
      recommendations.push("Improve soil conditions with fertilizer");
    }
  }

  if (stressIndicators.bareSoilExposure) {
    recommendations.push("Increase canopy coverage through pruning management");
    recommendations.push("Plant understory vegetation to prevent erosion");
  }

  if (metrics.vegetationCoverage > 70 && metrics.moistureLevel > 60) {
    recommendations.push("Vegetation health is excellent - maintain current management");
    recommendations.push("Continue regular monitoring");
  }

  return recommendations;
}

/**
 * Create health alerts based on satellite data
 */
export async function createHealthAlerts(
  plotId: number,
  metrics: any
): Promise<InsertAlert[]> {
  const alerts: InsertAlert[] = [];
  const now = new Date();
  const validUntil = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days

  // Water stress alert
  if (metrics.stressIndicators.waterStress) {
    const severity = metrics.stressIndicators.waterStressSeverity === "high" ? "critical" : "high";
    alerts.push({
      plotId,
      alertType: "water_stress",
      severity: severity as any,
      title: "Water Stress Detected",
      message: `Satellite data indicates low moisture levels (NDMI: ${metrics.ndmi.toFixed(2)}). Trees may be experiencing water stress.`,
      isRead: false,
      validUntil,
      createdAt: now,
    });
  }

  // Heat stress alert
  if (metrics.stressIndicators.heatStress) {
    const severity = metrics.stressIndicators.heatStressSeverity === "high" ? "high" : "medium";
    alerts.push({
      plotId,
      alertType: "heat_risk",
      severity: severity as any,
      title: "Heat Stress Risk",
      message: `Low vegetation index combined with low moisture suggests heat stress. NDVI: ${metrics.ndvi.toFixed(2)}, NDMI: ${metrics.ndmi.toFixed(2)}`,
      isRead: false,
      validUntil,
      createdAt: now,
    });
  }

  // Vegetation decline alert
  if (metrics.stressIndicators.vegetationDecline) {
    const severity = metrics.stressIndicators.vegetationDeclineSeverity === "critical" ? "critical" : "high";
    alerts.push({
      plotId,
      alertType: "disease_risk",
      severity: severity as any,
      title: "Vegetation Decline Detected",
      message: `Significant vegetation decline detected (NDVI: ${metrics.ndvi.toFixed(2)}). Investigate for disease, pests, or other issues.`,
      isRead: false,
      validUntil,
      createdAt: now,
    });
  }

  // Frost risk (if applicable - based on seasonal patterns)
  if (metrics.ndvi < 0.2 && metrics.moistureLevel < 30) {
    alerts.push({
      plotId,
      alertType: "frost_warning",
      severity: "medium",
      title: "Potential Frost Risk",
      message: "Low vegetation vigor may increase frost susceptibility. Monitor weather forecasts.",
      isRead: false,
      validUntil,
      createdAt: now,
    });
  }

  return alerts;
}

/**
 * Analyze vegetation trends over time
 */
export function analyzeVegetationTrends(
  historicalData: Array<{ date: Date; ndvi: number; healthStatus: string }>
): {
  trend: "improving" | "declining" | "stable";
  changeRate: number;
  recommendation: string;
} {
  if (historicalData.length < 2) {
    return {
      trend: "stable",
      changeRate: 0,
      recommendation: "Insufficient data for trend analysis",
    };
  }

  const sorted = [...historicalData].sort((a, b) => a.date.getTime() - b.date.getTime());
  const firstNDVI = sorted[0].ndvi;
  const lastNDVI = sorted[sorted.length - 1].ndvi;
  const changeRate = ((lastNDVI - firstNDVI) / Math.abs(firstNDVI)) * 100;

  let trend: "improving" | "declining" | "stable" = "stable";
  let recommendation = "Vegetation is stable - continue regular monitoring";

  if (changeRate > 5) {
    trend = "improving";
    recommendation = "Vegetation is improving - maintain current management practices";
  } else if (changeRate < -5) {
    trend = "declining";
    recommendation = "Vegetation is declining - investigate causes and implement corrective measures";
  }

  return {
    trend,
    changeRate: Math.round(changeRate * 100) / 100,
    recommendation,
  };
}

/**
 * Calculate plot health score (0-100)
 */
export function calculatePlotHealthScore(
  vegetationCoverage: number,
  moistureLevel: number,
  ndvi: number,
  cloudCoverage: number
): number {
  // Weight components
  const vegWeight = 0.4;
  const moistWeight = 0.3;
  const ndviWeight = 0.2;
  const cloudWeight = 0.1;

  // Normalize values to 0-100
  const vegScore = vegetationCoverage;
  const moistScore = moistureLevel;
  const ndviScore = ndviToVegetationCoverage(ndvi);
  const cloudScore = Math.max(0, 100 - cloudCoverage); // Lower cloud coverage is better

  // Calculate weighted score
  const healthScore =
    vegScore * vegWeight +
    moistScore * moistWeight +
    ndviScore * ndviWeight +
    cloudScore * cloudWeight;

  return Math.round(healthScore * 100) / 100;
}
