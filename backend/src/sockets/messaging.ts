import { Socket } from "socket.io";
import { MessageService, RoomService } from "../services/index.js";
import { AppError } from "../middleware/errorHandler.js";

/**
 * Handle send-message event
 * Validates user is in room, creates message, and emits to room
 */
export async function handleSendMessage(
  socket: Socket,
  data: { roomId: number; content: string; attachmentUrl?: string },
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (socket as any).userId as number;

    if (!userId) {
      throw new AppError(401, "Not authenticated");
    }

    if (!data.roomId || !data.content) {
      throw new AppError(400, "Room ID and message content are required");
    }

    // Validate user is in room
    const isInRoom = await RoomService.isUserInRoom(
      data.roomId,
      userId,
    );
    if (!isInRoom) {
      throw new AppError(403, "You are not a member of this room");
    }

    // Create message
    const message = await MessageService.create(
      data.roomId,
      userId,
      data.content,
      data.attachmentUrl,
    );

    // Emit message-sent to sender
    socket.emit("message-sent", {
      success: true,
      data: message,
    });

    // Emit new-message to room members
    socket.to(data.roomId.toString()).emit("new-message", {
      success: true,
      data: message,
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
 * Handle edit-message event
 * Validates user owns message and updates it
 */
export async function handleEditMessage(
  socket: Socket,
  data: { messageId: number; content: string },
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (socket as any).userId as number;

    if (!userId) {
      throw new AppError(401, "Not authenticated");
    }

    if (!data.messageId || !data.content) {
      throw new AppError(400, "Message ID and content are required");
    }

    // Verify user owns message
    const message = await MessageService.findById(data.messageId);
    if (message.userId !== userId) {
      throw new AppError(403, "You can only edit your own messages");
    }

    // Update message
    const updatedMessage = await MessageService.update(
      data.messageId,
      data.content,
    );

    // Emit message-updated to room
    socket.to(message.roomId.toString()).emit("message-updated", {
      success: true,
      data: updatedMessage,
    });

    // Emit to sender
    socket.emit("message-updated", {
      success: true,
      data: updatedMessage,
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
 * Handle delete-message event
 * Validates user owns message and deletes it
 */
export async function handleDeleteMessage(
  socket: Socket,
  data: { messageId: number },
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (socket as any).userId as number;

    if (!userId) {
      throw new AppError(401, "Not authenticated");
    }

    if (!data.messageId) {
      throw new AppError(400, "Message ID is required");
    }

    // Verify user owns message
    const message = await MessageService.findById(data.messageId);
    if (message.userId !== userId) {
      throw new AppError(403, "You can only delete your own messages");
    }

    // Delete message
    await MessageService.delete(data.messageId);

    // Emit message-deleted to room
    socket.to(message.roomId.toString()).emit("message-deleted", {
      success: true,
      data: { messageId: data.messageId },
    });

    // Emit to sender
    socket.emit("message-deleted", {
      success: true,
      data: { messageId: data.messageId },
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
