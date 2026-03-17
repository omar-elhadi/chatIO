import { Socket } from "socket.io";
import { NotificationService } from "../services/index.js";
import { AppError } from "../middleware/errorHandler.js";
import type { NotificationType } from "../services/NotificationService.js";

/**
 * Handle notify event
 * Creates notification and emits to target user
 */
export async function handleNotify(
  socket: Socket,
  data: {
    targetUserId: number;
    type: NotificationType;
    relatedId?: number;
  },
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (socket as any).userId as number;

    if (!userId) {
      throw new AppError(401, "Not authenticated");
    }

    if (!data.targetUserId || !data.type) {
      throw new AppError(400, "Target user ID and notification type are required");
    }

    // Create notification
    const notification = await NotificationService.create(
      data.targetUserId,
      data.type,
      { relatedId: data.relatedId },
    );

    // Emit notification to target user (using their userId as room)
    socket.to(data.targetUserId.toString()).emit("notification", {
      success: true,
      data: notification,
    });

    // Emit confirm to sender
    socket.emit("notification-sent", {
      success: true,
      data: notification,
    });
  } catch (error) {
    if (error instanceof AppError) {
      socket.emit("error", {
        message: error.message,
        code: error.statusCode,
      });
    } else {
      socket.emit("error", {
        message: "Internal server error",
        code: 500,
      });
    }
  }
}

/**
 * Handle mark-notification-read event
 * Marks notification as read
 */
export async function handleMarkNotificationRead(
  socket: Socket,
  data: { notificationId: number },
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (socket as any).userId as number;

    if (!userId) {
      throw new AppError(401, "Not authenticated");
    }

    if (!data.notificationId) {
      throw new AppError(400, "Notification ID is required");
    }

    // Mark as read
    const notification = await NotificationService.markAsRead(
      data.notificationId,
    );

    // Verify notification belongs to user
    if (notification.userId !== userId) {
      throw new AppError(403, "You can only mark your own notifications as read");
    }

    // Emit notification-read to sender
    socket.emit("notification-read", {
      success: true,
      data: notification,
    });
  } catch (error) {
    if (error instanceof AppError) {
      socket.emit("error", {
        message: error.message,
        code: error.statusCode,
      });
    } else {
      socket.emit("error", {
        message: "Internal server error",
        code: 500,
      });
    }
  }
}

/**
 * Handle mark-all-notifications-read event
 * Marks all notifications as read for the user
 */
export async function handleMarkAllNotificationsRead(
  socket: Socket,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _data?: Record<string, unknown>,
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (socket as any).userId as number;

    if (!userId) {
      throw new AppError(401, "Not authenticated");
    }

    // Mark all as read
    const count = await NotificationService.markAllAsRead(userId);

    // Emit all-notifications-read to sender
    socket.emit("all-notifications-read", {
      success: true,
      data: { count },
    });
  } catch (error) {
    if (error instanceof AppError) {
      socket.emit("error", {
        message: error.message,
        code: error.statusCode,
      });
    } else {
      socket.emit("error", {
        message: "Internal server error",
        code: 500,
      });
    }
  }
}
