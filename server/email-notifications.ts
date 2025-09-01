import { insertNotificationSchema, notifications, type InsertNotification, type Notification } from "@shared/schema";
import { db } from "./storage";
import { eq, and, desc } from "drizzle-orm";

export async function createNotification(notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>) {
  try {
    const validated = insertNotificationSchema.parse({
      ...notification,
      isRead: false,
    });
    
    const [newNotification] = await db
      .insert(notifications)
      .values(validated)
      .returning();
    
    // Log to console (commanders can see this in server logs)
    console.log(`📧 NOTIFICATION: ${notification.title}`);
    console.log(`   To User ID: ${notification.toUserId}`);
    console.log(`   Message: ${notification.message}`);
    console.log(`   Time: ${new Date().toLocaleString()}`);
    
    return newNotification;
  } catch (error) {
    console.error('Failed to create notification:', error);
    return null;
  }
}

export async function getNotificationsForUser(userId: string): Promise<Notification[]> {
  try {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.toUserId, userId))
      .orderBy(desc(notifications.createdAt));
  } catch (error) {
    console.error('Failed to get notifications:', error);
    return [];
  }
}

export async function markNotificationAsRead(notificationId: string): Promise<boolean> {
  try {
    const [updated] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId))
      .returning();
    
    return !!updated;
  } catch (error) {
    console.error('Failed to mark notification as read:', error);
    return false;
  }
}