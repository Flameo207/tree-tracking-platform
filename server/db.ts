import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  projects, InsertProject,
  plots, InsertPlot,
  trees, InsertTree,
  alerts, InsertAlert,
  recommendations, InsertRecommendation,
  treeSpecies, InsertTreeSpecies,
  satelliteImagery, InsertSatelliteImagery,
  plotHealthAssessments, InsertPlotHealthAssessment
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ PROJECT QUERIES ============

export async function createProject(data: InsertProject) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(projects).values(data);
  return result;
}

export async function getUserProjects(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt));
}

export async function getProjectById(projectId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  return result[0];
}

export async function updateProject(projectId: number, data: Partial<InsertProject>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(projects).set(data).where(eq(projects.id, projectId));
}

// ============ PLOT QUERIES ============

export async function createPlot(data: InsertPlot) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(plots).values(data);
  return result;
}

export async function getProjectPlots(projectId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(plots).where(eq(plots.projectId, projectId)).orderBy(desc(plots.createdAt));
}

export async function getPlotById(plotId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(plots).where(eq(plots.id, plotId)).limit(1);
  return result[0];
}

export async function updatePlot(plotId: number, data: Partial<InsertPlot>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(plots).set(data).where(eq(plots.id, plotId));
}

// ============ TREE QUERIES ============

export async function createTree(data: InsertTree) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(trees).values(data);
  return result;
}

export async function getPlotTrees(plotId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(trees).where(eq(trees.plotId, plotId)).orderBy(desc(trees.plantedDate));
}

export async function getTreeById(treeId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(trees).where(eq(trees.id, treeId)).limit(1);
  return result[0];
}

export async function updateTree(treeId: number, data: Partial<InsertTree>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(trees).set(data).where(eq(trees.id, treeId));
}

export async function getProjectTreeStats(projectId: number) {
  const db = await getDb();
  if (!db) return { totalPlanted: 0, surviving: 0, dead: 0 };
  
  const projectPlotIds = await db.select({ id: plots.id })
    .from(plots)
    .where(eq(plots.projectId, projectId));
  
  if (projectPlotIds.length === 0) {
    return { totalPlanted: 0, surviving: 0, dead: 0 };
  }
  
  const plotIds = projectPlotIds.map(p => p.id);
  
  const stats = await db.select({
    status: trees.status,
    count: sql<number>`count(*)`.as('count')
  })
  .from(trees)
  .where(sql`${trees.plotId} IN (${sql.join(plotIds.map(id => sql`${id}`), sql`, `)})`)
  .groupBy(trees.status);
  
  const result = {
    totalPlanted: 0,
    surviving: 0,
    dead: 0
  };
  
  stats.forEach(stat => {
    const count = Number(stat.count);
    result.totalPlanted += count;
    if (stat.status === 'surviving') result.surviving += count;
    if (stat.status === 'dead') result.dead += count;
  });
  
  return result;
}

// ============ ALERT QUERIES ============

export async function createAlert(data: InsertAlert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(alerts).values(data);
  return result;
}

export async function getPlotAlerts(plotId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(alerts).where(eq(alerts.plotId, plotId)).orderBy(desc(alerts.createdAt));
}

export async function getUserAlerts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  // Get all plots for user's projects
  const userProjects = await getUserProjects(userId);
  if (userProjects.length === 0) return [];
  
  const projectIds = userProjects.map(p => p.id);
  
  const userPlots = await db.select({ id: plots.id })
    .from(plots)
    .where(sql`${plots.projectId} IN (${sql.join(projectIds.map(id => sql`${id}`), sql`, `)})`);
  
  if (userPlots.length === 0) return [];
  
  const plotIds = userPlots.map(p => p.id);
  
  return db.select().from(alerts)
    .where(sql`${alerts.plotId} IN (${sql.join(plotIds.map(id => sql`${id}`), sql`, `)})`)
    .orderBy(desc(alerts.createdAt))
    .limit(50);
}

export async function markAlertAsRead(alertId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(alerts).set({ isRead: true }).where(eq(alerts.id, alertId));
}

// ============ RECOMMENDATION QUERIES ============

export async function createRecommendation(data: InsertRecommendation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(recommendations).values(data);
  return result;
}

export async function getPlotRecommendations(plotId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(recommendations)
    .where(eq(recommendations.plotId, plotId))
    .orderBy(desc(recommendations.survivalScore))
    .limit(3);
}

export async function deleteOldRecommendations(plotId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(recommendations).where(eq(recommendations.plotId, plotId));
}
