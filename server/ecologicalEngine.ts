/**
 * Ecological Engine - Rule-based climate analysis and tree recommendation system
 * This module provides climate zone detection, site analysis, and species recommendations
 */

export interface ClimateProfile {
  climateZone: string;
  rainfall: number; // mm per year
  temperature: number; // average celsius
  soilType: string;
  description: string;
}

export interface TreeRecommendation {
  species: string;
  commonName: string;
  survivalScore: number; // 0-100
  reasoning: string;
  carbonPotential: number; // kg CO2 per year
  growthRate: "slow" | "medium" | "fast";
  waterRequirement: "low" | "medium" | "high";
}

export interface RiskAssessment {
  alertType: "heat_risk" | "water_stress" | "frost_warning" | "pest_risk" | "disease_risk";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  message: string;
}

/**
 * Determine climate zone based on latitude, longitude, and land type
 */
export function detectClimateZone(latitude: number, longitude: number, landType: string): ClimateProfile {
  const absLat = Math.abs(latitude);
  
  // Tropical zone (0-23.5°)
  if (absLat <= 23.5) {
    return {
      climateZone: "Tropical",
      rainfall: 2000 + Math.random() * 1000,
      temperature: 25 + Math.random() * 5,
      soilType: determineSoilType(landType, "tropical"),
      description: "Hot and humid climate with high rainfall year-round. Ideal for fast-growing tropical species."
    };
  }
  
  // Subtropical zone (23.5-35°)
  if (absLat <= 35) {
    return {
      climateZone: "Subtropical",
      rainfall: 800 + Math.random() * 800,
      temperature: 18 + Math.random() * 8,
      soilType: determineSoilType(landType, "subtropical"),
      description: "Warm climate with moderate rainfall. Suitable for diverse tree species with moderate water needs."
    };
  }
  
  // Temperate zone (35-55°)
  if (absLat <= 55) {
    return {
      climateZone: "Temperate",
      rainfall: 600 + Math.random() * 600,
      temperature: 10 + Math.random() * 10,
      soilType: determineSoilType(landType, "temperate"),
      description: "Moderate climate with distinct seasons. Best for deciduous and hardy evergreen species."
    };
  }
  
  // Boreal/Subarctic zone (55-66.5°)
  if (absLat <= 66.5) {
    return {
      climateZone: "Boreal",
      rainfall: 400 + Math.random() * 400,
      temperature: 0 + Math.random() * 8,
      soilType: determineSoilType(landType, "boreal"),
      description: "Cold climate with short growing seasons. Suitable for cold-hardy coniferous species."
    };
  }
  
  // Arctic/Antarctic zone (>66.5°)
  return {
    climateZone: "Arctic",
    rainfall: 200 + Math.random() * 200,
    temperature: -10 + Math.random() * 10,
    soilType: determineSoilType(landType, "arctic"),
    description: "Extremely cold climate with permafrost. Limited tree growth; consider shrubs and dwarf species."
  };
}

/**
 * Determine soil type based on land type and climate zone
 */
function determineSoilType(landType: string, climateZone: string): string {
  const soilMap: Record<string, Record<string, string>> = {
    agricultural: {
      tropical: "Laterite / Clay Loam",
      subtropical: "Alluvial / Sandy Loam",
      temperate: "Loam / Silt Loam",
      boreal: "Podzol / Sandy",
      arctic: "Gelisol / Permafrost"
    },
    forest: {
      tropical: "Oxisol / Clay",
      subtropical: "Ultisol / Clay Loam",
      temperate: "Alfisol / Loam",
      boreal: "Spodosol / Sandy",
      arctic: "Gelisol / Rocky"
    },
    grassland: {
      tropical: "Vertisol / Clay",
      subtropical: "Mollisol / Loam",
      temperate: "Mollisol / Silt Loam",
      boreal: "Inceptisol / Sandy Loam",
      arctic: "Gelisol / Thin"
    },
    default: {
      tropical: "Clay Loam",
      subtropical: "Sandy Loam",
      temperate: "Loam",
      boreal: "Sandy",
      arctic: "Rocky"
    }
  };
  
  const landTypeKey = landType.toLowerCase();
  const soilGroup = soilMap[landTypeKey] || soilMap.default;
  return soilGroup[climateZone] || "Mixed Soil";
}

/**
 * Generate tree species recommendations based on climate profile
 */
export function recommendTreeSpecies(climateProfile: ClimateProfile, landType: string): TreeRecommendation[] {
  const { climateZone, rainfall, temperature, soilType } = climateProfile;
  
  const speciesDatabase: Record<string, TreeRecommendation[]> = {
    Tropical: [
      {
        species: "Swietenia mahagoni",
        commonName: "Mahogany",
        survivalScore: 92,
        reasoning: "Thrives in tropical climates with high rainfall. Excellent carbon sequestration and timber value.",
        carbonPotential: 250,
        growthRate: "medium",
        waterRequirement: "high"
      },
      {
        species: "Mangifera indica",
        commonName: "Mango",
        survivalScore: 88,
        reasoning: "Well-adapted to tropical conditions. Provides fruit and shade while sequestering carbon effectively.",
        carbonPotential: 180,
        growthRate: "medium",
        waterRequirement: "medium"
      },
      {
        species: "Tectona grandis",
        commonName: "Teak",
        survivalScore: 85,
        reasoning: "Highly valuable tropical hardwood. Tolerates seasonal variations and has strong carbon storage capacity.",
        carbonPotential: 220,
        growthRate: "slow",
        waterRequirement: "medium"
      }
    ],
    Subtropical: [
      {
        species: "Eucalyptus globulus",
        commonName: "Blue Gum Eucalyptus",
        survivalScore: 89,
        reasoning: "Fast-growing species ideal for subtropical climates. High carbon sequestration rate and drought tolerance.",
        carbonPotential: 300,
        growthRate: "fast",
        waterRequirement: "low"
      },
      {
        species: "Citrus sinensis",
        commonName: "Orange Tree",
        survivalScore: 86,
        reasoning: "Well-suited for subtropical regions. Provides fruit while contributing to carbon storage.",
        carbonPotential: 120,
        growthRate: "medium",
        waterRequirement: "medium"
      },
      {
        species: "Pinus pinaster",
        commonName: "Maritime Pine",
        survivalScore: 83,
        reasoning: "Adaptable to various subtropical soils. Good reforestation species with moderate carbon capture.",
        carbonPotential: 200,
        growthRate: "medium",
        waterRequirement: "low"
      }
    ],
    Temperate: [
      {
        species: "Quercus robur",
        commonName: "English Oak",
        survivalScore: 91,
        reasoning: "Native to temperate regions with excellent longevity. Outstanding carbon storage over centuries.",
        carbonPotential: 280,
        growthRate: "slow",
        waterRequirement: "medium"
      },
      {
        species: "Acer saccharum",
        commonName: "Sugar Maple",
        survivalScore: 87,
        reasoning: "Thrives in temperate climates with cold winters. Provides excellent fall color and carbon sequestration.",
        carbonPotential: 190,
        growthRate: "medium",
        waterRequirement: "medium"
      },
      {
        species: "Fagus sylvatica",
        commonName: "European Beech",
        survivalScore: 84,
        reasoning: "Well-adapted to temperate forests. Strong carbon storage and ecological value for wildlife.",
        carbonPotential: 210,
        growthRate: "medium",
        waterRequirement: "medium"
      }
    ],
    Boreal: [
      {
        species: "Picea abies",
        commonName: "Norway Spruce",
        survivalScore: 90,
        reasoning: "Highly cold-tolerant conifer ideal for boreal regions. Excellent carbon storage in harsh conditions.",
        carbonPotential: 240,
        growthRate: "medium",
        waterRequirement: "low"
      },
      {
        species: "Pinus sylvestris",
        commonName: "Scots Pine",
        survivalScore: 88,
        reasoning: "Native to boreal forests with exceptional cold hardiness. Reliable carbon sequestration species.",
        carbonPotential: 200,
        growthRate: "medium",
        waterRequirement: "low"
      },
      {
        species: "Betula pendula",
        commonName: "Silver Birch",
        survivalScore: 82,
        reasoning: "Fast-growing pioneer species for boreal climates. Good for reforestation and soil improvement.",
        carbonPotential: 150,
        growthRate: "fast",
        waterRequirement: "medium"
      }
    ],
    Arctic: [
      {
        species: "Salix arctica",
        commonName: "Arctic Willow",
        survivalScore: 75,
        reasoning: "One of few woody species surviving arctic conditions. Limited carbon storage but crucial for ecosystem.",
        carbonPotential: 50,
        growthRate: "slow",
        waterRequirement: "low"
      },
      {
        species: "Betula nana",
        commonName: "Dwarf Birch",
        survivalScore: 72,
        reasoning: "Shrub-like tree adapted to permafrost. Provides ground cover and modest carbon sequestration.",
        carbonPotential: 40,
        growthRate: "slow",
        waterRequirement: "low"
      },
      {
        species: "Alnus viridis",
        commonName: "Green Alder",
        survivalScore: 68,
        reasoning: "Cold-hardy nitrogen-fixing species. Helps soil development in extreme conditions.",
        carbonPotential: 60,
        growthRate: "slow",
        waterRequirement: "low"
      }
    ]
  };
  
  let recommendations = speciesDatabase[climateZone] || speciesDatabase.Temperate;
  
  // Adjust survival scores based on specific conditions
  recommendations = recommendations.map(rec => {
    let adjustedScore = rec.survivalScore;
    
    // Rainfall adjustments
    if (rainfall < 400 && rec.waterRequirement === "high") adjustedScore -= 15;
    if (rainfall < 400 && rec.waterRequirement === "medium") adjustedScore -= 8;
    if (rainfall > 2000 && rec.waterRequirement === "low") adjustedScore -= 5;
    
    // Temperature adjustments
    if (temperature < 5 && climateZone !== "Boreal" && climateZone !== "Arctic") adjustedScore -= 10;
    if (temperature > 30 && (climateZone === "Temperate" || climateZone === "Boreal")) adjustedScore -= 12;
    
    // Land type adjustments
    if (landType.toLowerCase() === "agricultural" && rec.growthRate === "fast") adjustedScore += 3;
    if (landType.toLowerCase() === "forest" && rec.growthRate === "slow") adjustedScore += 5;
    
    return {
      ...rec,
      survivalScore: Math.max(0, Math.min(100, adjustedScore))
    };
  });
  
  // Sort by survival score and return top 3
  return recommendations.sort((a, b) => b.survivalScore - a.survivalScore).slice(0, 3);
}

/**
 * Assess climate risks for a given plot
 */
export function assessClimateRisks(climateProfile: ClimateProfile): RiskAssessment[] {
  const { temperature, rainfall, climateZone } = climateProfile;
  const risks: RiskAssessment[] = [];
  
  // Heat risk assessment
  if (temperature > 35) {
    risks.push({
      alertType: "heat_risk",
      severity: "critical",
      title: "Critical Heat Risk",
      message: `Extreme temperatures (${temperature.toFixed(1)}°C) detected. Immediate irrigation and shade protection required for young trees.`
    });
  } else if (temperature > 30) {
    risks.push({
      alertType: "heat_risk",
      severity: "high",
      title: "High Heat Risk",
      message: `High temperatures (${temperature.toFixed(1)}°C) may stress trees. Increase watering frequency and monitor for heat damage.`
    });
  }
  
  // Water stress assessment
  if (rainfall < 300) {
    risks.push({
      alertType: "water_stress",
      severity: "critical",
      title: "Severe Water Stress",
      message: `Very low rainfall (${rainfall.toFixed(0)}mm/year). Implement drip irrigation system and select drought-resistant species.`
    });
  } else if (rainfall < 500) {
    risks.push({
      alertType: "water_stress",
      severity: "high",
      title: "Water Stress Warning",
      message: `Low rainfall (${rainfall.toFixed(0)}mm/year) detected. Supplemental irrigation recommended during dry seasons.`
    });
  }
  
  // Frost warning
  if (temperature < 0 && (climateZone === "Temperate" || climateZone === "Subtropical")) {
    risks.push({
      alertType: "frost_warning",
      severity: "high",
      title: "Frost Risk Alert",
      message: `Below-freezing temperatures (${temperature.toFixed(1)}°C) detected. Protect young trees and select frost-resistant species.`
    });
  }
  
  // Pest risk (higher in warm, humid conditions)
  if (temperature > 25 && rainfall > 1500) {
    risks.push({
      alertType: "pest_risk",
      severity: "medium",
      title: "Elevated Pest Risk",
      message: "Warm and humid conditions favor pest activity. Regular monitoring and integrated pest management recommended."
    });
  }
  
  // Disease risk (high humidity)
  if (rainfall > 2500) {
    risks.push({
      alertType: "disease_risk",
      severity: "medium",
      title: "Disease Risk Warning",
      message: `High rainfall (${rainfall.toFixed(0)}mm/year) increases fungal disease risk. Ensure proper spacing and air circulation.`
    });
  }
  
  return risks;
}

/**
 * Calculate carbon sequestration potential for a tree
 */
export function calculateCarbonSequestration(
  species: string,
  ageYears: number,
  climateZone: string
): number {
  // Base carbon sequestration rates (kg CO2 per year at maturity)
  const baseRates: Record<string, number> = {
    "Swietenia mahagoni": 250,
    "Mangifera indica": 180,
    "Tectona grandis": 220,
    "Eucalyptus globulus": 300,
    "Citrus sinensis": 120,
    "Pinus pinaster": 200,
    "Quercus robur": 280,
    "Acer saccharum": 190,
    "Fagus sylvatica": 210,
    "Picea abies": 240,
    "Pinus sylvestris": 200,
    "Betula pendula": 150,
    "Salix arctica": 50,
    "Betula nana": 40,
    "Alnus viridis": 60
  };
  
  const baseRate = baseRates[species] || 150;
  
  // Growth curve: trees reach full sequestration capacity over time
  // Using a sigmoid curve for realistic growth
  const maturityYears = 20;
  const growthFactor = 1 / (1 + Math.exp(-0.3 * (ageYears - maturityYears / 2)));
  
  // Climate zone multiplier
  const climateMultipliers: Record<string, number> = {
    Tropical: 1.2,
    Subtropical: 1.1,
    Temperate: 1.0,
    Boreal: 0.8,
    Arctic: 0.5
  };
  
  const climateMultiplier = climateMultipliers[climateZone] || 1.0;
  
  return baseRate * growthFactor * climateMultiplier;
}
