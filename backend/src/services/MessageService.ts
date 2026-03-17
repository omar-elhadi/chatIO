import { prisma } from "../db.js";
import { AppError } from "../middleware/errorHandler.js";

export class MessageService {
  /**
   * Find a message by ID
   * @param messageId - Message ID
   * @returns Message object or null if not found
   */
  static async findById(messageId: number) {
    if (!messageId) throw new AppError(400, "Message ID required");

    try {
      const message = await prisma.message.findUnique({
        where: { id: messageId },
        include: {
          user: true,
          room: true,
        },
      });

      if (!message) throw new AppError(404, "Message not found");
      return message;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error finding message by ID");
    }
  }

  /**
   * Find messages by room
   * @param roomId - Room ID
   * @param limit - Number of messages to return (default: 50)
   * @param offset - Pagination offset (default: 0)
   * @returns Array of messages ordered by createdAt DESC
   */
  static async findByRoom(
    roomId: number,
    limit = 50,
    offset = 0,
  ) {
    if (!roomId) throw new AppError(400, "Room ID required");
    if (limit < 1 || limit > 100) throw new AppError(400, "Limit must be between 1 and 100");
    if (offset < 0) throw new AppError(400, "Offset must be non-negative");

    try {
      const messages = await prisma.message.findMany({
        where: { roomId },
        include: {
          user: true,
        },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      });

      return messages;
    } catch (error) {
      throw new AppError(500, "Error fetching messages by room");
    }
  }

  /**
   * Create a new message
   * @param roomId - Room ID
   * @param userId - User ID of sender
   * @param content - Message content
   * @param attachmentUrl - Optional attachment URL
   * @returns Created message object
   */
  static async create(
    roomId: number,
    userId: number,
    content: string,
    attachmentUrl?: string,
  ) {
    if (!roomId) throw new AppError(400, "Room ID required");
    if (!userId) throw new AppError(400, "User ID required");
    if (!content || typeof content !== "string") {
      throw new AppError(400, "Message content is required");
    }

    try {
      const message = await prisma.message.create({
        data: {
          content: content.trim(),
          roomId,
          userId,
          attachmentUrl: attachmentUrl || null,
        },
        include: {
          user: true,
          room: true,
        },
      });

      return message;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error creating message");
    }
  }

  /**
   * Update a message
   * @param messageId - Message ID
   * @param content - New message content
   * @returns Updated message object
   */
  static async update(messageId: number, content: string) {
    if (!messageId) throw new AppError(400, "Message ID required");
    if (!content || typeof content !== "string") {
      throw new AppError(400, "Message content is required");
    }

    try {
      // Ensure message exists
      await this.findById(messageId);

      const message = await prisma.message.update({
        where: { id: messageId },
        data: {
          content: content.trim(),
        },
        include: {
          user: true,
          room: true,
        },
      });

      return message;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error updating message");
    }
  }

  /**
   * Delete a message
   * @param messageId - Message ID
   */
  static async delete(messageId: number) {
    if (!messageId) throw new AppError(400, "Message ID required");

    try {
      // Ensure message exists
      await this.findById(messageId);

      await prisma.message.delete({
        where: { id: messageId },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error deleting message");
    }
  }

  /**
   * Search messages
   * @param query - Search query string
   * @param roomId - Optional room ID to limit search scope
   * @param limit - Number of results to return (default: 20)
   * @returns Array of matching messages
   */
  static async search(
    query: string,
    roomId?: number,
    limit = 20,
  ) {
    if (!query || typeof query !== "string") {
      throw new AppError(400, "Search query is required");
    }
    if (limit < 1 || limit > 100) throw new AppError(400, "Limit must be between 1 and 100");

    try {
      const messages = await prisma.message.findMany({
        where: {
          ...(roomId && { roomId }),
          content: {
            contains: query,
            mode: "insensitive",
          },
        },
        include: {
          user: true,
          room: true,
        },
        orderBy: { createdAt: "desc" },
        take: limit,
      });

      return messages;
    } catch (error) {
      throw new AppError(500, "Error searching messages");
    }
  }

  /**
   * Create a private message
   * @param fromId - User ID of sender
   * @param toId - User ID of recipient
   * @param content - Message content
   * @param attachmentUrl - Optional attachment URL
   * @returns Created private message object
   */
  static async createPrivateMessage(
    fromId: number,
    toId: number,
    content: string,
    attachmentUrl?: string,
  ) {
    if (!fromId) throw new AppError(400, "Sender ID required");
    if (!toId) throw new AppError(400, "Recipient ID required");
    if (fromId === toId) throw new AppError(400, "Cannot send message to yourself");
    if (!content || typeof content !== "string") {
      throw new AppError(400, "Message content is required");
    }

    try {
      const privateMessage = await prisma.privateMessage.create({
        data: {
          content: content.trim(),
          fromId,
          toId,
          attachmentUrl: attachmentUrl || null,
        },
        include: {
          from: true,
          to: true,
        },
      });

      return privateMessage;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error creating private message");
    }
  }

  /**
   * Get private messages between two users
   * @param userId1 - First user ID
   * @param userId2 - Second user ID
   * @param limit - Number of messages to return (default: 50)
   * @param offset - Pagination offset (default: 0)
   * @returns Array of private messages ordered by createdAt DESC
   */
  static async getPrivateMessages(
    userId1: number,
    userId2: number,
    limit = 50,
    offset = 0,
  ) {
    if (!userId1) throw new AppError(400, "User ID 1 required");
    if (!userId2) throw new AppError(400, "User ID 2 required");
    if (limit < 1 || limit > 100) throw new AppError(400, "Limit must be between 1 and 100");
    if (offset < 0) throw new AppError(400, "Offset must be non-negative");

    try {
      const messages = await prisma.privateMessage.findMany({
        where: {
          OR: [
            { fromId: userId1, toId: userId2 },
            { fromId: userId2, toId: userId1 },
          ],
        },
        include: {
          from: true,
          to: true,
        },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      });

      return messages;
    } catch (error) {
      throw new AppError(500, "Error fetching private messages");
    }
  }

  /**
   * Check if a user can access a private message
   * @param userId - User ID to check
   * @param privateMessageId - Private message ID
   * @returns true if user can access the message, false otherwise
   */
  static async canAccessPrivateMessage(userId: number, privateMessageId: number): Promise<boolean> {
    if (!userId) throw new AppError(400, "User ID required");
    if (!privateMessageId) throw new AppError(400, "Private message ID required");

    try {
      const message = await prisma.privateMessage.findUnique({
        where: { id: privateMessageId },
      });

      if (!message) return false;
      return message.fromId === userId || message.toId === userId;
    } catch (error) {
      throw new AppError(500, "Error checking message access");
    }
  }

  /**
   * Mark a private message as read
   * @param messageId - Private message ID
   * @returns Updated private message object
   */
  static async markPrivateMessageAsRead(messageId: number) {
    if (!messageId) throw new AppError(400, "Message ID required");

    try {
      const message = await prisma.privateMessage.update({
        where: { id: messageId },
        data: { read: true },
        include: {
          from: true,
          to: true,
        },
      });

      return message;
    } catch (error) {
      throw new AppError(500, "Error marking message as read");
    }
  }
}
