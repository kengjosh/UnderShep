// Simple notification system without external email service
export interface Notification {
  id: string;
  toUserId: string;
  fromUserId: string;
  type: 'question' | 'meeting' | 'answer';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

// In-memory notification store (in production, this would be in database)
const notifications: Notification[] = [];

export function createNotification(notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>) {
  const newNotification: Notification = {
    ...notification,
    id: Math.random().toString(36).substr(2, 9),
    isRead: false,
    createdAt: new Date()
  };
  
  notifications.push(newNotification);
  
  // For now, just log to console (commanders can see this in server logs)
  console.log(`📧 NOTIFICATION: ${notification.title}`);
  console.log(`   To: atem3joshua@gmail.com`);
  console.log(`   Message: ${notification.message}`);
  console.log(`   Time: ${new Date().toLocaleString()}`);
  
  return newNotification;
}

export function getNotificationsForUser(userId: string): Notification[] {
  return notifications.filter(n => n.toUserId === userId);
}

export function markNotificationAsRead(notificationId: string): boolean {
  const notification = notifications.find(n => n.id === notificationId);
  if (notification) {
    notification.isRead = true;
    return true;
  }
  return false;
}