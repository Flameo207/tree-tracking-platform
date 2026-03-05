import { getDb } from "./db";
import { projectMembers, projectInvitations, activityLogs, projects, users } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";

/**
 * Team collaboration service for managing project sharing, roles, and activity tracking
 */

/**
 * Add a team member to a project
 */
export async function addProjectMember(
  projectId: number,
  userId: number,
  role: "admin" | "member" | "viewer",
  invitedBy: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(projectMembers).values({
    projectId,
    userId,
    role,
    invitedBy,
  });

  // Log the activity
  await logActivity(projectId, invitedBy, "member_added", "project", projectId, {
    newMemberId: userId,
    role,
  });

  return result;
}

/**
 * Update a team member's role
 */
export async function updateMemberRole(
  projectId: number,
  userId: number,
  newRole: "admin" | "member" | "viewer",
  changedBy: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .update(projectMembers)
    .set({ role: newRole })
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));

  // Log the activity
  await logActivity(projectId, changedBy, "member_role_updated", "project", projectId, {
    memberId: userId,
    newRole,
  });

  return result;
}

/**
 * Remove a team member from a project
 */
export async function removeProjectMember(projectId: number, userId: number, removedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .delete(projectMembers)
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));

  // Log the activity
  await logActivity(projectId, removedBy, "member_removed", "project", projectId, {
    removedMemberId: userId,
  });

  return result;
}

/**
 * Get all members of a project
 */
export async function getProjectMembers(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select({
      id: projectMembers.id,
      userId: projectMembers.userId,
      role: projectMembers.role,
      joinedAt: projectMembers.joinedAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(projectMembers)
    .innerJoin(users, eq(projectMembers.userId, users.id))
    .where(eq(projectMembers.projectId, projectId));
}

/**
 * Check if user has permission for a project
 */
export async function checkProjectAccess(projectId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if user is the project owner
  const project = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);

  if (project.length > 0 && project[0].userId === userId) {
    return { hasAccess: true, role: "admin" };
  }

  // Check if user is a team member
  const member = await db
    .select()
    .from(projectMembers)
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)))
    .limit(1);

  if (member.length > 0) {
    return { hasAccess: true, role: member[0].role };
  }

  return { hasAccess: false, role: null };
}

/**
 * Create a project invitation
 */
export async function createProjectInvitation(
  projectId: number,
  email: string,
  role: "admin" | "member" | "viewer",
  invitedBy: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const inviteToken = nanoid(32);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const result = await db.insert(projectInvitations).values({
    projectId,
    email,
    role,
    invitedBy,
    inviteToken,
    expiresAt,
  });

  // Log the activity
  await logActivity(projectId, invitedBy, "invitation_sent", "project", projectId, {
    invitedEmail: email,
    role,
  });

  return { inviteToken, expiresAt };
}

/**
 * Accept a project invitation
 */
export async function acceptProjectInvitation(inviteToken: string, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get the invitation
  const invitation = await db
    .select()
    .from(projectInvitations)
    .where(eq(projectInvitations.inviteToken, inviteToken))
    .limit(1);

  if (invitation.length === 0) {
    throw new Error("Invitation not found");
  }

  const inv = invitation[0];

  // Check if expired
  if (new Date() > inv.expiresAt) {
    throw new Error("Invitation has expired");
  }

  // Add user as project member
  await addProjectMember(inv.projectId, userId, inv.role, inv.invitedBy);

  // Update invitation status
  await db
    .update(projectInvitations)
    .set({ status: "accepted" })
    .where(eq(projectInvitations.id, inv.id));

  return { projectId: inv.projectId, role: inv.role };
}

/**
 * Get pending invitations for a user
 */
export async function getPendingInvitations(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select({
      id: projectInvitations.id,
      projectId: projectInvitations.projectId,
      email: projectInvitations.email,
      role: projectInvitations.role,
      inviteToken: projectInvitations.inviteToken,
      projectName: projects.name,
    })
    .from(projectInvitations)
    .innerJoin(projects, eq(projectInvitations.projectId, projects.id))
    .where(
      and(
        eq(projectInvitations.email, email),
        eq(projectInvitations.status, "pending")
      )
    );
}

/**
 * Log an activity
 */
export async function logActivity(
  projectId: number,
  userId: number,
  action: string,
  entityType: string,
  entityId: number,
  changes?: Record<string, unknown>
) {
  const db = await getDb();
  if (!db) {
    console.warn("Database not available for activity logging");
    return;
  }

  try {
    await db.insert(activityLogs).values({
      projectId,
      userId,
      action,
      entityType,
      entityId,
      changes: changes ? JSON.stringify(changes) : null,
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}

/**
 * Get activity log for a project
 */
export async function getProjectActivityLog(projectId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select({
      id: activityLogs.id,
      action: activityLogs.action,
      entityType: activityLogs.entityType,
      description: activityLogs.description,
      timestamp: activityLogs.timestamp,
      userName: users.name,
      userEmail: users.email,
      changes: activityLogs.changes,
    })
    .from(activityLogs)
    .innerJoin(users, eq(activityLogs.userId, users.id))
    .where(eq(activityLogs.projectId, projectId))
    .orderBy((t) => t.timestamp)
    .limit(limit);
}

/**
 * Get projects shared with a user
 */
export async function getUserSharedProjects(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select({
      id: projects.id,
      name: projects.name,
      description: projects.description,
      status: projects.status,
      targetTreeCount: projects.targetTreeCount,
      role: projectMembers.role,
      ownerName: users.name,
    })
    .from(projectMembers)
    .innerJoin(projects, eq(projectMembers.projectId, projects.id))
    .innerJoin(users, eq(projects.userId, users.id))
    .where(eq(projectMembers.userId, userId));
}
