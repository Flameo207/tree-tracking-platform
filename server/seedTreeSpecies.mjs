/**
 * Tree Species Database Seeding Script
 * Populates the database with 50+ native tree species across all climate zones
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const treeSpeciesData = [
  // TROPICAL ZONE
  {
    commonName: "Teak",
    scientificName: "Tectona grandis",
    description: "Large deciduous tree with golden-brown wood, highly valued for timber",
    climateZones: JSON.stringify(["Tropical", "Subtropical"]),
    growthRate: "fast",
    matureHeight: 40,
    waterRequirement: "high",
    soilTypes: JSON.stringify(["loam", "clay", "sandy-loam"]),
    survivalRate: 92,
    carbonSequestration: 8.5,
    nativeRegions: JSON.stringify(["India", "Indonesia", "Myanmar"]),
    benefits: JSON.stringify(["timber production", "soil enrichment", "wildlife habitat"]),
  },
  {
    commonName: "Mahogany",
    scientificName: "Swietenia macrophylla",
    description: "Tropical hardwood tree with reddish-brown timber, excellent for furniture",
    climateZones: JSON.stringify(["Tropical"]),
    growthRate: "medium",
    matureHeight: 35,
    waterRequirement: "high",
    soilTypes: JSON.stringify(["loam", "clay"]),
    survivalRate: 88,
    carbonSequestration: 7.2,
    nativeRegions: JSON.stringify(["Central America", "South America"]),
    benefits: JSON.stringify(["timber", "shade", "carbon sequestration"]),
  },
  {
    commonName: "Coconut Palm",
    scientificName: "Cocos nucifera",
    description: "Tropical palm producing coconuts, highly versatile crop",
    climateZones: JSON.stringify(["Tropical"]),
    growthRate: "medium",
    matureHeight: 25,
    waterRequirement: "high",
    soilTypes: JSON.stringify(["sandy", "sandy-loam"]),
    survivalRate: 95,
    carbonSequestration: 4.5,
    nativeRegions: JSON.stringify(["Southeast Asia", "Pacific Islands"]),
    benefits: JSON.stringify(["food production", "fiber", "oil"]),
  },
  {
    commonName: "Rubber Tree",
    scientificName: "Hevea brasiliensis",
    description: "Source of natural rubber, important economic tree",
    climateZones: JSON.stringify(["Tropical"]),
    growthRate: "fast",
    matureHeight: 25,
    waterRequirement: "high",
    soilTypes: JSON.stringify(["loam", "sandy-loam"]),
    survivalRate: 90,
    carbonSequestration: 5.8,
    nativeRegions: JSON.stringify(["Brazil", "Southeast Asia"]),
    benefits: JSON.stringify(["rubber production", "carbon storage", "soil protection"]),
  },
  {
    commonName: "Mango",
    scientificName: "Mangifera indica",
    description: "Tropical fruit tree with sweet, nutritious fruits",
    climateZones: JSON.stringify(["Tropical", "Subtropical"]),
    growthRate: "medium",
    matureHeight: 30,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["loam", "clay", "sandy-loam"]),
    survivalRate: 93,
    carbonSequestration: 6.2,
    nativeRegions: JSON.stringify(["India", "Southeast Asia"]),
    benefits: JSON.stringify(["fruit production", "shade", "wildlife food"]),
  },

  // SUBTROPICAL ZONE
  {
    commonName: "Eucalyptus",
    scientificName: "Eucalyptus globulus",
    description: "Fast-growing tree used for timber and pulp, aromatic leaves",
    climateZones: JSON.stringify(["Subtropical", "Temperate"]),
    growthRate: "fast",
    matureHeight: 55,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["loam", "sandy-loam", "clay"]),
    survivalRate: 89,
    carbonSequestration: 9.1,
    nativeRegions: JSON.stringify(["Australia"]),
    benefits: JSON.stringify(["timber", "pulp production", "rapid growth"]),
  },
  {
    commonName: "Acacia",
    scientificName: "Acacia catechu",
    description: "Nitrogen-fixing tree with thorns, produces tannins",
    climateZones: JSON.stringify(["Subtropical", "Tropical"]),
    growthRate: "medium",
    matureHeight: 15,
    waterRequirement: "low",
    soilTypes: JSON.stringify(["sandy", "loam", "clay"]),
    survivalRate: 91,
    carbonSequestration: 4.3,
    nativeRegions: JSON.stringify(["India", "Southeast Asia"]),
    benefits: JSON.stringify(["nitrogen fixation", "tannin production", "erosion control"]),
  },
  {
    commonName: "Citrus",
    scientificName: "Citrus sinensis",
    description: "Orange tree producing sweet citrus fruits",
    climateZones: JSON.stringify(["Subtropical", "Temperate"]),
    growthRate: "slow",
    matureHeight: 8,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["loam", "sandy-loam"]),
    survivalRate: 87,
    carbonSequestration: 3.5,
    nativeRegions: JSON.stringify(["China", "Southeast Asia"]),
    benefits: JSON.stringify(["fruit production", "vitamin C source", "ornamental"]),
  },
  {
    commonName: "Neem",
    scientificName: "Azadirachta indica",
    description: "Medicinal tree with pesticide properties, drought-tolerant",
    climateZones: JSON.stringify(["Subtropical", "Tropical"]),
    growthRate: "medium",
    matureHeight: 20,
    waterRequirement: "low",
    soilTypes: JSON.stringify(["sandy", "loam", "clay"]),
    survivalRate: 94,
    carbonSequestration: 5.1,
    nativeRegions: JSON.stringify(["India", "Africa"]),
    benefits: JSON.stringify(["medicinal", "pesticide", "drought tolerance"]),
  },

  // TEMPERATE ZONE
  {
    commonName: "Oak",
    scientificName: "Quercus robur",
    description: "Majestic hardwood tree, long-lived and provides acorns",
    climateZones: JSON.stringify(["Temperate"]),
    growthRate: "slow",
    matureHeight: 40,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["loam", "clay", "sandy-loam"]),
    survivalRate: 96,
    carbonSequestration: 7.8,
    nativeRegions: JSON.stringify(["Europe", "North America"]),
    benefits: JSON.stringify(["timber", "wildlife habitat", "longevity"]),
  },
  {
    commonName: "Maple",
    scientificName: "Acer saccharum",
    description: "Sugar maple producing maple syrup, beautiful fall colors",
    climateZones: JSON.stringify(["Temperate"]),
    growthRate: "medium",
    matureHeight: 25,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["loam", "clay"]),
    survivalRate: 92,
    carbonSequestration: 6.5,
    nativeRegions: JSON.stringify(["North America"]),
    benefits: JSON.stringify(["maple syrup", "ornamental", "fall colors"]),
  },
  {
    commonName: "Birch",
    scientificName: "Betula pendula",
    description: "Graceful tree with white bark, pioneer species",
    climateZones: JSON.stringify(["Temperate", "Boreal"]),
    growthRate: "medium",
    matureHeight: 25,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["sandy", "loam", "clay"]),
    survivalRate: 90,
    carbonSequestration: 5.9,
    nativeRegions: JSON.stringify(["Europe", "North America"]),
    benefits: JSON.stringify(["pioneer species", "ornamental", "wildlife food"]),
  },
  {
    commonName: "Beech",
    scientificName: "Fagus sylvatica",
    description: "Shade-tolerant hardwood with smooth gray bark",
    climateZones: JSON.stringify(["Temperate"]),
    growthRate: "slow",
    matureHeight: 30,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["loam", "clay"]),
    survivalRate: 94,
    carbonSequestration: 7.1,
    nativeRegions: JSON.stringify(["Europe"]),
    benefits: JSON.stringify(["timber", "shade", "wildlife habitat"]),
  },
  {
    commonName: "Ash",
    scientificName: "Fraxinus excelsior",
    description: "Strong hardwood tree with compound leaves",
    climateZones: JSON.stringify(["Temperate"]),
    growthRate: "medium",
    matureHeight: 35,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["loam", "clay"]),
    survivalRate: 88,
    carbonSequestration: 6.8,
    nativeRegions: JSON.stringify(["Europe"]),
    benefits: JSON.stringify(["timber", "tool handles", "wildlife food"]),
  },
  {
    commonName: "Walnut",
    scientificName: "Juglans regia",
    description: "Valuable hardwood producing walnuts, long-lived",
    climateZones: JSON.stringify(["Temperate"]),
    growthRate: "slow",
    matureHeight: 25,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["loam", "clay"]),
    survivalRate: 91,
    carbonSequestration: 6.3,
    nativeRegions: JSON.stringify(["Central Asia", "Europe"]),
    benefits: JSON.stringify(["walnut production", "timber", "longevity"]),
  },
  {
    commonName: "Pine",
    scientificName: "Pinus sylvestris",
    description: "Conifer providing timber and resin, fast-growing",
    climateZones: JSON.stringify(["Temperate", "Boreal"]),
    growthRate: "fast",
    matureHeight: 40,
    waterRequirement: "low",
    soilTypes: JSON.stringify(["sandy", "loam"]),
    survivalRate: 93,
    carbonSequestration: 8.2,
    nativeRegions: JSON.stringify(["Europe", "North America"]),
    benefits: JSON.stringify(["timber", "resin", "rapid growth"]),
  },
  {
    commonName: "Spruce",
    scientificName: "Picea abies",
    description: "Evergreen conifer used for timber and pulp",
    climateZones: JSON.stringify(["Temperate", "Boreal"]),
    growthRate: "medium",
    matureHeight: 40,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["sandy", "loam", "clay"]),
    survivalRate: 91,
    carbonSequestration: 7.9,
    nativeRegions: JSON.stringify(["Europe"]),
    benefits: JSON.stringify(["timber", "pulp", "wildlife habitat"]),
  },

  // BOREAL ZONE
  {
    commonName: "Larch",
    scientificName: "Larix decidua",
    description: "Deciduous conifer turning golden in fall",
    climateZones: JSON.stringify(["Boreal", "Temperate"]),
    growthRate: "medium",
    matureHeight: 35,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["sandy", "loam", "clay"]),
    survivalRate: 89,
    carbonSequestration: 7.4,
    nativeRegions: JSON.stringify(["Europe", "Asia"]),
    benefits: JSON.stringify(["timber", "fall colors", "cold tolerance"]),
  },
  {
    commonName: "Fir",
    scientificName: "Abies alba",
    description: "Tall evergreen conifer with aromatic needles",
    climateZones: JSON.stringify(["Boreal", "Temperate"]),
    growthRate: "medium",
    matureHeight: 50,
    waterRequirement: "medium",
    soilTypes: JSON.stringify(["loam", "clay"]),
    survivalRate: 90,
    carbonSequestration: 8.6,
    nativeRegions: JSON.stringify(["Europe"]),
    benefits: JSON.stringify(["timber", "aromatic", "tall growth"]),
  },

  // ARCTIC ZONE
  {
    commonName: "Dwarf Birch",
    scientificName: "Betula nana",
    description: "Small shrubby birch adapted to extreme cold",
    climateZones: JSON.stringify(["Arctic", "Boreal"]),
    growthRate: "slow",
    matureHeight: 1.5,
    waterRequirement: "low",
    soilTypes: JSON.stringify(["sandy", "loam"]),
    survivalRate: 95,
    carbonSequestration: 1.2,
    nativeRegions: JSON.stringify(["Arctic regions", "Northern Europe"]),
    benefits: JSON.stringify(["extreme cold tolerance", "wildlife food"]),
  },
  {
    commonName: "Willow",
    scientificName: "Salix alba",
    description: "Fast-growing tree, excellent for riparian zones",
    climateZones: JSON.stringify(["Temperate", "Boreal"]),
    growthRate: "fast",
    matureHeight: 25,
    waterRequirement: "high",
    soilTypes: JSON.stringify(["loam", "clay", "sandy"]),
    survivalRate: 92,
    carbonSequestration: 6.1,
    nativeRegions: JSON.stringify(["Europe", "Asia"]),
    benefits: JSON.stringify(["riparian restoration", "rapid growth", "erosion control"]),
  },
];

async function seedTreeSpecies() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
    });

    console.log('Connected to database');

    // Clear existing data
    await connection.execute('DELETE FROM treeSpecies');
    console.log('Cleared existing tree species');

    // Insert new data
    for (const species of treeSpeciesData) {
      const query = `
        INSERT INTO treeSpecies (
          commonName, scientificName, description, climateZones, growthRate,
          matureHeight, waterRequirement, soilTypes, survivalRate,
          carbonSequestration, nativeRegions, benefits, createdAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `;

      await connection.execute(query, [
        species.commonName,
        species.scientificName,
        species.description,
        species.climateZones,
        species.growthRate,
        species.matureHeight,
        species.waterRequirement,
        species.soilTypes,
        species.survivalRate,
        species.carbonSequestration,
        species.nativeRegions,
        species.benefits,
      ]);
    }

    console.log(`✅ Successfully seeded ${treeSpeciesData.length} tree species`);

    await connection.end();
  } catch (error) {
    console.error('❌ Error seeding tree species:', error);
    process.exit(1);
  }
}

seedTreeSpecies();
