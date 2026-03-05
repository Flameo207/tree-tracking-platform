import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("tRPC Routers", () => {
  describe("auth router", () => {
    it("should return current user with auth.me", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.me();

      expect(result).toBeDefined();
      expect(result?.id).toBe(1);
      expect(result?.email).toBe("test1@example.com");
    });

    it("should return null for unauthenticated user", async () => {
      const ctx: TrpcContext = {
        user: null,
        req: { protocol: "https", headers: {} } as TrpcContext["req"],
        res: { clearCookie: () => {} } as TrpcContext["res"],
      };
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.me();

      expect(result).toBeNull();
    });
  });

  describe("siteAnalysis router", () => {
    it("should analyze site and return climate profile", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.siteAnalysis.analyze({
        latitude: 40.7128,
        longitude: -74.0060,
        landType: "urban"
      });

      expect(result.climateProfile).toBeDefined();
      expect(result.climateProfile.climateZone).toBe("Temperate");
      expect(result.climateProfile.rainfall).toBeGreaterThan(0);
      expect(result.climateProfile.temperature).toBeGreaterThan(0);
      expect(result.climateProfile.soilType).toBeTruthy();
    });

    it("should return tree recommendations with analysis", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.siteAnalysis.analyze({
        latitude: 5,
        longitude: 100,
        landType: "forest"
      });

      expect(result.recommendations).toBeDefined();
      expect(result.recommendations).toHaveLength(3);
      
      result.recommendations.forEach(rec => {
        expect(rec.species).toBeTruthy();
        expect(rec.commonName).toBeTruthy();
        expect(rec.survivalScore).toBeGreaterThan(0);
        expect(rec.survivalScore).toBeLessThanOrEqual(100);
        expect(rec.reasoning).toBeTruthy();
        expect(rec.carbonPotential).toBeGreaterThan(0);
      });
    });

    it("should assess climate risks", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.siteAnalysis.analyze({
        latitude: 10,
        longitude: 80,
        landType: "agricultural"
      });

      expect(result.risks).toBeDefined();
      expect(Array.isArray(result.risks)).toBe(true);
      
      if (result.risks.length > 0) {
        result.risks.forEach(risk => {
          expect(risk.alertType).toMatch(/heat_risk|water_stress|frost_warning|pest_risk|disease_risk/);
          expect(risk.severity).toMatch(/low|medium|high|critical/);
          expect(risk.title).toBeTruthy();
          expect(risk.message).toBeTruthy();
        });
      }
    });

    it("should handle extreme latitude coordinates", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.siteAnalysis.analyze({
        latitude: 75,
        longitude: 0,
        landType: "grassland"
      });

      expect(result.climateProfile.climateZone).toBe("Arctic");
      expect(result.recommendations).toHaveLength(3);
    });

    it("should handle southern hemisphere coordinates", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.siteAnalysis.analyze({
        latitude: -33.8688,
        longitude: 151.2093,
        landType: "urban"
      });

      expect(result.climateProfile).toBeDefined();
      expect(result.climateProfile.climateZone).toBe("Subtropical");
    });
  });

  describe("projects router", () => {
    it("should create a new project", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.projects.create({
        name: "Test Reforestation Project",
        description: "A test project for unit testing",
        targetTreeCount: 100
      });

      expect(result.success).toBe(true);
    });

    it("should require authentication for project creation", async () => {
      const ctx: TrpcContext = {
        user: null,
        req: { protocol: "https", headers: {} } as TrpcContext["req"],
        res: { clearCookie: () => {} } as TrpcContext["res"],
      };
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.projects.create({
          name: "Test Project",
          targetTreeCount: 50
        })
      ).rejects.toThrow();
    });

    it("should validate project name", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.projects.create({
          name: "",
          targetTreeCount: 50
        })
      ).rejects.toThrow();
    });

    it("should list user projects", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.projects.list();

      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("plots router", () => {
    it("should validate latitude range", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.plots.create({
          projectId: 1,
          name: "Test Plot",
          latitude: 95, // Invalid
          longitude: 0,
          landType: "forest"
        })
      ).rejects.toThrow();
    });

    it("should validate longitude range", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.plots.create({
          projectId: 1,
          name: "Test Plot",
          latitude: 0,
          longitude: 200, // Invalid
          landType: "forest"
        })
      ).rejects.toThrow();
    });

    it("should require authentication for plot creation", async () => {
      const ctx: TrpcContext = {
        user: null,
        req: { protocol: "https", headers: {} } as TrpcContext["req"],
        res: { clearCookie: () => {} } as TrpcContext["res"],
      };
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.plots.create({
          projectId: 1,
          name: "Test Plot",
          latitude: 40,
          longitude: -74,
          landType: "forest"
        })
      ).rejects.toThrow();
    });
  });

  describe("trees router", () => {
    it("should validate species name", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.trees.register({
          plotId: 1,
          species: "",
          plantedDate: new Date()
        })
      ).rejects.toThrow();
    });

    it("should accept valid tree registration with correct input format", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      // Validates that the input schema accepts correct data format
      // Note: Will succeed at validation level even with non-existent plotId
      const result = await caller.trees.register({
        plotId: 999999, // Non-existent plot but valid format
        species: "Quercus robur",
        commonName: "English Oak",
        plantedDate: new Date(),
        notes: "Test tree"
      });
      
      expect(result.success).toBe(true);
    });

    it("should validate tree status enum", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.trees.updateStatus({
          id: 1,
          status: "invalid" as any
        })
      ).rejects.toThrow();
    });

    it("should accept valid status values", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const validStatuses = ["planted", "surviving", "dead", "unknown"];
      
      for (const status of validStatuses) {
        // Validates that the input schema accepts valid status values
        const result = await caller.trees.updateStatus({
          id: 999999,
          status: status as any
        });
        
        expect(result.success).toBe(true);
      }
    });
  });

  describe("alerts router", () => {
    it("should validate alert type enum", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.alerts.create({
          plotId: 1,
          alertType: "invalid_type" as any,
          severity: "high",
          title: "Test Alert",
          message: "Test message"
        })
      ).rejects.toThrow();
    });

    it("should validate severity enum", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.alerts.create({
          plotId: 1,
          alertType: "heat_risk",
          severity: "extreme" as any,
          title: "Test Alert",
          message: "Test message"
        })
      ).rejects.toThrow();
    });

    it("should require authentication for listing alerts", async () => {
      const ctx: TrpcContext = {
        user: null,
        req: { protocol: "https", headers: {} } as TrpcContext["req"],
        res: { clearCookie: () => {} } as TrpcContext["res"],
      };
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.alerts.listForUser()
      ).rejects.toThrow();
    });

    it("should list user alerts when authenticated", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.alerts.listForUser();

      expect(Array.isArray(result)).toBe(true);
    });
  });
});
