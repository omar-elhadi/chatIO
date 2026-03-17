import { Socket } from "socket.io";
import { MessageService, UserService } from "../services/index.js";
import { AppError } from "../middleware/errorHandler.js";

/**
 * Handle private-message event
 * Sends a private message and emits to recipient if online
 */
export async function handlePrivateMessage(
  socket: Socket,
  data: { recipientId: number; content: string; attachmentUrl?: string },
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (socket as any).userId as number;

    if (!userId) {
      throw new AppError(401, "Not authenticated");
    }

    if (!data.recipientId || !data.content) {
      throw new AppError(400, "Recipient ID and message content are required");
    }

    if (userId === data.recipientId) {
      throw new AppError(400, "Cannot send message to yourself");
    }

    // Verify recipient exists
    await UserService.findById(data.recipientId);

    // Create private message
    const message = await MessageService.createPrivateMessage(
      userId,
      data.recipientId,
      data.content,
      data.attachmentUrl,
    );

    // Emit message-sent to sender
    socket.emit("private-message-sent", {
      success: true,
      data: message,
    });

    // Emit new-private-message to recipient (if online)
    // Recipient is subscribed to their own userId room
    socket.to(data.recipientId.toString()).emit("new-private-message", {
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
