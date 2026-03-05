import { describe, expect, it } from "vitest";
import {
  detectClimateZone,
  recommendTreeSpecies,
  assessClimateRisks,
  calculateCarbonSequestration
} from "./ecologicalEngine";

describe("Ecological Engine", () => {
  describe("detectClimateZone", () => {
    it("should detect tropical climate zone for equatorial coordinates", () => {
      const profile = detectClimateZone(5, 100, "forest");
      
      expect(profile.climateZone).toBe("Tropical");
      expect(profile.rainfall).toBeGreaterThan(2000);
      expect(profile.temperature).toBeGreaterThan(25);
      expect(profile.soilType).toContain("Oxisol");
    });

    it("should detect subtropical climate zone for mid-latitude coordinates", () => {
      const profile = detectClimateZone(30, -90, "agricultural");
      
      expect(profile.climateZone).toBe("Subtropical");
      expect(profile.rainfall).toBeGreaterThan(800);
      expect(profile.temperature).toBeGreaterThan(18);
      expect(profile.soilType).toContain("Alluvial");
    });

    it("should detect temperate climate zone for higher latitude coordinates", () => {
      const profile = detectClimateZone(45, 10, "grassland");
      
      expect(profile.climateZone).toBe("Temperate");
      expect(profile.rainfall).toBeGreaterThan(600);
      expect(profile.temperature).toBeGreaterThan(10);
      expect(profile.soilType).toContain("Mollisol");
    });

    it("should detect boreal climate zone for subarctic coordinates", () => {
      const profile = detectClimateZone(60, 20, "forest");
      
      expect(profile.climateZone).toBe("Boreal");
      expect(profile.rainfall).toBeGreaterThan(400);
      expect(profile.temperature).toBeGreaterThanOrEqual(0);
      expect(profile.soilType).toContain("Spodosol");
    });

    it("should detect arctic climate zone for polar coordinates", () => {
      const profile = detectClimateZone(75, 0, "grassland");
      
      expect(profile.climateZone).toBe("Arctic");
      expect(profile.rainfall).toBeGreaterThan(200);
      expect(profile.soilType).toContain("Gelisol");
    });

    it("should handle negative latitude (southern hemisphere)", () => {
      const profile = detectClimateZone(-10, 50, "forest");
      
      expect(profile.climateZone).toBe("Tropical");
      expect(profile.description).toContain("tropical");
    });
  });

  describe("recommendTreeSpecies", () => {
    it("should recommend tropical species for tropical climate", () => {
      const profile = detectClimateZone(5, 100, "forest");
      const recommendations = recommendTreeSpecies(profile, "forest");
      
      expect(recommendations).toHaveLength(3);
      expect(recommendations[0].survivalScore).toBeGreaterThan(0);
      expect(recommendations[0].survivalScore).toBeLessThanOrEqual(100);
      
      // Check that recommendations are sorted by survival score
      expect(recommendations[0].survivalScore).toBeGreaterThanOrEqual(recommendations[1].survivalScore);
      expect(recommendations[1].survivalScore).toBeGreaterThanOrEqual(recommendations[2].survivalScore);
      
      // Verify tropical species
      const speciesNames = recommendations.map(r => r.commonName);
      expect(speciesNames.some(name => 
        name.includes("Mahogany") || name.includes("Mango") || name.includes("Teak")
      )).toBe(true);
    });

    it("should recommend temperate species for temperate climate", () => {
      const profile = detectClimateZone(45, 10, "forest");
      const recommendations = recommendTreeSpecies(profile, "forest");
      
      expect(recommendations).toHaveLength(3);
      
      // Verify temperate species
      const speciesNames = recommendations.map(r => r.commonName);
      expect(speciesNames.some(name => 
        name.includes("Oak") || name.includes("Maple") || name.includes("Beech")
      )).toBe(true);
    });

    it("should adjust survival scores based on rainfall", () => {
      const lowRainfallProfile = {
        climateZone: "Subtropical",
        rainfall: 300,
        temperature: 25,
        soilType: "Sandy Loam",
        description: "Test"
      };
      
      const recommendations = recommendTreeSpecies(lowRainfallProfile, "agricultural");
      
      // Low rainfall should reduce scores for high water requirement species
      expect(recommendations[0].survivalScore).toBeLessThan(95);
    });

    it("should include carbon potential for all recommendations", () => {
      const profile = detectClimateZone(40, -100, "forest");
      const recommendations = recommendTreeSpecies(profile, "forest");
      
      recommendations.forEach(rec => {
        expect(rec.carbonPotential).toBeGreaterThan(0);
        expect(rec.growthRate).toMatch(/slow|medium|fast/);
        expect(rec.waterRequirement).toMatch(/low|medium|high/);
      });
    });

    it("should provide reasoning for each recommendation", () => {
      const profile = detectClimateZone(30, 50, "grassland");
      const recommendations = recommendTreeSpecies(profile, "grassland");
      
      recommendations.forEach(rec => {
        expect(rec.reasoning).toBeTruthy();
        expect(rec.reasoning.length).toBeGreaterThan(20);
      });
    });
  });

  describe("assessClimateRisks", () => {
    it("should detect heat risk for high temperatures", () => {
      const profile = {
        climateZone: "Subtropical",
        rainfall: 800,
        temperature: 38,
        soilType: "Sandy Loam",
        description: "Test"
      };
      
      const risks = assessClimateRisks(profile);
      
      const heatRisk = risks.find(r => r.alertType === "heat_risk");
      expect(heatRisk).toBeDefined();
      expect(heatRisk?.severity).toMatch(/high|critical/);
    });

    it("should detect water stress for low rainfall", () => {
      const profile = {
        climateZone: "Temperate",
        rainfall: 250,
        temperature: 20,
        soilType: "Loam",
        description: "Test"
      };
      
      const risks = assessClimateRisks(profile);
      
      const waterStress = risks.find(r => r.alertType === "water_stress");
      expect(waterStress).toBeDefined();
      expect(waterStress?.severity).toMatch(/high|critical/);
      expect(waterStress?.message).toContain("rainfall");
    });

    it("should detect frost warning for sub-zero temperatures", () => {
      const profile = {
        climateZone: "Temperate",
        rainfall: 600,
        temperature: -5,
        soilType: "Loam",
        description: "Test"
      };
      
      const risks = assessClimateRisks(profile);
      
      const frostWarning = risks.find(r => r.alertType === "frost_warning");
      expect(frostWarning).toBeDefined();
      expect(frostWarning?.title).toContain("Frost");
    });

    it("should detect pest risk in warm humid conditions", () => {
      const profile = {
        climateZone: "Tropical",
        rainfall: 2500,
        temperature: 28,
        soilType: "Clay",
        description: "Test"
      };
      
      const risks = assessClimateRisks(profile);
      
      const pestRisk = risks.find(r => r.alertType === "pest_risk");
      expect(pestRisk).toBeDefined();
      expect(pestRisk?.severity).toBe("medium");
    });

    it("should detect disease risk in high rainfall conditions", () => {
      const profile = {
        climateZone: "Tropical",
        rainfall: 3000,
        temperature: 26,
        soilType: "Clay Loam",
        description: "Test"
      };
      
      const risks = assessClimateRisks(profile);
      
      const diseaseRisk = risks.find(r => r.alertType === "disease_risk");
      expect(diseaseRisk).toBeDefined();
      expect(diseaseRisk?.message).toContain("fungal");
    });

    it("should return empty array for optimal conditions", () => {
      const profile = {
        climateZone: "Temperate",
        rainfall: 800,
        temperature: 18,
        soilType: "Loam",
        description: "Test"
      };
      
      const risks = assessClimateRisks(profile);
      
      expect(risks).toHaveLength(0);
    });
  });

  describe("calculateCarbonSequestration", () => {
    it("should calculate carbon sequestration for young tree", () => {
      const carbon = calculateCarbonSequestration("Quercus robur", 1, "Temperate");
      
      expect(carbon).toBeGreaterThan(0);
      expect(carbon).toBeLessThan(280); // Less than mature tree rate
    });

    it("should calculate higher carbon for mature tree", () => {
      const youngCarbon = calculateCarbonSequestration("Quercus robur", 5, "Temperate");
      const matureCarbon = calculateCarbonSequestration("Quercus robur", 25, "Temperate");
      
      expect(matureCarbon).toBeGreaterThan(youngCarbon);
    });

    it("should apply climate zone multiplier", () => {
      const tropicalCarbon = calculateCarbonSequestration("Quercus robur", 20, "Tropical");
      const temperateCarbon = calculateCarbonSequestration("Quercus robur", 20, "Temperate");
      const borealCarbon = calculateCarbonSequestration("Quercus robur", 20, "Boreal");
      
      expect(tropicalCarbon).toBeGreaterThan(temperateCarbon);
      expect(temperateCarbon).toBeGreaterThan(borealCarbon);
    });

    it("should handle unknown species with default rate", () => {
      const carbon = calculateCarbonSequestration("Unknown species", 15, "Temperate");
      
      expect(carbon).toBeGreaterThan(0);
      expect(carbon).toBeLessThan(300);
    });

    it("should return near-zero for newly planted tree", () => {
      const carbon = calculateCarbonSequestration("Pinus sylvestris", 0.1, "Boreal");
      
      expect(carbon).toBeGreaterThan(0);
      expect(carbon).toBeLessThan(50);
    });
  });
});
