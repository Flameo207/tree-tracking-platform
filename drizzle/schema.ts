import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, bigint } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Reforestation projects created by users
 */
export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["planning", "active", "completed", "paused"]).default("planning").notNull(),
  targetTreeCount: int("targetTreeCount").notNull().default(0),
  totalCarbonImpact: decimal("totalCarbonImpact", { precision: 10, scale: 2 }).default("0.00"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

/**
 * Project team members with roles
 */
export const projectMembers = mysqlTable("projectMembers", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["admin", "member", "viewer"]).default("member").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
  invitedBy: int("invitedBy"),
});

export type ProjectMember = typeof projectMembers.$inferSelect;
export type InsertProjectMember = typeof projectMembers.$inferInsert;

/**
 * Activity log for project tracking
 */
export const activityLogs = mysqlTable("activityLogs", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 100 }).notNull(), // e.g., "tree_registered", "plot_created", "member_added"
  entityType: varchar("entityType", { length: 100 }), // e.g., "tree", "plot", "project"
  entityId: int("entityId"),
  changes: text("changes"), // JSON object of what changed
  description: text("description"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = typeof activityLogs.$inferInsert;

/**
 * Project invitations
 */
export const projectInvitations = mysqlTable("projectInvitations", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  role: mysqlEnum("role", ["admin", "member", "viewer"]).default("member").notNull(),
  invitedBy: int("invitedBy").notNull(),
  status: mysqlEnum("status", ["pending", "accepted", "rejected"]).default("pending").notNull(),
  inviteToken: varchar("inviteToken", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProjectInvitation = typeof projectInvitations.$inferSelect;
export type InsertProjectInvitation = typeof projectInvitations.$inferInsert;

/**
 * Planting plots/sites within projects
 */
export const plots = mysqlTable("plots", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 7 }).notNull(),
  landType: varchar("landType", { length: 100 }).notNull(), // e.g., "agricultural", "forest", "grassland"
  areaSize: decimal("areaSize", { precision: 10, scale: 2 }), // in hectares
  climateZone: varchar("climateZone", { length: 100 }),
  rainfall: decimal("rainfall", { precision: 6, scale: 2 }), // mm per year
  temperature: decimal("temperature", { precision: 5, scale: 2 }), // average celsius
  soilType: varchar("soilType", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Plot = typeof plots.$inferSelect;
export type InsertPlot = typeof plots.$inferInsert;

/**
 * Individual trees registered in the system
 */
export const trees = mysqlTable("trees", {
  id: int("id").autoincrement().primaryKey(),
  plotId: int("plotId").notNull(),
  species: varchar("species", { length: 255 }).notNull(),
  commonName: varchar("commonName", { length: 255 }),
  plantedDate: timestamp("plantedDate").notNull(),
  status: mysqlEnum("status", ["planted", "surviving", "dead", "unknown"]).default("planted").notNull(),
  photoUrl: text("photoUrl"),
  photoKey: text("photoKey"),
  survivalProbability: decimal("survivalProbability", { precision: 5, scale: 2 }), // percentage
  carbonSequestration: decimal("carbonSequestration", { precision: 8, scale: 2 }).default("0.00"), // kg CO2 per year
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Tree = typeof trees.$inferSelect;
export type InsertTree = typeof trees.$inferInsert;

/**
 * Climate risk alerts for plots
 */
export const alerts = mysqlTable("alerts", {
  id: int("id").autoincrement().primaryKey(),
  plotId: int("plotId").notNull(),
  alertType: mysqlEnum("alertType", ["heat_risk", "water_stress", "frost_warning", "pest_risk", "disease_risk"]).notNull(),
  severity: mysqlEnum("severity", ["low", "medium", "high", "critical"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  validUntil: timestamp("validUntil"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = typeof alerts.$inferInsert;

/**
 * Tree species recommendations for specific climate zones
 */
export const recommendations = mysqlTable("recommendations", {
  id: int("id").autoincrement().primaryKey(),
  plotId: int("plotId").notNull(),
  species: varchar("species", { length: 255 }).notNull(),
  commonName: varchar("commonName", { length: 255 }),
  survivalScore: decimal("survivalScore", { precision: 5, scale: 2 }).notNull(), // 0-100
  reasoning: text("reasoning"),
  carbonPotential: decimal("carbonPotential", { precision: 8, scale: 2 }), // kg CO2 per year
  growthRate: varchar("growthRate", { length: 50 }), // "slow", "medium", "fast"
  waterRequirement: varchar("waterRequirement", { length: 50 }), // "low", "medium", "high"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Recommendation = typeof recommendations.$inferSelect;
export type InsertRecommendation = typeof recommendations.$inferInsert;

/**
 * Tree species database with detailed metadata
 */
export const treeSpecies = mysqlTable("treeSpecies", {
  id: int("id").autoincrement().primaryKey(),
  commonName: varchar("commonName", { length: 255 }).notNull(),
  scientificName: varchar("scientificName", { length: 255 }).notNull().unique(),
  description: text("description"),
  climateZones: text("climateZones"), // JSON array of climate zones
  growthRate: mysqlEnum("growthRate", ["slow", "medium", "fast"]).notNull(),
  matureHeight: decimal("matureHeight", { precision: 5, scale: 2 }), // meters
  waterRequirement: mysqlEnum("waterRequirement", ["low", "medium", "high"]).notNull(),
  soilTypes: text("soilTypes"), // JSON array of compatible soil types
  survivalRate: decimal("survivalRate", { precision: 5, scale: 2 }).notNull(), // percentage
  carbonSequestration: decimal("carbonSequestration", { precision: 8, scale: 2 }).notNull(), // kg CO2/year
  nativeRegions: text("nativeRegions"), // JSON array of regions
  benefits: text("benefits"), // JSON array of ecological benefits
  photoUrl: text("photoUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TreeSpecies = typeof treeSpecies.$inferSelect;
export type InsertTreeSpecies = typeof treeSpecies.$inferInsert;

/**
 * Satellite imagery data for plots
 */
export const satelliteImagery = mysqlTable("satelliteImagery", {
  id: int("id").autoincrement().primaryKey(),
  plotId: int("plotId").notNull(),
  captureDate: timestamp("captureDate").notNull(),
  satellite: mysqlEnum("satellite", ["sentinel-2", "landsat-8", "planet"]).notNull(),
  imageUrl: text("imageUrl").notNull(),
  imageKey: text("imageKey").notNull(),
  ndvi: text("ndvi"), // Normalized Difference Vegetation Index
  ndmi: text("ndmi"), // Normalized Difference Moisture Index
  ndbi: text("ndbi"), // Normalized Difference Built-up Index
  vegetationCoverage: text("vegetationCoverage"), // percentage
  canopyCoverage: text("canopyCoverage"), // percentage
  healthStatus: mysqlEnum("healthStatus", ["excellent", "good", "fair", "poor", "critical"]),
  cloudCoverage: text("cloudCoverage"), // percentage
  resolution: int("resolution"), // meters per pixel
  processingStatus: mysqlEnum("processingStatus", ["pending", "processing", "completed", "failed"]).default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SatelliteImagery = typeof satelliteImagery.$inferSelect;
export type InsertSatelliteImagery = typeof satelliteImagery.$inferInsert;

/**
 * Plot health assessments based on satellite data
 */
export const plotHealthAssessments = mysqlTable("plotHealthAssessments", {
  id: int("id").autoincrement().primaryKey(),
  plotId: int("plotId").notNull(),
  assessmentDate: timestamp("assessmentDate").notNull(),
  overallHealth: text("overallHealth"), // 0-100 score
  vegetationIndex: text("vegetationIndex"), // NDVI value
  moistureLevel: text("moistureLevel"), // NDMI value
  stressIndicators: text("stressIndicators"), // JSON array
  satelliteImageryId: int("satelliteImageryId"),
  recommendations: text("recommendations"), // JSON array
  alertsTriggered: text("alertsTriggered"), // JSON array
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PlotHealthAssessment = typeof plotHealthAssessments.$inferSelect;
export type InsertPlotHealthAssessment = typeof plotHealthAssessments.$inferInsert;
