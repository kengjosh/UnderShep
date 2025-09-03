import { eq, and, desc, sql } from "drizzle-orm";
import { db } from "./db";
export { db };
import {
  users,
  institutions,
  communities,
  subgroups,
  memberships,
  dailyLogs,
  questions,
  meetings,
  memberApplications,
  commanderAvailability,
  disciplineTemplates,
  guidancePanels,
  userDisciplineTargets,
  auditLogs,
  pushSubscriptions,
  inviteCodes,
  calendarLocks,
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
  type CommanderAvailability,
  type InsertCommanderAvailability,
  type UserDisciplineTarget,
  type InsertUserDisciplineTarget,
  type InviteCode,
  type InsertInviteCode,
  type MemberApplication,
  type InsertMemberApplication,
  type CalendarLock,
  type InsertCalendarLock,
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
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  getUnclaimedUsers(): Promise<Array<{ id: string; displayName: string; dailyLogCount: number }>>;
  claimImportedUser(realUserId: string, importedUserId: string): Promise<void>;
  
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
  updateSubgroupCommander(subgroupId: string, commanderId: string): Promise<Subgroup | undefined>;
  assignMemberToSubgroup(userId: string, subgroupId: string | null): Promise<void>;
  getSubgroupMembers(subgroupId: string): Promise<any[]>;
  
  // Membership methods
  createMembership(membership: InsertMembership): Promise<Membership>;
  getUserMemberships(userId: string): Promise<Membership[]>;
  getCommunityMemberships(communityId: string): Promise<Membership[]>;
  getCommunityMembers(communityId: string): Promise<Array<{ id: string; email: string; displayName: string; roles: string[] }>>;
  getUserMembershipInCommunity(userId: string, communityId: string): Promise<Membership | undefined>;
  
  // Daily log methods
  createOrUpdateDailyLog(dailyLog: InsertDailyLog): Promise<DailyLog>;
  getDailyLog(userId: string, communityId: string, month: number, year: number): Promise<DailyLog | undefined>;
  
  // User discipline targets methods
  createOrUpdateUserDisciplineTargets(targets: InsertUserDisciplineTarget): Promise<UserDisciplineTarget>;
  getUserDisciplineTargets(userId: string, communityId?: string): Promise<UserDisciplineTarget | undefined>;
  
  // Admin methods
  updateUserRoles(userId: string, roles: string[]): Promise<Membership | undefined>;
  getExportData(): Promise<any>;
  
  // Question methods
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestionsByCommander(commanderId: string): Promise<Question[]>;
  getQuestionsByUser(userId: string): Promise<Question[]>;
  getQuestionsByUserAndCommunity(userId: string, communityId: string): Promise<Question[]>;
  updateQuestion(id: string, updates: Partial<Question>): Promise<Question | undefined>;
  
  // Meeting methods
  createMeeting(meeting: InsertMeeting): Promise<Meeting>;
  getMeetingsByCommander(commanderId: string): Promise<Meeting[]>;
  getMeetingsByMember(memberId: string): Promise<Meeting[]>;
  getMeetingsByCommanderAndCommunity(commanderId: string, communityId: string): Promise<Meeting[]>;
  getMeetingsByMemberAndCommunity(memberId: string, communityId: string): Promise<Meeting[]>;
  
  // Commander availability methods (temporarily disabled until table exists)
  // createCommanderAvailability(availability: InsertCommanderAvailability): Promise<CommanderAvailability>;
  // getCommanderAvailability(commanderId: string): Promise<CommanderAvailability[]>;
  // updateCommanderAvailability(id: string, updates: Partial<CommanderAvailability>): Promise<CommanderAvailability | undefined>;
  // deleteCommanderAvailability(id: string): Promise<void>;
  // getAvailableTimeSlots(commanderId: string, date: string): Promise<Array<{ start: string; end: string; }>>;
  
  // Discipline template methods
  getDisciplineTemplatesByCommunity(communityId: string): Promise<any[]>;
  clearDisciplineTemplatesByCommunity(communityId: string): Promise<void>;
  createDisciplineTemplate(template: any): Promise<any>;
  
  // Guidance panel methods
  getGuidancePanelByCommunity(communityId: string): Promise<any | undefined>;
  
  // Member application methods
  createMemberApplication(application: InsertMemberApplication): Promise<MemberApplication>;
  getMemberApplicationsByCommunity(communityId: string): Promise<MemberApplication[]>;
  updateMemberApplicationStatus(id: string, status: 'Approved' | 'Rejected', reviewedByUserId: string, reviewNotes?: string): Promise<MemberApplication | undefined>;
  getMemberApplication(id: string): Promise<MemberApplication | undefined>;
  deleteMemberApplication(id: string): Promise<void>;
  createGuidancePanel(panel: any): Promise<any>;
  updateGuidancePanel(id: string, updates: any): Promise<any>;
  
  // Commander methods
  getMembersByCommander(commanderId: string): Promise<Array<{ id: string; displayName: string; email: string }>>;
  getMemberStats(commanderId: string, month: number, year: number): Promise<Array<any>>;
  
  // Push notification methods
  savePushSubscription(userId: string, subscription: any): Promise<void>;
  removePushSubscription(userId: string): Promise<void>;
  getAllPushSubscriptions(): Promise<Array<any>>;
  
  // Invite codes methods
  createInviteCode(data: InsertInviteCode): Promise<InviteCode>;
  getValidInviteCode(code: string): Promise<InviteCode | undefined>;
  
  // Audit methods
  createAuditLog(log: any): Promise<void>;
  
  // Calendar lock methods
  createCalendarLock(lock: InsertCalendarLock): Promise<CalendarLock>;
  getCalendarLocksByCommunity(communityId: string): Promise<CalendarLock[]>;
  getCalendarLock(id: string): Promise<CalendarLock | undefined>;
  deleteCalendarLock(id: string): Promise<void>;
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

  async getAllUsers(): Promise<User[]> {
    const allUsers = await db.select().from(users);
    return allUsers;
  }

  async getUserByDisplayName(displayName: string): Promise<User | undefined> {
    // First try exact match
    const [exactUser] = await db.select().from(users).where(eq(users.displayName, displayName));
    if (exactUser) return exactUser;
    
    // Try matching without trailing parenthetical info like "(Admin)"
    const cleanName = displayName.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (cleanName !== displayName) {
      const [cleanUser] = await db.select().from(users).where(eq(users.displayName, cleanName));
      if (cleanUser) return cleanUser;
    }
    
    return undefined;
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

  async updateSubgroupCommander(subgroupId: string, commanderId: string): Promise<Subgroup | undefined> {
    const [subgroup] = await db
      .update(subgroups)
      .set({ commanderId })
      .where(eq(subgroups.id, subgroupId))
      .returning();
    return subgroup;
  }

  async assignMemberToSubgroup(userId: string, subgroupId: string | null): Promise<void> {
    await db
      .update(memberships)
      .set({ subgroupId })
      .where(eq(memberships.userId, userId));
  }

  async getSubgroupMembers(subgroupId: string): Promise<any[]> {
    return await db
      .select({
        id: users.id,
        displayName: users.displayName,
        email: users.email,
        roles: memberships.roles,
        subgroupId: memberships.subgroupId,
      })
      .from(users)
      .innerJoin(memberships, eq(memberships.userId, users.id))
      .where(eq(memberships.subgroupId, subgroupId));
  }

  async deleteSubgroup(subgroupId: string): Promise<void> {
    try {
      // First, remove all members from the subgroup
      await db
        .update(memberships)
        .set({ subgroupId: null })
        .where(eq(memberships.subgroupId, subgroupId));
      
      // Remove subgroup association from meetings
      await db
        .update(meetings)
        .set({ subgroupId: null })
        .where(eq(meetings.subgroupId, subgroupId));
      
      // Remove subgroup association from questions  
      await db
        .update(questions)
        .set({ subgroupId: null })
        .where(eq(questions.subgroupId, subgroupId));
      
      // Finally, delete the subgroup
      await db.delete(subgroups).where(eq(subgroups.id, subgroupId));
    } catch (error) {
      console.error("Error deleting subgroup:", error);
      throw new Error("Failed to delete subgroup");
    }
  }

  async getUserSubgroupInfo(userId: string): Promise<any> {
    const result = await db
      .select({
        subgroup: {
          id: subgroups.id,
          name: subgroups.name,
          commanderId: subgroups.commanderId,
          createdAt: subgroups.createdAt,
        },
        commander: {
          id: users.id,
          displayName: users.displayName,
          email: users.email,
        },
      })
      .from(memberships)
      .leftJoin(subgroups, eq(memberships.subgroupId, subgroups.id))
      .leftJoin(users, eq(subgroups.commanderId, users.id))
      .where(eq(memberships.userId, userId))
      .limit(1);

    return result[0] || null;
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
        roles: memberships.roles,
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

  async getCommunityMembers(communityId: string): Promise<Array<{ id: string; email: string; displayName: string; roles: string[]; subgroupId?: string | null }>> {
    const result = await db
      .select({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        roles: memberships.roles,
        subgroupId: memberships.subgroupId,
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

  async getUserDailyLogs(userId: string, communityId: string, options?: { month?: number; year?: number }): Promise<DailyLog[]> {
    const conditions = [
      eq(dailyLogs.userId, userId),
      eq(dailyLogs.communityId, communityId)
    ];

    if (options?.month !== undefined && options?.year !== undefined) {
      conditions.push(eq(dailyLogs.month, options.month));
      conditions.push(eq(dailyLogs.year, options.year));
    }

    return await db
      .select()
      .from(dailyLogs)
      .where(and(...conditions))
      .orderBy(desc(dailyLogs.year), desc(dailyLogs.month));
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const [question] = await db
      .insert(questions)
      .values({
        communityId: insertQuestion.communityId,
        fromUserId: insertQuestion.fromUserId,
        toCommanderId: insertQuestion.toCommanderId,
        title: insertQuestion.title,
        body: insertQuestion.body,
        status: insertQuestion.status || 'Open',
        priority: insertQuestion.priority || 'Normal'
      })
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

  async getQuestionsByUserAndCommunity(userId: string, communityId: string): Promise<Question[]> {
    return await db
      .select()
      .from(questions)
      .where(and(eq(questions.fromUserId, userId), eq(questions.communityId, communityId)))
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

  async getMeetingsByCommanderAndCommunity(commanderId: string, communityId: string): Promise<Meeting[]> {
    return await db
      .select()
      .from(meetings)
      .where(and(eq(meetings.commanderId, commanderId), eq(meetings.communityId, communityId)))
      .orderBy(desc(meetings.startsAt));
  }

  async getMeetingsByMemberAndCommunity(memberId: string, communityId: string): Promise<Meeting[]> {
    return await db
      .select()
      .from(meetings)
      .where(and(eq(meetings.memberId, memberId), eq(meetings.communityId, communityId)))
      .orderBy(desc(meetings.startsAt));
  }

  // Commander availability methods temporarily disabled until table exists
  // TODO: Re-enable after database migration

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

  async clearDisciplineTemplatesByCommunity(communityId: string): Promise<void> {
    await db
      .delete(disciplineTemplates)
      .where(eq(disciplineTemplates.communityId, communityId));
  }

  async createDisciplineTemplate(template: any): Promise<any> {
    const [created] = await db
      .insert(disciplineTemplates)
      .values(template)
      .returning();
    return created;
  }

  async createGuidancePanel(panel: any): Promise<any> {
    const [created] = await db
      .insert(guidancePanels)
      .values(panel)
      .returning();
    return created;
  }

  async updateGuidancePanel(id: string, updates: any): Promise<any> {
    const [updated] = await db
      .update(guidancePanels)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(guidancePanels.id, id))
      .returning();
    return updated;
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

  async updateUserRoles(userId: string, roles: string[]): Promise<Membership | undefined> {
    const [updated] = await db
      .update(memberships)
      .set({ 
        roles: roles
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
        roles: memberships.roles,
        bibleReading: userDisciplineTargets.bibleReading,
        fasting: userDisciplineTargets.fasting,
        morningIntimacy: userDisciplineTargets.morningIntimacy,
        midnightPrayer: userDisciplineTargets.midnightPrayer,
        meditation: userDisciplineTargets.meditation,
        monthlyRetreat: userDisciplineTargets.monthlyRetreat,
        prayerWalk: userDisciplineTargets.prayerWalk,
        evangelism: userDisciplineTargets.evangelism,
        completionOfNewTestament: userDisciplineTargets.completionOfNewTestament,
        silenceHour: userDisciplineTargets.silenceHour,
      })
      .from(users)
      .leftJoin(memberships, eq(users.id, memberships.userId))
      .leftJoin(userDisciplineTargets, eq(users.id, userDisciplineTargets.userId))
      .orderBy(users.displayName);

    return exportData;
  }

  async previewCSVData(csvData: string): Promise<{ headers: string[], preview: any[], totalRows: number }> {
    // Handle different line endings
    const lines = csvData.trim().split(/\r?\n/);
    if (lines.length < 1) {
      throw new Error('CSV must have at least a header row');
    }

    const headers = this.parseCSVRow(lines[0]);
    console.log('Detected headers:', headers);
    console.log('Number of headers:', headers.length);
    
    const preview = lines.slice(1, Math.min(6, lines.length)).map((line, index) => {
      const values = this.parseCSVRow(line);
      console.log(`Row ${index + 1} values:`, values);
      const row: any = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      return row;
    });

    return {
      headers,
      preview,
      totalRows: lines.length - 1
    };
  }

  async importCSVData(csvData: string, columnMapping: any, month: number, year: number, communityId: string = 'default'): Promise<{ importedCount: number, errors: string[] }> {
    const lines = csvData.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV must have at least a header row and one data row');
    }

    const headers = this.parseCSVRow(lines[0]);
    const errors: string[] = [];
    let importedCount = 0;

    // Process each row
    for (let i = 1; i < lines.length; i++) {
      try {
        const values = this.parseCSVRow(lines[i]);
        const rowData: any = {};
        
        headers.forEach((header, index) => {
          rowData[header] = values[index] || '';
        });

        // Map user by email or display name
        const userEmail = rowData[columnMapping.email];
        const displayName = rowData[columnMapping.displayName];
        
        console.log(`Row ${i + 1} - Email mapping: ${columnMapping.email}, Display mapping: ${columnMapping.displayName}`);
        console.log(`Row ${i + 1} - Email value: "${userEmail}", Display value: "${displayName}"`);
        
        if (!userEmail && !displayName) {
          errors.push(`Row ${i + 1}: No email or display name found`);
          continue;
        }

        // Try to find user by email first, then by display name
        let user = null;
        if (userEmail) {
          user = await this.getUserByUsername(userEmail);
        }
        if (!user && displayName) {
          // Try to find by display name
          user = await this.getUserByDisplayName(displayName);
        }
        
        if (!user) {
          // Create user if they don't exist
          try {
            const email = userEmail || `${displayName?.toLowerCase().replace(/\s+/g, '.')}@imported.waymark`;
            const password = Math.random().toString(36).slice(-12); // Random password for imported users
            
            user = await this.createUser({
              email: email,
              password: password, // This will be hashed by the createUser method
              displayName: displayName || userEmail || 'Imported User'
            });
            
            console.log(`Row ${i + 1} - Created new user: ${user.email} (${user.displayName})`);
          } catch (createError) {
            errors.push(`Row ${i + 1}: Failed to create user: ${userEmail || displayName} - ${createError}`);
            continue;
          }
        }
        
        console.log(`Row ${i + 1} - Found user: ${user.email} (${user.displayName})`)

        // Map discipline data
        const entries: any = {};
        if (columnMapping.bibleReading && rowData[columnMapping.bibleReading]) {
          entries.bibleReading = this.parseCSVDisciplineData(rowData[columnMapping.bibleReading]);
        }
        if (columnMapping.fasting && rowData[columnMapping.fasting]) {
          entries.fasting = this.parseCSVDisciplineData(rowData[columnMapping.fasting]);
        }
        if (columnMapping.morningIntimacy && rowData[columnMapping.morningIntimacy]) {
          entries.morningIntimacy = this.parseCSVDisciplineData(rowData[columnMapping.morningIntimacy]);
        }
        if (columnMapping.midnightPrayer && rowData[columnMapping.midnightPrayer]) {
          entries.midnightPrayer = this.parseCSVDisciplineData(rowData[columnMapping.midnightPrayer]);
        }
        if (columnMapping.meditation && rowData[columnMapping.meditation]) {
          entries.meditation = this.parseCSVDisciplineData(rowData[columnMapping.meditation]);
        }
        if (columnMapping.monthlyRetreat && rowData[columnMapping.monthlyRetreat]) {
          entries.monthlyRetreat = this.parseCSVDisciplineData(rowData[columnMapping.monthlyRetreat]);
        }
        if (columnMapping.prayerWalk && rowData[columnMapping.prayerWalk]) {
          entries.prayerWalk = this.parseCSVDisciplineData(rowData[columnMapping.prayerWalk]);
        }
        if (columnMapping.evangelism && rowData[columnMapping.evangelism]) {
          entries.evangelism = this.parseCSVDisciplineData(rowData[columnMapping.evangelism]);
        }
        if (columnMapping.completionOfNewTestament && rowData[columnMapping.completionOfNewTestament]) {
          entries.completionOfNewTestament = this.parseCSVDisciplineData(rowData[columnMapping.completionOfNewTestament]);
        }
        if (columnMapping.silenceHour && rowData[columnMapping.silenceHour]) {
          entries.silenceHour = this.parseCSVDisciplineData(rowData[columnMapping.silenceHour]);
        }

        // Create or update daily log
        if (Object.keys(entries).length > 0) {
          // Build dayStatus from entries for the MonthlyGrid
          const dayStatus: any = {};
          Object.keys(entries).forEach(discipline => {
            const entryData = entries[discipline];
            if (entryData && typeof entryData === 'object') {
              // Check if it has daily data (numbered keys)
              const hasDaily = Object.keys(entryData).some(key => !isNaN(parseInt(key)));
              if (hasDaily) {
                dayStatus[discipline] = {};
                Object.keys(entryData).forEach(key => {
                  if (!isNaN(parseInt(key))) {
                    // Convert true/false to Yes/No for MonthlyGrid
                    if (entryData[key] === true || entryData[key] === '1' || entryData[key] === 'Yes') {
                      dayStatus[discipline][key] = 'Yes';
                    } else if (entryData[key] === false || entryData[key] === '0' || entryData[key] === 'No') {
                      dayStatus[discipline][key] = 'No';
                    } else if (entryData[key]) {
                      dayStatus[discipline][key] = entryData[key];
                    }
                  }
                });
              }
            }
          });

          await this.createOrUpdateDailyLog({
            userId: user.id,
            communityId: communityId,
            month,
            year,
            entries,
            dayStatus: Object.keys(dayStatus).length > 0 ? dayStatus : {}
          });

          // Ensure user is a member of the community
          const existingMembership = await this.getUserMembershipInCommunity(user.id, communityId);
          if (!existingMembership) {
            await this.createMembership({
              userId: user.id,
              communityId: communityId,
              roles: ['Member'] as string[]
            });
          }

          importedCount++;
        }
        
        // Also ensure user discipline targets exist
        await this.createOrUpdateUserDisciplineTargets({
          userId: user.id,
          communityId: communityId,
          ...Object.fromEntries(
            Object.entries(entries).map(([key, value]) => [key, JSON.stringify(value)])
          )
        });
      } catch (error) {
        errors.push(`Row ${i + 1}: ${error}`);
      }
    }

    return { importedCount, errors };
  }

  private parseCSVRow(row: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    // Handle different delimiters - try comma first, then semicolon, then tab
    const delimiters = [',', ';', '\t'];
    let delimiter = ',';
    
    // Auto-detect delimiter by counting occurrences
    const delimiterCounts = delimiters.map(d => (row.match(new RegExp(`\\${d}`, 'g')) || []).length);
    const maxCount = Math.max(...delimiterCounts);
    if (maxCount > 0) {
      delimiter = delimiters[delimiterCounts.indexOf(maxCount)];
    }
    
    for (let i = 0; i < row.length; i++) {
      const char = row[i];
      
      if (char === '"') {
        if (inQuotes && row[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    
    // Filter out empty strings from the result
    return result.filter(cell => cell !== '');
  }

  private parseCSVDisciplineData(data: string): any {
    // Handle different formats: "1,1,0,1..." or "YYYY" or object format
    if (!data || data.trim() === '') return {};
    
    // If it's a comma-separated list of days (Google Sheets format)
    if (data.includes(',')) {
      const days = data.split(',').map(d => d.trim());
      const result: any = {};
      days.forEach((day, index) => {
        if (day === '1' || day.toLowerCase() === 'y' || day.toLowerCase() === 'yes') {
          result[(index + 1).toString()] = true;
        }
      });
      return result;
    }
    
    // If it's a single value (frequency or target)
    return { target: data.trim() };
  }

  async getUnclaimedUsers(): Promise<Array<{ id: string; displayName: string; dailyLogCount: number }>> {
    // Get users with @example.com emails (imported users) who have daily logs
    const result = await db
      .select({
        id: users.id,
        displayName: users.displayName,
        email: users.email,
      })
      .from(users)
      .where(sql`${users.email} LIKE '%@example.com'`)
      .execute();

    // Get daily log counts for each user
    const unclaimedUsers = [];
    for (const user of result) {
      const [countResult] = await db
        .select({ count: sql<number>`count(*)` })
        .from(dailyLogs)
        .where(eq(dailyLogs.userId, user.id))
        .execute();
      
      const dailyLogCount = countResult?.count || 0;
      if (dailyLogCount > 0) {
        unclaimedUsers.push({
          id: user.id,
          displayName: user.displayName,
          dailyLogCount,
        });
      }
    }

    return unclaimedUsers;
  }

  async claimImportedUser(realUserId: string, importedUserId: string): Promise<void> {
    try {
      // Check if this would create duplicates
      const existingMembership = await db
        .select()
        .from(memberships)
        .where(eq(memberships.userId, realUserId))
        .limit(1);

      const importedMembership = await db
        .select()
        .from(memberships)
        .where(eq(memberships.userId, importedUserId))
        .limit(1);

      if (existingMembership.length > 0 && importedMembership.length > 0) {
        console.warn(`User ${realUserId} already has membership, but trying to claim membership from ${importedUserId}. Skipping membership transfer to avoid duplication.`);
      }

      // Transfer all data from imported user to real user
      await db.transaction(async (tx) => {
        // Update daily logs
        await tx
          .update(dailyLogs)
          .set({ userId: realUserId })
          .where(eq(dailyLogs.userId, importedUserId));

        // Update questions
        await tx
          .update(questions)
          .set({ fromUserId: realUserId })
          .where(eq(questions.fromUserId, importedUserId));

        // Update meetings
        await tx
          .update(meetings)
          .set({ memberId: realUserId })
          .where(eq(meetings.memberId, importedUserId));

        // Update user discipline targets
        await tx
          .update(userDisciplineTargets)
          .set({ userId: realUserId })
          .where(eq(userDisciplineTargets.userId, importedUserId));

        // Only transfer memberships if the real user doesn't already have one
        if (existingMembership.length === 0) {
          await tx
            .update(memberships)
            .set({ userId: realUserId })
            .where(eq(memberships.userId, importedUserId));
        } else {
          // Delete the imported user's membership since real user already has one
          await tx
            .delete(memberships)
            .where(eq(memberships.userId, importedUserId));
        }

        // Delete the imported user
        await tx.delete(users).where(eq(users.id, importedUserId));
      });
    } catch (error) {
      console.error("Database transaction failed during claim:", error);
      throw new Error(`Failed to claim user data: ${(error as Error).message}`);
    }
  }

  // Commander methods
  async getMembersByCommander(commanderId: string): Promise<Array<{ id: string; displayName: string; email: string }>> {
    const result = await db
      .select({
        id: users.id,
        displayName: users.displayName,
        email: users.email,
      })
      .from(users)
      .innerJoin(memberships, eq(memberships.userId, users.id))
      .innerJoin(subgroups, eq(subgroups.id, memberships.subgroupId))
      .where(eq(subgroups.commanderId, commanderId));

    return result;
  }

  async getMemberStats(commanderId: string, month: number, year: number): Promise<Array<any>> {
    // Get subgroup members
    const members = await this.getMembersByCommander(commanderId);
    
    const memberStats = [];
    
    for (const member of members) {
      // Get daily log for the member
      const dailyLog = await this.getDailyLog(member.id, "default", month, year);
      
      if (dailyLog) {
        // Calculate completion percentage
        const dayStatus = dailyLog.dayStatus as { [discipline: string]: { [day: number]: string } };
        const daysInMonth = new Date(year, month, 0).getDate();
        
        let totalCompletions = 0;
        let totalPossible = 0;
        let streak = 0;
        
        // Calculate stats for daily disciplines
        const dailyDisciplines = ['bibleReading', 'fasting', 'morningIntimacy', 'midnightPrayer', 'meditation'];
        
        for (const discipline of dailyDisciplines) {
          const disciplineStatus = dayStatus[discipline] || {};
          
          for (let day = 1; day <= daysInMonth; day++) {
            totalPossible++;
            const status = disciplineStatus[day];
            if (status === 'Yes' || status === 'Partially') {
              totalCompletions++;
            }
          }
        }
        
        // Calculate current streak (consecutive days with any completion)
        const today = new Date().getDate();
        for (let day = today; day >= 1; day--) {
          let hasAnyCompletion = false;
          for (const discipline of dailyDisciplines) {
            const disciplineStatus = dayStatus[discipline] || {};
            const status = disciplineStatus[day];
            if (status === 'Yes' || status === 'Partially') {
              hasAnyCompletion = true;
              break;
            }
          }
          if (hasAnyCompletion) {
            streak++;
          } else {
            break;
          }
        }
        
        memberStats.push({
          id: member.id,
          displayName: member.displayName,
          streak,
          completionPercent: totalPossible > 0 ? Math.round((totalCompletions / totalPossible) * 100) : 0,
          lastUpdated: dailyLog.updatedAt,
          weeklyStats: {
            thisWeek: 0, // Would need more complex calculation
            lastWeek: 0  // Would need more complex calculation
          }
        });
      } else {
        memberStats.push({
          id: member.id,
          displayName: member.displayName,
          streak: 0,
          completionPercent: 0,
          lastUpdated: new Date().toISOString(),
          weeklyStats: {
            thisWeek: 0,
            lastWeek: 0
          }
        });
      }
    }
    
    return memberStats;
  }

  // Push notification methods
  async savePushSubscription(userId: string, subscription: any): Promise<void> {
    // First remove any existing subscription for this user
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
    
    // Add new subscription
    await db.insert(pushSubscriptions).values({
      userId,
      endpoint: subscription.endpoint,
      p256dhKey: subscription.keys.p256dh,
      authKey: subscription.keys.auth,
    });
  }

  async removePushSubscription(userId: string): Promise<void> {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  }

  async getAllPushSubscriptions(): Promise<Array<any>> {
    const result = await db
      .select({
        userId: pushSubscriptions.userId,
        endpoint: pushSubscriptions.endpoint,
        p256dhKey: pushSubscriptions.p256dhKey,
        authKey: pushSubscriptions.authKey,
        displayName: users.displayName,
      })
      .from(pushSubscriptions)
      .innerJoin(users, eq(users.id, pushSubscriptions.userId));

    return result.map(sub => ({
      userId: sub.userId,
      displayName: sub.displayName,
      subscription: {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dhKey,
          auth: sub.authKey,
        }
      }
    }));
  }

  // Invite codes methods
  async createInviteCode(data: InsertInviteCode): Promise<InviteCode> {
    const [inviteCode] = await db.insert(inviteCodes).values(data).returning();
    return inviteCode;
  }

  async getValidInviteCode(code: string): Promise<InviteCode | undefined> {
    const [inviteCode] = await db
      .select()
      .from(inviteCodes)
      .where(
        and(
          eq(inviteCodes.code, code),
          sql`${inviteCodes.expiresAt} > NOW()`
        )
      );
    return inviteCode || undefined;
  }

  // Member application methods
  async createMemberApplication(application: InsertMemberApplication): Promise<MemberApplication> {
    const [newApplication] = await db
      .insert(memberApplications)
      .values(application)
      .returning();
    return newApplication;
  }

  async getMemberApplicationsByCommunity(communityId: string): Promise<MemberApplication[]> {
    const applications = await db
      .select()
      .from(memberApplications)
      .where(eq(memberApplications.communityId, communityId))
      .orderBy(desc(memberApplications.createdAt));
    return applications;
  }

  async updateMemberApplicationStatus(
    id: string, 
    status: 'Approved' | 'Rejected', 
    reviewedByUserId: string, 
    reviewNotes?: string
  ): Promise<MemberApplication | undefined> {
    const [updated] = await db
      .update(memberApplications)
      .set({
        status,
        reviewedByUserId,
        reviewNotes,
        updatedAt: sql`NOW()`
      })
      .where(eq(memberApplications.id, id))
      .returning();
    return updated || undefined;
  }

  async getMemberApplication(id: string): Promise<MemberApplication | undefined> {
    const [application] = await db
      .select()
      .from(memberApplications)
      .where(eq(memberApplications.id, id));
    return application || undefined;
  }

  async deleteMemberApplication(id: string): Promise<void> {
    await db
      .delete(memberApplications)
      .where(eq(memberApplications.id, id));
  }

  // Calendar lock methods
  async createCalendarLock(lock: InsertCalendarLock): Promise<CalendarLock> {
    const [newLock] = await db
      .insert(calendarLocks)
      .values(lock)
      .returning();
    return newLock;
  }

  async getCalendarLocksByCommunity(communityId: string): Promise<CalendarLock[]> {
    const locks = await db
      .select()
      .from(calendarLocks)
      .where(eq(calendarLocks.communityId, communityId))
      .orderBy(desc(calendarLocks.year), desc(calendarLocks.month));
    return locks;
  }

  async getCalendarLock(id: string): Promise<CalendarLock | undefined> {
    const [lock] = await db
      .select()
      .from(calendarLocks)
      .where(eq(calendarLocks.id, id));
    return lock || undefined;
  }

  async deleteCalendarLock(id: string): Promise<void> {
    await db
      .delete(calendarLocks)
      .where(eq(calendarLocks.id, id));
  }

}

export const storage = new DatabaseStorage();
