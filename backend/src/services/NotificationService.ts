import { prisma } from "../db.js";
import { AppError } from "../middleware/errorHandler.js";

export type NotificationType =
  | "MESSAGE"
  | "ROOM_INVITE"
  | "MENTION"
  | "FRIEND_REQUEST"
  | "FILE_UPLOAD";

export class NotificationService {
  /**
   * Create a new notification
   * @param userId - User ID to notify
   * @param type - Notification type
   * @param data - Additional notification data (JSON)
   * @returns Created notification object
   */
  static async create(
    userId: number,
    type: NotificationType,
    data: Record<string, unknown>,
  ) {
    if (!userId) throw new AppError(400, "User ID required");
    if (!type) throw new AppError(400, "Notification type is required");

    try {
      const notification = await prisma.notification.create({
        data: {
          userId,
          type,
          relatedId: data?.relatedId ? Number(data.relatedId) : null,
        },
        include: {
          user: true,
        },
      });

      return notification;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error creating notification");
    }
  }

  /**
   * Find all notifications for a user
   * @param userId - User ID
   * @returns Array of notifications ordered by createdAt DESC
   */
  static async findForUser(userId: number) {
    if (!userId) throw new AppError(400, "User ID required");

    try {
      const notifications = await prisma.notification.findMany({
        where: { userId },
        include: {
          user: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return notifications;
    } catch (error) {
      throw new AppError(500, "Error fetching notifications");
    }
  }

  /**
   * Get unread notifications for a user
   * @param userId - User ID
   * @returns Array of unread notifications
   */
  static async getUnread(userId: number) {
    if (!userId) throw new AppError(400, "User ID required");

    try {
      const notifications = await prisma.notification.findMany({
        where: {
          userId,
          read: false,
        },
        include: {
          user: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return notifications;
    } catch (error) {
      throw new AppError(500, "Error fetching unread notifications");
    }
  }

  /**
   * Mark a notification as read
   * @param notificationId - Notification ID
   * @returns Updated notification object
   */
  static async markAsRead(notificationId: number) {
    if (!notificationId) throw new AppError(400, "Notification ID required");

    try {
      const notification = await prisma.notification.findUnique({
        where: { id: notificationId },
      });

      if (!notification) {
        throw new AppError(404, "Notification not found");
      }

      const updated = await prisma.notification.update({
        where: { id: notificationId },
        data: { read: true },
        include: {
          user: true,
        },
      });

      return updated;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error marking notification as read");
    }
  }

  /**
   * Mark all notifications as read for a user
   * @param userId - User ID
   * @returns Number of notifications updated
   */
  static async markAllAsRead(userId: number) {
    if (!userId) throw new AppError(400, "User ID required");

    try {
      const result = await prisma.notification.updateMany({
        where: {
          userId,
          read: false,
        },
        data: { read: true },
      });

      return result.count;
    } catch (error) {
      throw new AppError(500, "Error marking all notifications as read");
    }
  }

  /**
   * Delete a notification
   * @param notificationId - Notification ID
   */
  static async delete(notificationId: number) {
    if (!notificationId) throw new AppError(400, "Notification ID required");

    try {
      const notification = await prisma.notification.findUnique({
        where: { id: notificationId },
      });

      if (!notification) {
        throw new AppError(404, "Notification not found");
      }

      await prisma.notification.delete({
        where: { id: notificationId },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error deleting notification");
    }
  }

  /**
   * Delete all notifications for a user
   * @param userId - User ID
   * @returns Number of notifications deleted
   */
  static async deleteAll(userId: number) {
    if (!userId) throw new AppError(400, "User ID required");

    try {
      const result = await prisma.notification.deleteMany({
        where: { userId },
      });

      return result.count;
    } catch (error) {
      throw new AppError(500, "Error deleting all notifications");
    }
  }
}
