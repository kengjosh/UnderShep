import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { z } from "zod";
import { insertDailyLogSchema, insertQuestionSchema, insertMeetingSchema, memberships, memberApplications } from "@shared/schema";

// Helper function to check if user has any of the required roles
function hasAnyRole(userRoles: string[], requiredRoles: string[]): boolean {
  return userRoles.some(role => requiredRoles.includes(role));
}
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export function registerRoutes(app: Express): Server {
  setupAuth(app);

  // Middleware to check authentication
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Get user's memberships and communities
  app.get("/api/memberships", requireAuth, async (req, res) => {
    try {
      const memberships = await storage.getUserMemberships(req.user!.id);
      res.json(memberships);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch memberships" });
    }
  });

  // Get community information
  app.get("/api/communities/:id", requireAuth, async (req, res) => {
    try {
      const community = await storage.getCommunityById(req.params.id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }
      res.json(community);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch community" });
    }
  });

  // Get current user's community info (allow anonymous for welcome form)
  app.get("/api/communities/info", async (req, res) => {
    try {
      if (req.isAuthenticated() && req.user) {
        // Get user's first membership with community data
        const memberships = await storage.getUserMemberships(req.user.id);
        
        if (!memberships || memberships.length === 0) {
          return res.status(404).json({ message: "No community membership found" });
        }
        
        // Return the community data from the membership if available
        if (memberships[0].community && memberships[0].community.id) {
          res.json(memberships[0].community);
        } else {
          // Fallback to direct query
          const community = await storage.getCommunityById(memberships[0].communityId);
          if (!community) {
            return res.status(404).json({ message: "Community not found" });
          }
          res.json(community);
        }
      } else {
        // For anonymous users, return default community info
        const community = await storage.getCommunityById('default');
        if (!community) {
          return res.status(404).json({ message: "Community not found" });
        }
        res.json(community);
      }
    } catch (error) {
      console.error("Error fetching community info:", error);
      res.status(500).json({ message: "Failed to fetch community info" });
    }
  });

  // Update community (admin only)
  app.put("/api/communities/:id", requireAuth, async (req, res) => {
    try {
      // Check if user has admin role
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, req.params.id);
      if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      // Validate input
      const updateSchema = z.object({
        name: z.string().min(1, "Name is required").max(100, "Name too long"),
        description: z.string().max(500, "Description too long").optional(),
      });
      
      const validated = updateSchema.parse(req.body);
      
      const updatedCommunity = await storage.updateCommunity(req.params.id, validated);
      
      // Create audit log
      await storage.createAuditLog({
        actorId: req.user!.id,
        communityId: req.params.id,
        entity: "community",
        entityId: req.params.id,
        action: "update",
        diff: validated,
      });
      
      res.json(updatedCommunity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Failed to update community:", error);
      res.status(500).json({ message: "Failed to update community" });
    }
  });

  // Toggle progress lock (admin only)
  app.patch("/api/communities/:id/toggle-lock", requireAuth, async (req, res) => {
    try {
      // Check if user has admin role
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, req.params.id);
      if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const community = await storage.toggleCommunityProgressLock(req.params.id);
      
      // Create audit log
      await storage.createAuditLog({
        actorId: req.user!.id,
        communityId: req.params.id,
        entity: "community",
        entityId: req.params.id,
        action: "update",
        diff: { isProgressLocked: community.isProgressLocked },
      });
      
      res.json(community);
    } catch (error) {
      res.status(500).json({ message: "Failed to toggle lock status" });
    }
  });

  // Get discipline templates for a community
  app.get("/api/communities/:id/discipline-templates", requireAuth, async (req, res) => {
    try {
      const templates = await storage.getDisciplineTemplatesByCommunity(req.params.id);
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch discipline templates" });
    }
  });

  // Create/update discipline templates for a community (setup wizard)
  app.post("/api/communities/:id/discipline-templates", requireAuth, async (req, res) => {
    try {
      // Check if user has admin permissions for this community
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, req.params.id);
      if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { templates } = req.body;
      
      if (!Array.isArray(templates)) {
        return res.status(400).json({ message: "Templates must be an array" });
      }

      // Clear existing templates for this community first
      await storage.clearDisciplineTemplatesByCommunity(req.params.id);

      // Create new templates
      const createdTemplates = [];
      for (const template of templates) {
        const created = await storage.createDisciplineTemplate({
          communityId: req.params.id,
          key: template.key,
          label: template.label,
          unit: template.unit || null,
          isNumeric: template.isNumeric || false,
          isDailyGrid: template.isDailyGrid !== false,
          order: template.order || 1
        });
        createdTemplates.push(created);
      }

      res.json(createdTemplates);
    } catch (error) {
      console.error("Failed to create discipline templates:", error);
      res.status(500).json({ message: "Failed to create discipline templates" });
    }
  });

  // Get guidance panel for a community
  app.get("/api/communities/:id/guidance", requireAuth, async (req, res) => {
    try {
      const panel = await storage.getGuidancePanelByCommunity(req.params.id);
      res.json(panel || { contentMarkdown: "" });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch guidance panel" });
    }
  });

  // Create/update guidance panel for a community (setup wizard)
  app.post("/api/communities/:id/guidance", requireAuth, async (req, res) => {
    try {
      // Check if user has admin permissions for this community
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, req.params.id);
      if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { contentMarkdown } = req.body;

      // Check if guidance panel already exists
      const existingPanel = await storage.getGuidancePanelByCommunity(req.params.id);
      
      let panel;
      if (existingPanel) {
        // Update existing panel
        panel = await storage.updateGuidancePanel(existingPanel.id, {
          contentMarkdown: contentMarkdown || "",
          updatedByUserId: req.user!.id
        });
      } else {
        // Create new panel
        panel = await storage.createGuidancePanel({
          communityId: req.params.id,
          contentMarkdown: contentMarkdown || "",
          updatedByUserId: req.user!.id
        });
      }

      res.json(panel);
    } catch (error) {
      console.error("Failed to save guidance panel:", error);
      res.status(500).json({ message: "Failed to save guidance panel" });
    }
  });

  // Calendar Lock Management Routes
  
  // Get calendar locks for a community
  app.get("/api/communities/:id/calendar-locks", requireAuth, async (req, res) => {
    try {
      // Check if user has access to this community
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, req.params.id);
      if (!membership) {
        return res.status(403).json({ message: "Not a member of this community" });
      }

      const locks = await storage.getCalendarLocksByCommunity(req.params.id);
      res.json(locks);
    } catch (error) {
      console.error("Failed to fetch calendar locks:", error);
      res.status(500).json({ message: "Failed to fetch calendar locks" });
    }
  });

  // Create/update calendar lock (admin only)
  app.post("/api/communities/:id/calendar-locks", requireAuth, async (req, res) => {
    try {
      // Check if user has admin permissions for this community
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, req.params.id);
      if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const lockSchema = z.object({
        month: z.number().min(1).max(12),
        year: z.number().min(2020).max(2030),
        isLocked: z.boolean(),
        reason: z.string().optional()
      });
      
      const validated = lockSchema.parse(req.body);
      
      const lock = await storage.createCalendarLock({
        communityId: req.params.id,
        month: validated.month,
        year: validated.year,
        isLocked: validated.isLocked,
        lockedByUserId: req.user!.id,
        reason: validated.reason
      });
      
      // Create audit log
      await storage.createAuditLog({
        actorId: req.user!.id,
        communityId: req.params.id,
        entity: "calendar_lock",
        entityId: lock.id,
        action: validated.isLocked ? "lock" : "unlock",
        diff: { month: validated.month, year: validated.year, reason: validated.reason },
      });
      
      res.status(201).json(lock);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Failed to create calendar lock:", error);
      res.status(500).json({ message: "Failed to create calendar lock" });
    }
  });

  // Delete calendar lock (admin only)
  app.delete("/api/communities/:id/calendar-locks/:lockId", requireAuth, async (req, res) => {
    try {
      // Check if user has admin permissions for this community
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, req.params.id);
      if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      // Check if lock exists and belongs to this community
      const lock = await storage.getCalendarLock(req.params.lockId);
      if (!lock || lock.communityId !== req.params.id) {
        return res.status(404).json({ message: "Calendar lock not found" });
      }

      await storage.deleteCalendarLock(req.params.lockId);
      
      // Create audit log
      await storage.createAuditLog({
        actorId: req.user!.id,
        communityId: req.params.id,
        entity: "calendar_lock",
        entityId: req.params.lockId,
        action: "delete",
        diff: { month: lock.month, year: lock.year },
      });
      
      res.status(200).json({ message: "Calendar lock deleted successfully" });
    } catch (error) {
      console.error("Failed to delete calendar lock:", error);
      res.status(500).json({ message: "Failed to delete calendar lock" });
    }
  });

  // Check if a specific month is locked (helper endpoint)
  app.get("/api/communities/:id/calendar-locks/check", requireAuth, async (req, res) => {
    try {
      // Check if user has access to this community
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, req.params.id);
      if (!membership) {
        return res.status(403).json({ message: "Not a member of this community" });
      }

      const { month, year } = req.query;
      
      if (!month || !year) {
        return res.status(400).json({ message: "Month and year are required" });
      }

      const locks = await storage.getCalendarLocksByCommunity(req.params.id);
      const isLocked = locks.some(lock => 
        lock.month === parseInt(month as string) && 
        lock.year === parseInt(year as string) && 
        lock.isLocked
      );
      
      res.json({ isLocked });
    } catch (error) {
      console.error("Failed to check calendar lock:", error);
      res.status(500).json({ message: "Failed to check calendar lock" });
    }
  });

  // Create community (any authenticated user can create)
  app.post("/api/communities", requireAuth, async (req, res) => {
    try {
      // Any authenticated user can create a community
      // They will become the CommunityModerator of their new community

      // Validate input data
      const validated = {
        institutionId: 'default', // Use default institution for now
        name: req.body.name,
        description: req.body.description || null,
        isPrivate: req.body.isPrivate !== false, // Default to private
        isProgressLocked: false
      };

      // Basic validation
      if (!validated.name || validated.name.trim().length === 0) {
        return res.status(400).json({ 
          message: "Community name is required" 
        });
      }

      if (validated.name.length > 100) {
        return res.status(400).json({ 
          message: "Community name must be 100 characters or less" 
        });
      }

      // Create the community
      const community = await storage.createCommunity(validated);
      
      // Automatically make the creator a CommunityModerator (admin of this community)
      await storage.createMembership({
        userId: req.user!.id,
        communityId: community.id,
        roles: ['CommunityModerator'],
        subgroupId: null
      });

      // Create audit log
      await storage.createAuditLog({
        actorId: req.user!.id,
        communityId: community.id,
        entity: "community",
        entityId: community.id,
        action: "create",
        diff: validated,
      });

      res.status(201).json(community);
    } catch (error: any) {
      console.error("Community creation error:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ 
          message: "Invalid input data",
          errors: error.errors 
        });
      }
      res.status(500).json({ 
        message: "Failed to create community",
        error: error.message 
      });
    }
  });

  // Join community with invite code
  app.post("/api/communities/join", requireAuth, async (req, res) => {
    try {
      const { inviteCode } = req.body;
      
      if (!inviteCode) {
        return res.status(400).json({ message: "Invite code is required" });
      }

      // For now, we'll use a simple invite code system
      // You can make this more sophisticated with a proper invite codes table
      let communityId = 'default'; // Default community
      
      // Validate invite code from database
      const validCode = await storage.getValidInviteCode(inviteCode);
      if (!validCode) {
        return res.status(400).json({ message: "Invalid or expired invite code" });
      }
      
      communityId = validCode.communityId;

      // Check if user is already a member
      const existingMembership = await storage.getUserMembershipInCommunity(req.user!.id, communityId);
      if (existingMembership) {
        return res.status(400).json({ message: "You are already a member of this community" });
      }

      // Check for claimable accounts before joining with flexible name matching
      const currentUser = req.user!;
      const currentName = currentUser.displayName.toLowerCase().trim();
      
      // Get all imported users (users where email equals displayName, indicating imported data)
      const allUsers = await storage.getAllUsers();
      const importedUsers = allUsers.filter((user: any) => 
        user.email === user.displayName && user.id !== currentUser.id
      );
      
      let claimInfo = null;
      
      // Function to check if names are similar enough to be considered a match
      const isNameMatch = (name1: string, name2: string): boolean => {
        const n1 = name1.toLowerCase().trim();
        const n2 = name2.toLowerCase().trim();
        
        // Exact match
        if (n1 === n2) return true;
        
        // One name contains the other (for abbreviations like "Josh" vs "Joshua")
        if (n1.includes(n2) || n2.includes(n1)) return true;
        
        // Check if they share significant words (ignoring common short words)
        const words1 = n1.split(/\s+/).filter(w => w.length > 2);
        const words2 = n2.split(/\s+/).filter(w => w.length > 2);
        
        // If any significant word matches, consider it a potential match
        for (const word1 of words1) {
          for (const word2 of words2) {
            if (word1 === word2 || word1.includes(word2) || word2.includes(word1)) {
              return true;
            }
          }
        }
        
        return false;
      };
      
      // Find potential match among imported users
      const matchedUser = importedUsers.find((user: any) => 
        isNameMatch(currentName, user.displayName)
      );
      
      if (matchedUser) {
        claimInfo = {
          canClaim: true,
          importedUserId: matchedUser.id,
          importedUserEmail: matchedUser.email,
          importedUserName: matchedUser.displayName
        };
      }

      // Add user to community
      const membership = await storage.createMembership({
        userId: req.user!.id,
        communityId: communityId,
        roles: ["Member"]
      });

      res.json({ 
        message: "Successfully joined community",
        membership: membership,
        claimInfo: claimInfo
      });
    } catch (error) {
      console.error("Failed to join community:", error);
      res.status(500).json({ message: "Failed to join community" });
    }
  });

  // Get community members
  app.get("/api/communities/:id/members", requireAuth, async (req, res) => {
    try {
      const members = await storage.getCommunityMembers(req.params.id);
      res.json(members);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch community members" });
    }
  });

  // Create or update daily log
  app.post("/api/communities/:id/daily-log", requireAuth, async (req, res) => {
    try {
      const validated = insertDailyLogSchema.parse({
        ...req.body,
        userId: req.user!.id,
        communityId: req.params.id,
      });
      
      // Check if the month is locked for editing (unless user is admin)
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, req.params.id);
      if (!membership) {
        return res.status(403).json({ message: "Not a member of this community" });
      }
      
      const isAdmin = hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator']);
      
      if (!isAdmin) {
        const locks = await storage.getCalendarLocksByCommunity(req.params.id);
        const isLocked = locks.some((lock: any) => 
          lock.month === validated.month && 
          lock.year === validated.year && 
          lock.isLocked
        );
        
        if (isLocked) {
          return res.status(403).json({ 
            message: "This month has been locked and can no longer be edited" 
          });
        }
      }
      
      const log = await storage.createOrUpdateDailyLog(validated);
      
      // Create audit log
      await storage.createAuditLog({
        actorId: req.user!.id,
        communityId: req.params.id,
        entity: "daily_log",
        entityId: log.id,
        action: "upsert",
        diff: { entries: req.body.entries, dayStatus: req.body.dayStatus },
      });
      
      res.json(log);
    } catch (error) {
      res.status(400).json({ message: "Invalid daily log data" });
    }
  });

  // Get daily log
  app.get("/api/communities/:id/daily-log", requireAuth, async (req, res) => {
    try {
      const { month, year, userId } = req.query;
      const targetUserId = userId || req.user!.id;
      
      const log = await storage.getDailyLog(
        targetUserId as string,
        req.params.id,
        parseInt(month as string),
        parseInt(year as string)
      );
      
      if (!log) {
        // Return empty log structure
        res.json({
          entries: {},
          dayStatus: {},
          month: parseInt(month as string),
          year: parseInt(year as string),
        });
      } else {
        res.json(log);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch daily log" });
    }
  });

  // Create question
  app.post("/api/questions", requireAuth, async (req, res) => {
    try {
      console.log('Question request body:', req.body);
      
      // Get user's current community context
      const userMemberships = await storage.getUserMemberships(req.user!.id);
      const currentCommunityId = userMemberships?.[0]?.communityId;
      if (!currentCommunityId) {
        return res.status(403).json({ message: "No community membership found" });
      }
      
      const validated = insertQuestionSchema.parse({
        communityId: req.body.communityId || currentCommunityId,
        subgroupId: req.body.subgroupId || null,
        fromUserId: req.user!.id,
        toCommanderId: req.body.toCommanderId,
        title: req.body.title,
        body: req.body.body,
        priority: req.body.priority || 'Normal',
        tags: req.body.tags || [],
      });
      
      const question = await storage.createQuestion(validated);
      
      // Create audit log
      await storage.createAuditLog({
        actorId: req.user!.id,
        communityId: question.communityId,
        entity: "question",
        entityId: question.id,
        action: "create",
        diff: validated,
      });
      
      // Send notification to console (visible in server logs)
      const { createNotification } = await import('./email-notifications');
      createNotification({
        toUserId: question.toCommanderId,
        fromUserId: req.user!.id,
        type: 'question',
        title: `New Question: ${question.title}`,
        message: `${req.user!.displayName || 'Member'} asked: ${question.body}`,
      });
      
      res.json(question);
    } catch (error: any) {
      console.error('Question validation error:', error);
      res.status(400).json({ message: "Invalid question data", error: error?.message || 'Unknown error' });
    }
  });

  // Get questions for user
  app.get("/api/questions", requireAuth, async (req, res) => {
    try {
      const { communityId } = req.query;
      let questions;
      
      if (communityId) {
        // Filter by community
        questions = await storage.getQuestionsByUserAndCommunity(req.user!.id, communityId as string);
      } else {
        // Get all questions for user (backwards compatibility)
        questions = await storage.getQuestionsByUser(req.user!.id);
      }
      
      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  // Get received questions (for commanders)
  app.get("/api/questions/received", requireAuth, async (req, res) => {
    try {
      const questions = await storage.getQuestionsByCommander(req.user!.id);
      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch received questions" });
    }
  });

  // Update question status
  app.patch("/api/questions/:id", requireAuth, async (req, res) => {
    try {
      const { status, answer } = req.body;
      const updates: any = {};
      
      if (status) updates.status = status;
      if (answer) updates.answer = answer;
      
      const question = await storage.updateQuestion(req.params.id, updates);
      
      if (question) {
        // Create audit log
        await storage.createAuditLog({
          actorId: req.user!.id,
          communityId: question.communityId,
          entity: "question",
          entityId: question.id,
          action: "update",
          diff: updates,
        });
        
        // Create notification when question is answered
        if (status === 'Answered' && answer) {
          const { createNotification } = await import('./email-notifications');
          await createNotification({
            toUserId: question.fromUserId,
            fromUserId: req.user!.id,
            type: 'question_answered',
            title: `Your Question Was Answered`,
            message: `Your question "${question.title}" has been answered by your commander.`,
          });
        }
        
        res.json(question);
      } else {
        res.status(404).json({ message: "Question not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to update question" });
    }
  });

  // Create meeting
  app.post("/api/meetings", requireAuth, async (req, res) => {
    try {
      console.log('Meeting request body:', req.body);
      
      // Get user's current community context
      const userMemberships = await storage.getUserMemberships(req.user!.id);
      const currentCommunityId = userMemberships?.[0]?.communityId;
      if (!currentCommunityId) {
        return res.status(403).json({ message: "No community membership found" });
      }
      
      const validated = insertMeetingSchema.parse({
        communityId: req.body.communityId || currentCommunityId,
        subgroupId: req.body.subgroupId || null,
        memberId: req.body.memberId || req.user!.id,
        commanderId: req.body.commanderId,
        startsAt: new Date(req.body.startsAt),
        endsAt: new Date(req.body.endsAt),
        location: req.body.location || 'TBD',
        notes: req.body.notes || null,
        outcome: req.body.outcome || null,
      });
      const meeting = await storage.createMeeting(validated);
      
      // Create audit log
      await storage.createAuditLog({
        actorId: req.user!.id,
        communityId: meeting.communityId,
        entity: "meeting",
        entityId: meeting.id,
        action: "create",
        diff: validated,
      });
      
      // Send notification to console (visible in server logs)
      const { createNotification } = await import('./email-notifications');
      createNotification({
        toUserId: meeting.commanderId,
        fromUserId: req.user!.id,
        type: 'meeting',
        title: `New Meeting Request`,
        message: `${req.user!.displayName || 'Member'} requested a meeting: ${meeting.notes || 'No details provided'}`,
      });
      
      res.json(meeting);
    } catch (error: any) {
      console.error('Meeting validation error:', error);
      res.status(400).json({ message: "Invalid meeting data", error: error?.message || 'Unknown error' });
    }
  });

  // Get meetings
  app.get("/api/meetings", requireAuth, async (req, res) => {
    try {
      const { type, communityId } = req.query;
      let meetings;
      
      if (communityId) {
        // Filter by community
        if (type === "commander") {
          meetings = await storage.getMeetingsByCommanderAndCommunity(req.user!.id, communityId as string);
        } else {
          meetings = await storage.getMeetingsByMemberAndCommunity(req.user!.id, communityId as string);
        }
      } else {
        // Get all meetings for user (backwards compatibility)
        if (type === "commander") {
          meetings = await storage.getMeetingsByCommander(req.user!.id);
        } else {
          meetings = await storage.getMeetingsByMember(req.user!.id);
        }
      }
      
      res.json(meetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
      res.status(500).json({ message: "Failed to fetch meetings" });
    }
  });

  // Commander availability routes (temporarily disabled until table exists)
  // TODO: Re-enable after database migration
  /*
  app.post("/api/commander/availability", requireAuth, async (req, res) => {
    try {
      // Check if user is a commander
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, 'default');
      if (!membership || !hasAnyRole(membership.roles, ['Commander', 'CommunityModerator', 'InstitutionAdmin', 'SuperAdmin'])) {
        return res.status(403).json({ message: "Only commanders can set availability" });
      }

      const { dayOfWeek, startTime, endTime } = req.body;
      const availability = await storage.createCommanderAvailability({
        commanderId: req.user!.id,
        dayOfWeek,
        startTime,
        endTime,
      });
      
      res.json(availability);
    } catch (error) {
      console.error("Error creating availability:", error);
      res.status(500).json({ message: "Failed to create availability" });
    }
  });
  */

  // Get user discipline targets
  app.get("/api/users/:userId/discipline-targets", requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
      // Only allow users to view their own targets or if they're an admin/commander
      if (userId !== req.user!.id) {
        // Get user's current community context
        const userMemberships = await storage.getUserMemberships(req.user!.id);
        const currentCommunityId = userMemberships?.[0]?.communityId;
        if (!currentCommunityId) {
          return res.status(403).json({ message: "No community membership found" });
        }
        const membership = await storage.getUserMembershipInCommunity(req.user!.id, currentCommunityId);
        if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator', 'Commander'])) {
          return res.status(403).json({ message: "Insufficient permissions" });
        }
      }
      
      // Get user's current community for targets
      const memberships = await storage.getUserMemberships(userId);
      const communityId = memberships?.[0]?.communityId;
      if (!communityId) {
        return res.status(404).json({ message: "User has no community membership" });
      }
      
      const targets = await storage.getUserDisciplineTargets(userId, communityId);
      res.json(targets);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch discipline targets" });
    }
  });

  // Update monthly completion goals endpoint - for all users
  app.post("/api/users/monthly-completion-goals", requireAuth, async (req, res) => {
    try {
      const { month, year, userId, ...goals } = req.body;
      
      // Only allow users to update their own goals
      if (userId !== req.user!.id) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      
      // Get user's current community context
      const memberships = await storage.getUserMemberships(userId);
      const communityId = memberships?.[0]?.communityId;
      if (!communityId) {
        return res.status(404).json({ message: "User has no community membership" });
      }
      
      // Get current targets to preserve discipline targets (admin-only values)
      const currentTargets = await storage.getUserDisciplineTargets(userId, communityId);
      
      // Map completion goals while preserving existing discipline targets
      const disciplineData = {
        userId: userId,
        communityId: communityId,
        // Preserve existing discipline targets (admin-set values)
        bibleReading: currentTargets?.bibleReading || null,
        fasting: currentTargets?.fasting || null,
        morningIntimacy: currentTargets?.morningIntimacy || null,
        midnightPrayer: currentTargets?.midnightPrayer || null,
        meditation: currentTargets?.meditation || null,
        // Update completion goals (user-toggleable)
        monthlyRetreat: goals.monthlyRetreat ? 'Yes' : null,
        prayerWalk: goals.prayerWalk ? 'Yes' : null,
        evangelism: goals.evangelism ? 'Yes' : null,
        completionOfNewTestament: goals.completionOfNewTestament ? 'Yes' : null,
        silenceHour: goals.silenceHour ? 'Yes' : null,
      };
      
      const updatedTargets = await storage.createOrUpdateUserDisciplineTargets(disciplineData);
      res.json(updatedTargets);
    } catch (error) {
      console.error("Failed to update monthly completion goals:", error);
      res.status(500).json({ message: "Failed to update monthly completion goals" });
    }
  });

  // Update monthly targets endpoint - admin only
  app.post("/api/users/monthly-targets", requireAuth, async (req, res) => {
    try {
      const { month, year, userId, ...targets } = req.body;
      
      // Get user's current community context
      const userMemberships = await storage.getUserMemberships(req.user!.id);
      const currentCommunityId = userMemberships?.[0]?.communityId;
      if (!currentCommunityId) {
        return res.status(403).json({ message: "No community membership found" });
      }
      
      // Only allow admins to update targets
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, currentCommunityId);
      if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions - Admin access required" });
      }
      
      // Map all discipline target fields
      const disciplineData = {
        userId: userId,
        communityId: currentCommunityId,
        bibleReading: targets.bibleReading || null,
        fasting: targets.fasting || null,
        morningIntimacy: targets.morningIntimacy || null,
        midnightPrayer: targets.midnightPrayer || null,
        meditation: targets.meditation || null,
        monthlyRetreat: targets.monthlyRetreat ? 'Yes' : null,
        prayerWalk: targets.prayerWalk ? 'Yes' : null,
        evangelism: targets.evangelism ? 'Yes' : null,
        completionOfNewTestament: targets.completionOfNewTestament ? 'Yes' : null,
        silenceHour: targets.silenceHour ? 'Yes' : null,
      };
      
      const updatedTargets = await storage.createOrUpdateUserDisciplineTargets(disciplineData);
      res.json(updatedTargets);
    } catch (error) {
      console.error("Failed to update monthly targets:", error);
      res.status(500).json({ message: "Failed to update monthly targets" });
    }
  });

  // Get user daily logs
  app.get("/api/users/:userId/daily-logs", requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
      const { month, year } = req.query;
      
      // Only allow users to view their own logs or if they're an admin/commander
      if (userId !== req.user!.id) {
        // Get user's current community context
        const userMemberships = await storage.getUserMemberships(req.user!.id);
        const currentCommunityId = userMemberships?.[0]?.communityId;
        if (!currentCommunityId) {
          return res.status(403).json({ message: "No community membership found" });
        }
        const membership = await storage.getUserMembershipInCommunity(req.user!.id, currentCommunityId);
        if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator', 'Commander'])) {
          return res.status(403).json({ message: "Insufficient permissions" });
        }
      }
      
      // Get user's current community for logs
      const memberships = await storage.getUserMemberships(userId);
      const communityId = memberships?.[0]?.communityId;
      if (!communityId) {
        return res.status(404).json({ message: "User has no community membership" });
      }
      
      const logs = await storage.getUserDailyLogs(userId, communityId, {
        month: month ? parseInt(month as string) : undefined,
        year: year ? parseInt(year as string) : undefined
      });
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch daily logs" });
    }
  });

  // Update user role (admin only)
  app.patch("/api/users/:userId/role", requireAuth, async (req, res) => {
    try {
      // Get user's current community context
      const userMemberships = await storage.getUserMemberships(req.user!.id);
      const currentCommunityId = userMemberships?.[0]?.communityId;
      if (!currentCommunityId) {
        return res.status(403).json({ message: "No community membership found" });
      }
      
      // Check if user has admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, currentCommunityId);
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { roles } = req.body;
      const validRoles = ['Member', 'Commander', 'CommunityModerator', 'InstitutionAdmin', 'SuperAdmin'];
      
      if (!Array.isArray(roles) || !roles.every(role => validRoles.includes(role))) {
        return res.status(400).json({ message: "Invalid roles" });
      }

      const updated = await storage.updateUserRoles(req.params.userId, roles);
      
      if (updated) {
        // Get user's current community context for audit log
        const userMemberships = await storage.getUserMemberships(req.user!.id);
        const currentCommunityId = userMemberships?.[0]?.communityId;
        
        // Create audit log
        await storage.createAuditLog({
          actorId: req.user!.id,
          communityId: currentCommunityId || updated.communityId,
          entity: "membership",
          entityId: updated.id,
          action: "update",
          diff: { roles: roles },
        });
        
        res.json(updated);
      } else {
        res.status(404).json({ message: "User membership not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to update role" });
    }
  });

  // Commander routes
  // Get subgroup members for a commander
  app.get("/api/commanders/:commanderId/subgroup-members", requireAuth, async (req, res) => {
    try {
      const commanderId = req.params.commanderId;
      
      // Check if user is the commander or has admin role
      if (req.user!.id !== commanderId) {
        // Get user's current community context
        const userMemberships = await storage.getUserMemberships(req.user!.id);
        const currentCommunityId = userMemberships?.[0]?.communityId;
        if (!currentCommunityId) {
          return res.status(403).json({ message: "No community membership found" });
        }
        const membership = await storage.getUserMembershipInCommunity(req.user!.id, currentCommunityId);
        if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
          return res.status(403).json({ message: "Insufficient permissions" });
        }
      }
      
      const members = await storage.getSubgroupMembers(commanderId);
      res.json(members);
    } catch (error) {
      console.error("Error fetching subgroup members:", error);
      res.status(500).json({ message: "Failed to fetch subgroup members" });
    }
  });

  // Get member statistics for a commander
  app.get("/api/commanders/:commanderId/member-stats", requireAuth, async (req, res) => {
    try {
      const commanderId = req.params.commanderId;
      const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
      const year = parseInt(req.query.year as string) || new Date().getFullYear();
      
      // Check if user is the commander or has admin role
      if (req.user!.id !== commanderId) {
        // Get user's current community context
        const userMemberships = await storage.getUserMemberships(req.user!.id);
        const currentCommunityId = userMemberships?.[0]?.communityId;
        if (!currentCommunityId) {
          return res.status(403).json({ message: "No community membership found" });
        }
        const membership = await storage.getUserMembershipInCommunity(req.user!.id, currentCommunityId);
        if (!membership || !hasAnyRole(membership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
          return res.status(403).json({ message: "Insufficient permissions" });
        }
      }
      
      const stats = await storage.getMemberStats(commanderId, month, year);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching member stats:", error);
      res.status(500).json({ message: "Failed to fetch member stats" });
    }
  });

  // Push notification routes
  // Subscribe to push notifications
  app.post("/api/notifications/subscribe", requireAuth, async (req, res) => {
    try {
      const { endpoint, keys } = req.body;
      
      if (!endpoint || !keys?.p256dh || !keys?.auth) {
        return res.status(400).json({ message: "Invalid subscription data" });
      }
      
      await storage.savePushSubscription(req.user!.id, { endpoint, keys });
      res.json({ message: "Subscription saved successfully" });
    } catch (error) {
      console.error("Error saving push subscription:", error);
      res.status(500).json({ message: "Failed to save subscription" });
    }
  });

  // Unsubscribe from push notifications
  app.post("/api/notifications/unsubscribe", requireAuth, async (req, res) => {
    try {
      await storage.removePushSubscription(req.user!.id);
      res.json({ message: "Unsubscribed successfully" });
    } catch (error) {
      console.error("Error removing push subscription:", error);
      res.status(500).json({ message: "Failed to unsubscribe" });
    }
  });

  // Send test notification
  app.post("/api/notifications/test", requireAuth, async (req, res) => {
    try {
      const { createNotification } = await import('./email-notifications');
      await createNotification({
        toUserId: req.user!.id,
        fromUserId: req.user!.id, 
        type: 'answer',
        title: 'Test Notification',
        message: 'This is a test notification to verify the system is working.',
      });
      
      res.json({ message: "Test notification sent successfully" });
    } catch (error) {
      console.error("Error sending test notification:", error);
      res.status(500).json({ message: "Failed to send test notification" });
    }
  });

  // Get notifications for current user
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const { getNotificationsForUser } = await import('./email-notifications');
      const notifications = await getNotificationsForUser(req.user!.id);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  // Mark notification as read
  app.patch("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { markNotificationAsRead } = await import('./email-notifications');
      const success = await markNotificationAsRead(id);
      
      if (!success) {
        return res.status(404).json({ message: "Notification not found" });
      }
      
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Get community stats
  app.get("/api/communities/:id/stats", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if user has access to this community
      const membership = await storage.getUserMembershipInCommunity(req.user!.id, id);
      if (!membership) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Get total members
      const members = await storage.getCommunityMembers(id);
      const totalMembers = members.length;
      
      // Count commanders
      const totalCommanders = members.filter(m => m.roles.includes('Commander')).length;
      
      // Count moderators
      const totalModerators = members.filter(m => m.roles.includes('CommunityModerator')).length;
      
      // Count admins
      const totalAdmins = members.filter(m => m.roles.some(role => ['SuperAdmin', 'InstitutionAdmin'].includes(role))).length;
      
      res.json({
        totalMembers,
        totalCommanders,
        totalModerators,
        totalAdmins
      });
    } catch (error) {
      console.error("Failed to fetch community stats:", error);
      res.status(500).json({ message: "Failed to fetch community stats" });
    }
  });

  // Create subgroup
  app.post("/api/subgroups", requireAuth, async (req, res) => {
    try {
      // Get user's current community context
      const userMemberships = await storage.getUserMemberships(req.user!.id);
      const currentCommunityId = userMemberships?.[0]?.communityId;
      if (!currentCommunityId) {
        return res.status(403).json({ message: "No community membership found" });
      }
      
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, currentCommunityId);
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { name, description } = req.body;
      if (!name?.trim()) {
        return res.status(400).json({ message: "Subgroup name is required" });
      }

      const subgroup = await storage.createSubgroup({
        communityId: currentCommunityId, 
        name: name.trim(),
        commanderId: req.user!.id, // Required field
      });

      res.json(subgroup);
    } catch (error) {
      console.error("Failed to create subgroup:", error);
      res.status(500).json({ message: "Failed to create subgroup" });
    }
  });

  // Get community subgroups
  app.get("/api/communities/:id/subgroups", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const subgroups = await storage.getSubgroupsByCommunity(id);
      res.json(subgroups);
    } catch (error) {
      console.error("Failed to fetch subgroups:", error);
      res.status(500).json({ message: "Failed to fetch subgroups" });
    }
  });

  // Update subgroup commander
  app.patch("/api/subgroups/:id/commander", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { commanderId } = req.body;
      
      // Get user's current community context
      const userMemberships = await storage.getUserMemberships(req.user!.id);
      const currentCommunityId = userMemberships?.[0]?.communityId;
      if (!currentCommunityId) {
        return res.status(403).json({ message: "No community membership found" });
      }
      
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, currentCommunityId);
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const subgroup = await storage.updateSubgroupCommander(id, commanderId);
      if (!subgroup) {
        return res.status(404).json({ message: "Subgroup not found" });
      }
      
      res.json(subgroup);
    } catch (error) {
      console.error("Failed to update commander:", error);
      res.status(500).json({ message: "Failed to update commander" });
    }
  });

  // Assign member to subgroup
  app.patch("/api/users/:userId/subgroup", requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
      const { subgroupId } = req.body;
      
      // Get user's current community context
      const userMemberships = await storage.getUserMemberships(req.user!.id);
      const currentCommunityId = userMemberships?.[0]?.communityId;
      if (!currentCommunityId) {
        return res.status(403).json({ message: "No community membership found" });
      }
      
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, currentCommunityId);
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      await storage.assignMemberToSubgroup(userId, subgroupId);
      res.json({ message: "Member assigned to subgroup successfully" });
    } catch (error) {
      console.error("Failed to assign member:", error);
      res.status(500).json({ message: "Failed to assign member to subgroup" });
    }
  });

  // Delete subgroup
  app.delete("/api/subgroups/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, 'default');
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      await storage.deleteSubgroup(id);
      res.json({ message: "Subgroup deleted successfully" });
    } catch (error) {
      console.error("Failed to delete subgroup:", error);
      res.status(500).json({ message: "Failed to delete subgroup" });
    }
  });

  // Get user's subgroup info
  app.get("/api/user/subgroup", requireAuth, async (req, res) => {
    try {
      const subgroupInfo = await storage.getUserSubgroupInfo(req.user!.id);
      res.json(subgroupInfo);
    } catch (error) {
      console.error("Failed to fetch user subgroup info:", error);
      res.status(500).json({ message: "Failed to fetch subgroup info" });
    }
  });

  // Get subgroup members
  app.get("/api/subgroups/:id/members", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const members = await storage.getSubgroupMembers(id);
      res.json(members);
    } catch (error) {
      console.error("Failed to fetch subgroup members:", error);
      res.status(500).json({ message: "Failed to fetch subgroup members" });
    }
  });

  // Generate invite code
  app.post("/api/communities/:id/invite-codes", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, id);
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      // Generate a secure random invite code
      const { nanoid } = await import('nanoid');
      const inviteCode = nanoid(16); // Generate clean 16-character random code
      
      // Set expiration to 7 days from now
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);
      
      // Store invite code in database
      const storedCode = await storage.createInviteCode({
        code: inviteCode,
        communityId: id,
        createdByUserId: req.user!.id,
        expiresAt
      });
      
      res.json({ 
        inviteCode,
        expiresAt: expiresAt.toISOString(),
        createdBy: req.user!.email,
        communityId: id
      });
    } catch (error) {
      console.error("Failed to generate invite code:", error);
      res.status(500).json({ message: "Failed to generate invite code" });
    }
  });

  // Leave community (self-removal)
  app.post("/api/communities/:communityId/leave", requireAuth, async (req, res) => {
    try {
      const { communityId } = req.params;
      const userId = req.user!.id;

      // Check if user is a member
      const membership = await storage.getUserMembershipInCommunity(userId, communityId);
      if (!membership) {
        return res.status(400).json({ message: "You are not a member of this community" });
      }

      // Delete the membership
      await db.delete(memberships).where(and(
        eq(memberships.userId, userId),
        eq(memberships.communityId, communityId)
      ));

      res.json({ message: "Successfully left the community" });
    } catch (error) {
      console.error("Failed to leave community:", error);
      res.status(500).json({ message: "Failed to leave community" });
    }
  });

  // Remove member from community
  app.delete("/api/communities/:communityId/members/:userId", requireAuth, async (req, res) => {
    try {
      const { communityId, userId } = req.params;
      
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, communityId);
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      // Can't remove yourself
      if (userId === req.user!.id) {
        return res.status(400).json({ message: "Cannot remove yourself from the community" });
      }

      // Get member to remove
      const memberToRemove = await storage.getUserMembershipInCommunity(userId, communityId);
      if (!memberToRemove) {
        return res.status(404).json({ message: "Member not found in community" });
      }

      // Remove the membership
      await db.delete(memberships).where(
        and(
          eq(memberships.userId, userId),
          eq(memberships.communityId, communityId)
        )
      );

      // Create audit log
      await storage.createAuditLog({
        actorId: req.user!.id,
        communityId: communityId,
        entity: "membership",
        entityId: memberToRemove.id,
        action: "delete",
        diff: { removed_user: userId, removed_roles: memberToRemove.roles },
      });

      res.json({ message: "Member removed successfully" });
    } catch (error) {
      console.error("Failed to remove member:", error);
      res.status(500).json({ message: "Failed to remove member" });
    }
  });

  // Import CSV data from Google Sheets
  app.post("/api/import/csv", requireAuth, async (req, res) => {
    try {
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, 'default');
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { csvData, columnMapping, importMonth, importYear } = req.body;

      if (!csvData || !columnMapping || !importMonth || !importYear) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      // Get user's current community context
      const userMemberships = await storage.getUserMemberships(req.user!.id);
      const currentCommunityId = userMemberships?.[0]?.communityId || 'default';

      const result = await storage.importCSVData(csvData, columnMapping, parseInt(importMonth), parseInt(importYear), currentCommunityId);
      
      // Create audit log
      await storage.createAuditLog({
        actorId: req.user!.id,
        communityId: currentCommunityId,
        entity: "dailyLog",
        entityId: "bulk_import",
        action: "create",
        diff: { importedCount: result.importedCount, month: importMonth, year: importYear },
      });

      res.json(result);
    } catch (error) {
      console.error('CSV import error:', error);
      res.status(500).json({ message: "Failed to import CSV data" });
    }
  });

  // Get unclaimed users (imported data that can be claimed)
  app.get("/api/unclaimed-users", requireAuth, async (req, res) => {
    try {
      const unclaimedUsers = await storage.getUnclaimedUsers();
      res.json(unclaimedUsers);
    } catch (error) {
      console.error("Error getting unclaimed users:", error);
      res.status(500).json({ 
        message: "Failed to get unclaimed users",
        error: (error as Error).message 
      });
    }
  });

  // Claim imported user data
  app.post("/api/claim-user", requireAuth, async (req, res) => {
    try {
      const { importedUserId } = req.body;
      
      if (!importedUserId) {
        return res.status(400).json({ message: "importedUserId is required" });
      }

      await storage.claimImportedUser(req.user!.id, importedUserId);
      res.json({ message: "User data claimed successfully" });
    } catch (error) {
      console.error("Error claiming user:", error);
      res.status(500).json({ 
        message: "Failed to claim user data",
        error: (error as Error).message 
      });
    }
  });

  // Preview CSV data before import
  app.post("/api/import/csv/preview", requireAuth, async (req, res) => {
    try {
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, 'default');
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { csvData } = req.body;
      if (!csvData) {
        return res.status(400).json({ message: "CSV data is required" });
      }

      const preview = await storage.previewCSVData(csvData);
      res.json(preview);
    } catch (error) {
      console.error('CSV preview error:', error);
      res.status(500).json({ message: "Failed to preview CSV data" });
    }
  });

  // Export data to CSV format (for Google Sheets import)
  app.get("/api/export/csv", requireAuth, async (req, res) => {
    try {
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, 'default');
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const exportData = await storage.getExportData();
      res.json(exportData);
    } catch (error) {
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  // Member Application Routes
  
  // Create a new member application (public endpoint)
  app.post("/api/member-applications", async (req, res) => {
    try {
      const applicationSchema = z.object({
        name: z.string().min(1, "Name is required").max(100, "Name too long"),
        email: z.string().email("Invalid email address"),
        message: z.string().max(1000, "Message too long").optional(),
        disciplineTargets: z.object({
          bibleReading: z.string().optional(),
          fasting: z.string().optional(),
          morningIntimacy: z.string().optional(),
          midnightPrayer: z.string().optional(),
          meditation: z.string().optional(),
          monthlyRetreat: z.string().optional(),
          prayerWalk: z.string().optional(),
          evangelism: z.string().optional(),
          completionOfNewTestament: z.string().optional(),
          silenceHour: z.string().optional()
        }),
        communityId: z.string()
      });
      
      const validated = applicationSchema.parse(req.body);
      
      const application = await storage.createMemberApplication({
        name: validated.name,
        email: validated.email,
        message: validated.message || '',
        disciplineTargets: validated.disciplineTargets,
        communityId: validated.communityId,
        status: 'Pending'
      });
      
      res.status(201).json(application);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error creating member application:", error);
      res.status(500).json({ message: "Failed to create application" });
    }
  });
  
  // Get all member applications for a community (admin only)
  app.get("/api/member-applications", requireAuth, async (req, res) => {
    try {
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, 'default');
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      
      const applications = await storage.getMemberApplicationsByCommunity('default');
      res.json(applications);
    } catch (error) {
      console.error("Error fetching member applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });
  
  // Update application status (admin only)
  app.patch("/api/member-applications/:id/status", requireAuth, async (req, res) => {
    try {
      // Get user's current community context
      const userMemberships = await storage.getUserMemberships(req.user!.id);
      const currentCommunityId = userMemberships?.[0]?.communityId;
      if (!currentCommunityId) {
        return res.status(403).json({ message: "No community membership found" });
      }
      
      // Check admin permissions
      const adminMembership = await storage.getUserMembershipInCommunity(req.user!.id, currentCommunityId);
      if (!adminMembership || !hasAnyRole(adminMembership.roles, ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'])) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      
      const updateSchema = z.object({
        status: z.enum(['Approved', 'Rejected']),
        reviewNotes: z.string().max(500, "Review notes too long").optional()
      });
      
      const validated = updateSchema.parse(req.body);
      
      const updatedApplication = await storage.updateMemberApplicationStatus(
        req.params.id,
        validated.status,
        req.user!.id,
        validated.reviewNotes
      );
      
      if (!updatedApplication) {
        return res.status(404).json({ message: "Application not found" });
      }

      // If approved, automatically create community membership and remove from queue
      if (validated.status === 'Approved') {
        try {
          // Create a new user account for the applicant
          const newUser = await storage.createUser({
            email: updatedApplication.email,
            displayName: updatedApplication.name,
            password: 'temp-password-123' // Will need to set password via password reset
          });

          // Create community membership
          await storage.createMembership({
            userId: newUser.id,
            communityId: currentCommunityId,
            roles: ['Member']
          });

          // Transfer discipline targets from application to user profile
          if (updatedApplication.disciplineTargets) {
            const targets = updatedApplication.disciplineTargets as any;
            await storage.createOrUpdateUserDisciplineTargets({
              userId: newUser.id,
              communityId: currentCommunityId,
              bibleReading: targets.bibleReading || null,
              fasting: targets.fasting || null,
              morningIntimacy: targets.morningIntimacy || null,
              midnightPrayer: targets.midnightPrayer || null,
              meditation: targets.meditation || null,
              monthlyRetreat: targets.monthlyRetreat || null,
              prayerWalk: targets.prayerWalk || null,
              evangelism: targets.evangelism || null,
              completionOfNewTestament: targets.completionOfNewTestament || null,
              silenceHour: targets.silenceHour || null
            });
          }

          // Remove the application from the queue since it's been processed
          await storage.deleteMemberApplication(req.params.id);

          // Create audit log for the new member
          await storage.createAuditLog({
            actorId: req.user!.id,
            communityId: currentCommunityId,
            entity: "membership", 
            entityId: newUser.id,
            action: "create",
            diff: { 
              reason: "Approved application",
              applicantName: updatedApplication.name,
              applicantEmail: updatedApplication.email
            }
          });

          res.json({ 
            message: "Application approved and member added to community",
            newMemberId: newUser.id,
            memberName: updatedApplication.name
          });
        } catch (membershipError) {
          console.error("Failed to create membership for approved application:", membershipError);
          // Still return success for the approval, but note the membership issue
          res.json({
            ...updatedApplication,
            warning: "Application approved but failed to create membership automatically"
          });
        }
      } else {
        // For rejected applications, just return the updated application
        res.json(updatedApplication);
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error updating application status:", error);
      res.status(500).json({ message: "Failed to update application status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
