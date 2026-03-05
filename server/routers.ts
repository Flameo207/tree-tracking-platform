import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createProject,
  getUserProjects,
  getProjectById,
  updateProject,
  createPlot,
  getProjectPlots,
  getPlotById,
  updatePlot,
  createTree,
  getPlotTrees,
  getTreeById,
  updateTree,
  getProjectTreeStats,
  createAlert,
  getPlotAlerts,
  getUserAlerts,
  markAlertAsRead,
  createRecommendation,
  getPlotRecommendations,
  deleteOldRecommendations
} from "./db";
import {
  detectClimateZone,
  recommendTreeSpecies,
  assessClimateRisks,
  calculateCarbonSequestration
} from "./ecologicalEngine";
import { storagePut } from "./storage";
import * as satelliteService from "./satelliteService";
import { seedTreeSpecies } from "./seedSpecies";
import { notificationService } from "./websocketService";
import {
  addProjectMember,
  updateMemberRole,
  removeProjectMember,
  getProjectMembers,
  checkProjectAccess,
  createProjectInvitation,
  acceptProjectInvitation,
  getPendingInvitations,
  getProjectActivityLog,
  getUserSharedProjects,
  logActivity
} from "./collaborationService";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ PROJECT PROCEDURES ============
  projects: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
        targetTreeCount: z.number().int().min(0).default(0)
      }))
      .mutation(async ({ ctx, input }) => {
        await createProject({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
          targetTreeCount: input.targetTreeCount
        });
        return { success: true };
      }),

    list: protectedProcedure
      .query(async ({ ctx }) => {
        return getUserProjects(ctx.user.id);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        return getProjectById(input.id);
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number().int(),
        name: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        status: z.enum(["planning", "active", "completed", "paused"]).optional(),
        targetTreeCount: z.number().int().min(0).optional()
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateProject(id, data);
        return { success: true };
      }),

    getStats: protectedProcedure
      .input(z.object({ projectId: z.number().int() }))
      .query(async ({ input }) => {
        const stats = await getProjectTreeStats(input.projectId);
        const project = await getProjectById(input.projectId);
        
        // Calculate carbon impact
        const plots = await getProjectPlots(input.projectId);
        let totalCarbon = 0;
        
        for (const plot of plots) {
          const trees = await getPlotTrees(plot.id);
          for (const tree of trees) {
            if (tree.status === 'surviving' && tree.carbonSequestration) {
              totalCarbon += Number(tree.carbonSequestration);
            }
          }
        }
        
        // Update project carbon impact
        if (project) {
          await updateProject(input.projectId, {
            totalCarbonImpact: totalCarbon.toFixed(2)
          });
        }
        
        return {
          ...stats,
          carbonImpact: totalCarbon,
          survivalRate: stats.totalPlanted > 0 
            ? ((stats.surviving / stats.totalPlanted) * 100).toFixed(1)
            : "0"
        };
      })
  }),

  // ============ PLOT PROCEDURES ============
  plots: router({
    create: protectedProcedure
      .input(z.object({
        projectId: z.number().int(),
        name: z.string().min(1).max(255),
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        landType: z.string().min(1).max(100),
        areaSize: z.number().optional()
      }))
      .mutation(async ({ input }) => {
        await createPlot({
          projectId: input.projectId,
          name: input.name,
          latitude: input.latitude.toString(),
          longitude: input.longitude.toString(),
          landType: input.landType,
          areaSize: input.areaSize?.toString()
        });
        return { success: true };
      }),

    list: protectedProcedure
      .input(z.object({ projectId: z.number().int() }))
      .query(async ({ input }) => {
        return getProjectPlots(input.projectId);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        return getPlotById(input.id);
      })
  }),

  // ============ SITE ANALYSIS PROCEDURES ============
  siteAnalysis: router({
    analyze: protectedProcedure
      .input(z.object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        landType: z.string().min(1)
      }))
      .mutation(async ({ input }) => {
        const climateProfile = detectClimateZone(
          input.latitude,
          input.longitude,
          input.landType
        );
        
        const recommendations = recommendTreeSpecies(climateProfile, input.landType);
        const risks = assessClimateRisks(climateProfile);
        
        return {
          climateProfile,
          recommendations,
          risks
        };
      }),

    generateRecommendations: protectedProcedure
      .input(z.object({ plotId: z.number().int() }))
      .mutation(async ({ input }) => {
        const plot = await getPlotById(input.plotId);
        if (!plot) {
          throw new Error("Plot not found");
        }
        
        const climateProfile = detectClimateZone(
          Number(plot.latitude),
          Number(plot.longitude),
          plot.landType
        );
        
        // Update plot with climate data
        await updatePlot(input.plotId, {
          climateZone: climateProfile.climateZone,
          rainfall: climateProfile.rainfall.toFixed(2),
          temperature: climateProfile.temperature.toFixed(2),
          soilType: climateProfile.soilType
        });
        
        const recommendations = recommendTreeSpecies(climateProfile, plot.landType);
        
        // Delete old recommendations and create new ones
        await deleteOldRecommendations(input.plotId);
        
        for (const rec of recommendations) {
          await createRecommendation({
            plotId: input.plotId,
            species: rec.species,
            commonName: rec.commonName,
            survivalScore: rec.survivalScore.toString(),
            reasoning: rec.reasoning,
            carbonPotential: rec.carbonPotential.toString(),
            growthRate: rec.growthRate,
            waterRequirement: rec.waterRequirement
          });
        }
        
        return {
          climateProfile,
          recommendations
        };
      }),

    getRecommendations: protectedProcedure
      .input(z.object({ plotId: z.number().int() }))
      .query(async ({ input }) => {
        return getPlotRecommendations(input.plotId);
      })
  }),

  // ============ TREE PROCEDURES ============
  trees: router({
    register: protectedProcedure
      .input(z.object({
        plotId: z.number().int(),
        species: z.string().min(1).max(255),
        commonName: z.string().optional(),
        plantedDate: z.date(),
        photoBase64: z.string().optional(),
        photoMimeType: z.string().optional(),
        survivalProbability: z.number().optional(),
        notes: z.string().optional()
      }))
      .mutation(async ({ input }) => {
        let photoUrl: string | undefined;
        let photoKey: string | undefined;
        
        // Handle photo upload if provided
        if (input.photoBase64 && input.photoMimeType) {
          const buffer = Buffer.from(input.photoBase64, 'base64');
          const timestamp = Date.now();
          const randomSuffix = Math.random().toString(36).substring(7);
          const extension = input.photoMimeType.split('/')[1] || 'jpg';
          photoKey = `trees/${timestamp}-${randomSuffix}.${extension}`;
          
          const result = await storagePut(photoKey, buffer, input.photoMimeType);
          photoUrl = result.url;
        }
        
        // Get plot climate data for carbon calculation
        const plot = await getPlotById(input.plotId);
        const climateZone = plot?.climateZone || "Temperate";
        const carbonSequestration = calculateCarbonSequestration(input.species, 1, climateZone);
        
        await createTree({
          plotId: input.plotId,
          species: input.species,
          commonName: input.commonName,
          plantedDate: input.plantedDate,
          photoUrl,
          photoKey,
          survivalProbability: input.survivalProbability?.toString(),
          carbonSequestration: carbonSequestration.toFixed(2),
          notes: input.notes
        });
        
        return { success: true };
      }),

    list: protectedProcedure
      .input(z.object({ plotId: z.number().int() }))
      .query(async ({ input }) => {
        return getPlotTrees(input.plotId);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        return getTreeById(input.id);
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number().int(),
        status: z.enum(["planted", "surviving", "dead", "unknown"])
      }))
      .mutation(async ({ input }) => {
        await updateTree(input.id, { status: input.status });
        return { success: true };
      })
  }),

  // ============ ALERT PROCEDURES ============
  // ============ ADMIN PROCEDURES ============
  admin: router({
    seedTreeSpecies: protectedProcedure
      .mutation(async ({ ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Only admins can seed data");
        }
        return seedTreeSpecies();
      })
  }),

  alerts: router({
    create: protectedProcedure
      .input(z.object({
        plotId: z.number().int(),
        alertType: z.enum(["heat_risk", "water_stress", "frost_warning", "pest_risk", "disease_risk"]),
        severity: z.enum(["low", "medium", "high", "critical"]),
        title: z.string().min(1).max(255),
        message: z.string().min(1),
        validUntil: z.date().optional()
      }))
      .mutation(async ({ input }) => {
        await createAlert(input);
        return { success: true };
      }),

    listByPlot: protectedProcedure
      .input(z.object({ plotId: z.number().int() }))
      .query(async ({ input }) => {
        return getPlotAlerts(input.plotId);
      }),

    listForUser: protectedProcedure
      .query(async ({ ctx }) => {
        return getUserAlerts(ctx.user.id);
      }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input }) => {
        await markAlertAsRead(input.id);
        return { success: true };
      }),

    generateForPlot: protectedProcedure
      .input(z.object({ plotId: z.number().int() }))
      .mutation(async ({ input }) => {
        const plot = await getPlotById(input.plotId);
        if (!plot) {
          throw new Error("Plot not found");
        }
        
        const climateProfile = detectClimateZone(
          Number(plot.latitude),
          Number(plot.longitude),
          plot.landType
        );
        
        const risks = assessClimateRisks(climateProfile);
        
        // Create alerts for detected risks
        for (const risk of risks) {
          await createAlert({
            plotId: input.plotId,
            alertType: risk.alertType,
            severity: risk.severity,
            title: risk.title,
            message: risk.message
          });
        }
        
            return { success: true, alertsCreated: risks.length };
      })
  }),

  // ============ TEAM COLLABORATION ============
  collaboration: router({
    getMembers: protectedProcedure
      .input(z.object({ projectId: z.number().int() }))
      .query(async ({ input, ctx }) => {
        const access = await checkProjectAccess(input.projectId, ctx.user.id);
        if (!access.hasAccess) throw new Error("Access denied");
        return getProjectMembers(input.projectId);
      }),

    getActivityLog: protectedProcedure
      .input(z.object({ projectId: z.number().int() }))
      .query(async ({ input, ctx }) => {
        const access = await checkProjectAccess(input.projectId, ctx.user.id);
        if (!access.hasAccess) throw new Error("Access denied");
        return getProjectActivityLog(input.projectId);
      }),

    getSharedProjects: protectedProcedure
      .query(async ({ ctx }) => {
        return getUserSharedProjects(ctx.user.id);
      }),

    inviteMember: protectedProcedure
      .input(z.object({
        projectId: z.number().int(),
        email: z.string().email(),
        role: z.enum(["member", "viewer"])
      }))
      .mutation(async ({ input, ctx }) => {
        const access = await checkProjectAccess(input.projectId, ctx.user.id);
        if (!access.hasAccess) throw new Error("Access denied");
        return createProjectInvitation({
          projectId: input.projectId,
          email: input.email,
          role: input.role,
          invitedBy: ctx.user.id
        });
      }),

    updateMemberRole: protectedProcedure
      .input(z.object({
        projectId: z.number().int(),
        userId: z.number().int(),
        role: z.enum(["admin", "member", "viewer"])
      }))
      .mutation(async ({ input, ctx }) => {
        const access = await checkProjectAccess(input.projectId, ctx.user.id);
        if (!access.hasAccess) throw new Error("Access denied");
        return updateMemberRole(input.projectId, input.userId, input.role);
      }),

    removeMember: protectedProcedure
      .input(z.object({
        projectId: z.number().int(),
        userId: z.number().int()
      }))
      .mutation(async ({ input, ctx }) => {
        const access = await checkProjectAccess(input.projectId, ctx.user.id);
        if (!access.hasAccess) throw new Error("Access denied");
        return removeProjectMember(input.projectId, input.userId);
      })
  })
});
export type AppRouter = typeof appRouter;
