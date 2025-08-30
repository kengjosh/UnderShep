import { eq, and, desc } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  institutions,
  communities,
  subgroups,
  memberships,
  dailyLogs,
  questions,
  meetings,
  disciplineTemplates,
  guidancePanels,
  userDisciplineTargets,
  auditLogs,
  type User,
  type InsertUser,
  type Institution,
  type InsertInstitution,
  type Community,
  type InsertCommunity,
  type Subgroup,
  type InsertSubgroup,
  type Membership,
  type InsertMembership,
  type DailyLog,
  type InsertDailyLog,
  type Question,
  type InsertQuestion,
  type Meeting,
  type InsertMeeting,
  type UserDisciplineTarget,
  type InsertUserDisciplineTarget,
} from "@shared/schema";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  sessionStore: any;
  
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Institution methods
  createInstitution(institution: InsertInstitution): Promise<Institution>;
  getInstitution(id: string): Promise<Institution | undefined>;
  
  // Community methods
  createCommunity(community: InsertCommunity): Promise<Community>;
  getCommunity(id: string): Promise<Community | undefined>;
  getCommunityById(id: string): Promise<Community | undefined>;
  getCommunitiesByInstitution(institutionId: string): Promise<Community[]>;
  updateCommunity(id: string, updates: Partial<Pick<Community, 'name' | 'description'>>): Promise<Community>;
  toggleCommunityProgressLock(id: string): Promise<Community>;
  
  // Subgroup methods
  createSubgroup(subgroup: InsertSubgroup): Promise<Subgroup>;
  getSubgroup(id: string): Promise<Subgroup | undefined>;
  getSubgroupsByCommunity(communityId: string): Promise<Subgroup[]>;
  
  // Membership methods
  createMembership(membership: InsertMembership): Promise<Membership>;
  getUserMemberships(userId: string): Promise<Membership[]>;
  getCommunityMemberships(communityId: string): Promise<Membership[]>;
  getCommunityMembers(communityId: string): Promise<Array<{ id: string; email: string; displayName: string; role: string }>>;
  getUserMembershipInCommunity(userId: string, communityId: string): Promise<Membership | undefined>;
  
  // Daily log methods
  createOrUpdateDailyLog(dailyLog: InsertDailyLog): Promise<DailyLog>;
  getDailyLog(userId: string, communityId: string, month: number, year: number): Promise<DailyLog | undefined>;
  
  // User discipline targets methods
  createOrUpdateUserDisciplineTargets(targets: InsertUserDisciplineTarget): Promise<UserDisciplineTarget>;
  getUserDisciplineTargets(userId: string, communityId?: string): Promise<UserDisciplineTarget | undefined>;
  
  // Admin methods
  updateUserRole(userId: string, role: string): Promise<Membership | undefined>;
  getExportData(): Promise<any>;
  
  // Question methods
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestionsByCommander(commanderId: string): Promise<Question[]>;
  getQuestionsByUser(userId: string): Promise<Question[]>;
  updateQuestion(id: string, updates: Partial<Question>): Promise<Question | undefined>;
  
  // Meeting methods
  createMeeting(meeting: InsertMeeting): Promise<Meeting>;
  getMeetingsByCommander(commanderId: string): Promise<Meeting[]>;
  getMeetingsByMember(memberId: string): Promise<Meeting[]>;
  
  // Discipline template methods
  getDisciplineTemplatesByCommunity(communityId: string): Promise<any[]>;
  
  // Guidance panel methods
  getGuidancePanelByCommunity(communityId: string): Promise<any | undefined>;
  
  // Audit methods
  createAuditLog(log: any): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        email: insertUser.email,
        passwordHash: insertUser.password,
        displayName: insertUser.displayName,
      })
      .returning();
    return user;
  }

  async createInstitution(insertInstitution: InsertInstitution): Promise<Institution> {
    const [institution] = await db
      .insert(institutions)
      .values(insertInstitution)
      .returning();
    return institution;
  }

  async getInstitution(id: string): Promise<Institution | undefined> {
    const [institution] = await db.select().from(institutions).where(eq(institutions.id, id));
    return institution || undefined;
  }

  async createCommunity(insertCommunity: InsertCommunity): Promise<Community> {
    const [community] = await db
      .insert(communities)
      .values(insertCommunity)
      .returning();
    return community;
  }

  async getCommunity(id: string): Promise<Community | undefined> {
    const [community] = await db.select().from(communities).where(eq(communities.id, id));
    return community || undefined;
  }

  async getCommunityById(id: string): Promise<Community | undefined> {
    const [community] = await db.select().from(communities).where(eq(communities.id, id));
    return community || undefined;
  }

  async getCommunitiesByInstitution(institutionId: string): Promise<Community[]> {
    return await db.select().from(communities).where(eq(communities.institutionId, institutionId));
  }

  async updateCommunity(id: string, updates: Partial<Pick<Community, 'name' | 'description'>>): Promise<Community> {
    const [updated] = await db
      .update(communities)
      .set(updates)
      .where(eq(communities.id, id))
      .returning();
    
    if (!updated) {
      throw new Error("Community not found");
    }
    
    return updated;
  }

  async toggleCommunityProgressLock(id: string): Promise<Community> {
    // First get the current state
    const current = await this.getCommunityById(id);
    if (!current) {
      throw new Error("Community not found");
    }

    // Toggle the lock state
    const [updated] = await db
      .update(communities)
      .set({
        isProgressLocked: !current.isProgressLocked,
      })
      .where(eq(communities.id, id))
      .returning();
    
    return updated;
  }

  async createSubgroup(insertSubgroup: InsertSubgroup): Promise<Subgroup> {
    const [subgroup] = await db
      .insert(subgroups)
      .values(insertSubgroup)
      .returning();
    return subgroup;
  }

  async getSubgroup(id: string): Promise<Subgroup | undefined> {
    const [subgroup] = await db.select().from(subgroups).where(eq(subgroups.id, id));
    return subgroup || undefined;
  }

  async getSubgroupsByCommunity(communityId: string): Promise<Subgroup[]> {
    return await db.select().from(subgroups).where(eq(subgroups.communityId, communityId));
  }

  async createMembership(insertMembership: InsertMembership): Promise<Membership> {
    const [membership] = await db
      .insert(memberships)
      .values(insertMembership)
      .returning();
    return membership;
  }

  async getUserMemberships(userId: string): Promise<any[]> {
    const result = await db
      .select({
        id: memberships.id,
        userId: memberships.userId,
        communityId: memberships.communityId,
        role: memberships.role,
        subgroupId: memberships.subgroupId,
        createdAt: memberships.createdAt,
        community: {
          id: communities.id,
          name: communities.name,
          description: communities.description,
          isPrivate: communities.isPrivate,
          isProgressLocked: communities.isProgressLocked,
        }
      })
      .from(memberships)
      .leftJoin(communities, eq(memberships.communityId, communities.id))
      .where(eq(memberships.userId, userId));
    
    return result;
  }

  async getCommunityMemberships(communityId: string): Promise<Membership[]> {
    return await db.select().from(memberships).where(eq(memberships.communityId, communityId));
  }

  async getCommunityMembers(communityId: string): Promise<Array<{ id: string; email: string; displayName: string; role: string }>> {
    const result = await db
      .select({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: memberships.role,
      })
      .from(memberships)
      .innerJoin(users, eq(memberships.userId, users.id))
      .where(eq(memberships.communityId, communityId));
    
    return result;
  }

  async getUserMembershipInCommunity(userId: string, communityId: string): Promise<Membership | undefined> {
    const [membership] = await db
      .select()
      .from(memberships)
      .where(
        and(
          eq(memberships.userId, userId),
          eq(memberships.communityId, communityId)
        )
      );
    return membership || undefined;
  }

  async createOrUpdateDailyLog(insertDailyLog: InsertDailyLog): Promise<DailyLog> {
    const existing = await this.getDailyLog(
      insertDailyLog.userId, 
      insertDailyLog.communityId, 
      insertDailyLog.month, 
      insertDailyLog.year
    );

    if (existing) {
      const [updated] = await db
        .update(dailyLogs)
        .set({
          entries: insertDailyLog.entries,
          dayStatus: insertDailyLog.dayStatus,
          updatedAt: new Date(),
        })
        .where(eq(dailyLogs.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(dailyLogs)
        .values(insertDailyLog)
        .returning();
      return created;
    }
  }

  async getDailyLog(userId: string, communityId: string, month: number, year: number): Promise<DailyLog | undefined> {
    const [log] = await db
      .select()
      .from(dailyLogs)
      .where(
        and(
          eq(dailyLogs.userId, userId),
          eq(dailyLogs.communityId, communityId),
          eq(dailyLogs.month, month),
          eq(dailyLogs.year, year)
        )
      );
    return log || undefined;
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const [question] = await db
      .insert(questions)
      .values(insertQuestion)
      .returning();
    return question;
  }

  async getQuestionsByCommander(commanderId: string): Promise<Question[]> {
    return await db
      .select()
      .from(questions)
      .where(eq(questions.toCommanderId, commanderId))
      .orderBy(desc(questions.createdAt));
  }

  async getQuestionsByUser(userId: string): Promise<Question[]> {
    return await db
      .select()
      .from(questions)
      .where(eq(questions.fromUserId, userId))
      .orderBy(desc(questions.createdAt));
  }

  async updateQuestion(id: string, updates: Partial<Question>): Promise<Question | undefined> {
    const [updated] = await db
      .update(questions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(questions.id, id))
      .returning();
    return updated || undefined;
  }

  async createMeeting(insertMeeting: InsertMeeting): Promise<Meeting> {
    const [meeting] = await db
      .insert(meetings)
      .values(insertMeeting)
      .returning();
    return meeting;
  }

  async getMeetingsByCommander(commanderId: string): Promise<Meeting[]> {
    return await db
      .select()
      .from(meetings)
      .where(eq(meetings.commanderId, commanderId))
      .orderBy(desc(meetings.startsAt));
  }

  async getMeetingsByMember(memberId: string): Promise<Meeting[]> {
    return await db
      .select()
      .from(meetings)
      .where(eq(meetings.memberId, memberId))
      .orderBy(desc(meetings.startsAt));
  }

  async getDisciplineTemplatesByCommunity(communityId: string): Promise<any[]> {
    return await db
      .select()
      .from(disciplineTemplates)
      .where(eq(disciplineTemplates.communityId, communityId))
      .orderBy(disciplineTemplates.order);
  }

  async getGuidancePanelByCommunity(communityId: string): Promise<any | undefined> {
    const [panel] = await db
      .select()
      .from(guidancePanels)
      .where(eq(guidancePanels.communityId, communityId));
    return panel || undefined;
  }

  async createAuditLog(log: any): Promise<void> {
    await db.insert(auditLogs).values(log);
  }

  async createOrUpdateUserDisciplineTargets(insertTargets: InsertUserDisciplineTarget): Promise<UserDisciplineTarget> {
    const existing = await this.getUserDisciplineTargets(insertTargets.userId, insertTargets.communityId);

    if (existing) {
      const [updated] = await db
        .update(userDisciplineTargets)
        .set({
          ...insertTargets,
          updatedAt: new Date(),
        })
        .where(eq(userDisciplineTargets.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userDisciplineTargets)
        .values(insertTargets)
        .returning();
      return created;
    }
  }

  async getUserDisciplineTargets(userId: string, communityId: string): Promise<UserDisciplineTarget | undefined> {
    const [targets] = await db
      .select()
      .from(userDisciplineTargets)
      .where(
        and(
          eq(userDisciplineTargets.userId, userId),
          eq(userDisciplineTargets.communityId, communityId)
        )
      );
    return targets || undefined;
  }

  async updateUserRole(userId: string, role: string): Promise<Membership | undefined> {
    const [updated] = await db
      .update(memberships)
      .set({ 
        role: role as any
      })
      .where(eq(memberships.userId, userId))
      .returning();
    return updated || undefined;
  }

  async getExportData(): Promise<any> {
    // Get all users with their roles and discipline targets
    const exportData = await db
      .select({
        displayName: users.displayName,
        email: users.email,
        role: memberships.role,
        bibleReading: userDisciplineTargets.bibleReading,
        fasting: userDisciplineTargets.fasting,
        morningIntimacy: userDisciplineTargets.morningIntimacy,
        midnightPrayer: userDisciplineTargets.midnightPrayer,
        meditation: userDisciplineTargets.meditation,
      })
      .from(users)
      .leftJoin(memberships, eq(users.id, memberships.userId))
      .leftJoin(userDisciplineTargets, eq(users.id, userDisciplineTargets.userId))
      .orderBy(users.displayName);

    return exportData;
  }
}

export const storage = new DatabaseStorage();
