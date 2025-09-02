import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, json, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const roleEnum = pgEnum("role", ["SuperAdmin", "InstitutionAdmin", "CommunityModerator", "Commander", "Member"]);
export const dayStatusEnum = pgEnum("day_status", ["Yes", "No", "Partially", "Sick", "FeelingTired", "Blank"]);
export const priorityEnum = pgEnum("priority", ["Low", "Normal", "High", "Urgent"]);
export const ticketStatusEnum = pgEnum("ticket_status", ["Open", "InProgress", "Answered", "Archived"]);
export const applicationStatusEnum = pgEnum("application_status", ["Pending", "Approved", "Rejected"]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Institutions table
export const institutions = pgTable("institutions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Communities table
export const communities = pgTable("communities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  institutionId: varchar("institution_id").notNull().references(() => institutions.id),
  name: text("name").notNull(),
  description: text("description"),
  isPrivate: boolean("is_private").default(true).notNull(),
  isProgressLocked: boolean("is_progress_locked").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Subgroups table
export const subgroups = pgTable("subgroups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  name: text("name").notNull(),
  commanderId: varchar("commander_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Memberships table
export const memberships = pgTable("memberships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  roles: json("roles").$type<string[]>().default(["Member"]).notNull(),
  subgroupId: varchar("subgroup_id").references(() => subgroups.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Guidance panels table
export const guidancePanels = pgTable("guidance_panels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id).unique(),
  contentMarkdown: text("content_markdown").notNull(),
  updatedByUserId: varchar("updated_by_user_id").notNull().references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Invite codes table
export const inviteCodes = pgTable("invite_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  createdByUserId: varchar("created_by_user_id").notNull().references(() => users.id),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Discipline templates table
export const disciplineTemplates = pgTable("discipline_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  key: text("key").notNull(),
  label: text("label").notNull(),
  unit: text("unit"),
  isNumeric: boolean("is_numeric").default(false).notNull(),
  isDailyGrid: boolean("is_daily_grid").default(true).notNull(),
  order: integer("order").notNull(),
});

// User discipline targets table
export const userDisciplineTargets = pgTable("user_discipline_targets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  bibleReading: text("bible_reading"),
  fasting: text("fasting"),
  morningIntimacy: text("morning_intimacy"),
  midnightPrayer: text("midnight_prayer"),
  meditation: text("meditation"),
  monthlyRetreat: text("monthly_retreat"),
  prayerWalk: text("prayer_walk"),
  evangelism: text("evangelism"),
  completionOfNewTestament: text("completion_of_new_testament"),
  silenceHour: text("silence_hour"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Daily logs table
export const dailyLogs = pgTable("daily_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  month: integer("month").notNull(),
  year: integer("year").notNull(),
  entries: json("entries").notNull(),
  dayStatus: json("day_status").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Questions table
export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  subgroupId: varchar("subgroup_id").references(() => subgroups.id),
  fromUserId: varchar("from_user_id").notNull().references(() => users.id),
  toCommanderId: varchar("to_commander_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  body: text("body").notNull(),
  priority: priorityEnum("priority").default("Normal").notNull(),
  status: ticketStatusEnum("status").default("Open").notNull(),
  tags: json("tags").$type<string[]>().default([]).notNull(),
  answer: text("answer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Member applications table
export const memberApplications = pgTable("member_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  disciplineTargets: json("discipline_targets").notNull(), // Store discipline values as JSON
  message: text("message"), // Optional application message
  status: applicationStatusEnum("status").default("Pending").notNull(),
  reviewedByUserId: varchar("reviewed_by_user_id").references(() => users.id),
  reviewNotes: text("review_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Meetings table
export const meetings = pgTable("meetings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  subgroupId: varchar("subgroup_id").references(() => subgroups.id),
  memberId: varchar("member_id").notNull().references(() => users.id),
  commanderId: varchar("commander_id").notNull().references(() => users.id),
  startsAt: timestamp("starts_at").notNull(),
  endsAt: timestamp("ends_at").notNull(),
  location: text("location"),
  notes: text("notes"),
  outcome: text("outcome"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Commander availability table
export const commanderAvailability = pgTable("commander_availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  commanderId: varchar("commander_id").notNull().references(() => users.id),
  dayOfWeek: integer("day_of_week").notNull(), // 0 = Sunday, 1 = Monday, etc.
  startTime: text("start_time").notNull(), // Format: "09:00"
  endTime: text("end_time").notNull(), // Format: "17:00"
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Audit logs table
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  actorId: varchar("actor_id").notNull().references(() => users.id),
  communityId: varchar("community_id").references(() => communities.id),
  entity: text("entity").notNull(),
  entityId: varchar("entity_id").notNull(),
  action: text("action").notNull(),
  diff: json("diff"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Notifications table
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  toUserId: varchar("to_user_id").notNull().references(() => users.id),
  fromUserId: varchar("from_user_id").notNull().references(() => users.id),
  type: text("type").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Push subscriptions table
export const pushSubscriptions = pgTable("push_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  endpoint: text("endpoint").notNull(),
  p256dhKey: text("p256dh_key").notNull(),
  authKey: text("auth_key").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Calendar locks table
export const calendarLocks = pgTable("calendar_locks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(),
  isLocked: boolean("is_locked").default(true).notNull(),
  lockedByUserId: varchar("locked_by_user_id").notNull().references(() => users.id),
  lockedAt: timestamp("locked_at").defaultNow().notNull(),
  reason: text("reason"), // Optional reason for locking
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  memberships: many(memberships),
  commandedSubgroups: many(subgroups),
  sentQuestions: many(questions, { relationName: "sentQuestions" }),
  receivedQuestions: many(questions, { relationName: "receivedQuestions" }),
  memberMeetings: many(meetings, { relationName: "memberMeetings" }),
  commanderMeetings: many(meetings, { relationName: "commanderMeetings" }),
  availability: many(commanderAvailability),
  dailyLogs: many(dailyLogs),
  disciplineTargets: many(userDisciplineTargets),
  auditLogs: many(auditLogs),
  sentNotifications: many(notifications, { relationName: "sentNotifications" }),
  receivedNotifications: many(notifications, { relationName: "receivedNotifications" }),
  lockedCalendars: many(calendarLocks),
}));

export const institutionsRelations = relations(institutions, ({ many }) => ({
  communities: many(communities),
}));

export const communitiesRelations = relations(communities, ({ one, many }) => ({
  institution: one(institutions, {
    fields: [communities.institutionId],
    references: [institutions.id],
  }),
  subgroups: many(subgroups),
  memberships: many(memberships),
  guidancePanel: one(guidancePanels),
  disciplineTemplates: many(disciplineTemplates),
  dailyLogs: many(dailyLogs),
  questions: many(questions),
  meetings: many(meetings),
  calendarLocks: many(calendarLocks),
}));

export const subgroupsRelations = relations(subgroups, ({ one, many }) => ({
  community: one(communities, {
    fields: [subgroups.communityId],
    references: [communities.id],
  }),
  commander: one(users, {
    fields: [subgroups.commanderId],
    references: [users.id],
  }),
  memberships: many(memberships),
  questions: many(questions),
  meetings: many(meetings),
}));

export const membershipsRelations = relations(memberships, ({ one }) => ({
  user: one(users, {
    fields: [memberships.userId],
    references: [users.id],
  }),
  community: one(communities, {
    fields: [memberships.communityId],
    references: [communities.id],
  }),
  subgroup: one(subgroups, {
    fields: [memberships.subgroupId],
    references: [subgroups.id],
  }),
}));

export const questionsRelations = relations(questions, ({ one }) => ({
  community: one(communities, {
    fields: [questions.communityId],
    references: [communities.id],
  }),
  subgroup: one(subgroups, {
    fields: [questions.subgroupId],
    references: [subgroups.id],
  }),
  fromUser: one(users, {
    fields: [questions.fromUserId],
    references: [users.id],
    relationName: "sentQuestions",
  }),
  toCommander: one(users, {
    fields: [questions.toCommanderId],
    references: [users.id],
    relationName: "receivedQuestions",
  }),
}));

export const meetingsRelations = relations(meetings, ({ one }) => ({
  community: one(communities, {
    fields: [meetings.communityId],
    references: [communities.id],
  }),
  subgroup: one(subgroups, {
    fields: [meetings.subgroupId],
    references: [subgroups.id],
  }),
  member: one(users, {
    fields: [meetings.memberId],
    references: [users.id],
    relationName: "memberMeetings",
  }),
  commander: one(users, {
    fields: [meetings.commanderId],
    references: [users.id],
    relationName: "commanderMeetings",
  }),
}));

export const commanderAvailabilityRelations = relations(commanderAvailability, ({ one }) => ({
  commander: one(users, {
    fields: [commanderAvailability.commanderId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  toUser: one(users, {
    fields: [notifications.toUserId],
    references: [users.id],
    relationName: "receivedNotifications",
  }),
  fromUser: one(users, {
    fields: [notifications.fromUserId],
    references: [users.id],
    relationName: "sentNotifications",
  }),
}));

export const calendarLocksRelations = relations(calendarLocks, ({ one }) => ({
  community: one(communities, {
    fields: [calendarLocks.communityId],
    references: [communities.id],
  }),
  lockedByUser: one(users, {
    fields: [calendarLocks.lockedByUserId],
    references: [users.id],
  }),
}));

// Insert schemas  
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  password: z.string().min(6),
}).omit({
  passwordHash: true,
});

export const insertInstitutionSchema = createInsertSchema(institutions).omit({
  id: true,
  createdAt: true,
});

export const insertCommunitySchema = createInsertSchema(communities).omit({
  id: true,
  createdAt: true,
});

export const insertSubgroupSchema = createInsertSchema(subgroups).omit({
  id: true,
  createdAt: true,
});

export const insertMembershipSchema = createInsertSchema(memberships).omit({
  id: true,
  createdAt: true,
});

export const insertDailyLogSchema = createInsertSchema(dailyLogs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMeetingSchema = createInsertSchema(meetings).omit({
  id: true,
  createdAt: true,
});

export const insertCommanderAvailabilitySchema = createInsertSchema(commanderAvailability).omit({
  id: true,
  createdAt: true,
});

export const insertUserDisciplineTargetsSchema = createInsertSchema(userDisciplineTargets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInviteCodeSchema = createInsertSchema(inviteCodes).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertCalendarLockSchema = createInsertSchema(calendarLocks).omit({
  id: true,
  lockedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Institution = typeof institutions.$inferSelect;
export type InsertInstitution = z.infer<typeof insertInstitutionSchema>;
export type Community = typeof communities.$inferSelect;
export type InsertCommunity = z.infer<typeof insertCommunitySchema>;
export type Subgroup = typeof subgroups.$inferSelect;
export type InsertSubgroup = z.infer<typeof insertSubgroupSchema>;
export type Membership = typeof memberships.$inferSelect;
export type InsertMembership = z.infer<typeof insertMembershipSchema>;
export type DailyLog = typeof dailyLogs.$inferSelect;
export type InsertDailyLog = z.infer<typeof insertDailyLogSchema>;
export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Meeting = typeof meetings.$inferSelect;
export type InsertMeeting = z.infer<typeof insertMeetingSchema>;
export type CommanderAvailability = typeof commanderAvailability.$inferSelect;
export type InsertCommanderAvailability = z.infer<typeof insertCommanderAvailabilitySchema>;
export type UserDisciplineTarget = typeof userDisciplineTargets.$inferSelect;
export type InsertUserDisciplineTarget = z.infer<typeof insertUserDisciplineTargetsSchema>;
export type InviteCode = typeof inviteCodes.$inferSelect;
export type InsertInviteCode = z.infer<typeof insertInviteCodeSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type MemberApplication = typeof memberApplications.$inferSelect;
export type InsertMemberApplication = z.infer<typeof insertMemberApplicationSchema>;
export type CalendarLock = typeof calendarLocks.$inferSelect;
export type InsertCalendarLock = z.infer<typeof insertCalendarLockSchema>;

// Member application schema for forms
export const insertMemberApplicationSchema = createInsertSchema(memberApplications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
