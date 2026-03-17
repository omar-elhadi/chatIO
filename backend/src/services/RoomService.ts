import { prisma } from "../db.js";
import { AppError } from "../middleware/errorHandler.js";

export class RoomService {
  /**
   * Find a room by ID with members
   * @param roomId - Room ID
   * @returns Room object with members or null if not found
   */
  static async findById(roomId: number) {
    if (!roomId) throw new AppError(400, "Room ID required");

    try {
      const room = await prisma.room.findUnique({
        where: { id: roomId },
        include: {
          users: {
            include: {
              user: true,
            },
          },
          owner: true,
          messages: {
            take: 10,
            orderBy: { createdAt: "desc" },
          },
        },
      });

      if (!room) throw new AppError(404, "Room not found");
      return room;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error finding room by ID");
    }
  }

  /**
   * Find all rooms
   * @returns Array of all rooms
   */
  static async findAll() {
    try {
      const rooms = await prisma.room.findMany({
        include: {
          owner: true,
          users: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return rooms;
    } catch (error) {
      throw new AppError(500, "Error fetching rooms");
    }
  }

  /**
   * Create a new room
   * @param name - Room name
   * @param description - Room description
   * @param creatorId - User ID of the creator
   * @returns Created room object
   */
  static async create(
    name: string,
    description: string | null | undefined,
    creatorId: number,
  ) {
    if (!name) throw new AppError(400, "Room name is required");
    if (!creatorId) throw new AppError(400, "Creator ID is required");

    try {
      // Check if room name already exists
      const existingRoom = await prisma.room.findUnique({
        where: { name },
      });

      if (existingRoom) {
        throw new AppError(409, "Room with this name already exists");
      }

      const room = await prisma.room.create({
        data: {
          name,
          description: description || null,
          ownerId: creatorId,
        },
        include: {
          owner: true,
        },
      });

      // Add creator as first member
      await prisma.userRoom.create({
        data: {
          userId: creatorId,
          roomId: room.id,
        },
      });

      return room;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error creating room");
    }
  }

  /**
   * Add a member to a room
   * @param roomId - Room ID
   * @param userId - User ID to add
   * @returns Created UserRoom relation
   */
  static async addMember(roomId: number, userId: number) {
    if (!roomId) throw new AppError(400, "Room ID required");
    if (!userId) throw new AppError(400, "User ID required");

    try {
      // Verify room and user exist
      await this.findById(roomId);
      // Using a simple query to check user exists
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });
      if (!user) throw new AppError(404, "User not found");

      // Check if already a member
      const existingMember = await prisma.userRoom.findUnique({
        where: {
          userId_roomId: { userId, roomId },
        },
      });

      if (existingMember) {
        throw new AppError(409, "User is already a member of this room");
      }

      const userRoom = await prisma.userRoom.create({
        data: {
          userId,
          roomId,
        },
      });

      return userRoom;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error adding member to room");
    }
  }

  /**
   * Remove a member from a room
   * @param roomId - Room ID
   * @param userId - User ID to remove
   */
  static async removeMember(roomId: number, userId: number) {
    if (!roomId) throw new AppError(400, "Room ID required");
    if (!userId) throw new AppError(400, "User ID required");

    try {
      // Ensure membership exists
      const userRoom = await prisma.userRoom.findUnique({
        where: {
          userId_roomId: { userId, roomId },
        },
      });

      if (!userRoom) {
        throw new AppError(404, "User is not a member of this room");
      }

      await prisma.userRoom.delete({
        where: {
          userId_roomId: { userId, roomId },
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error removing member from room");
    }
  }

  /**
   * Update room data
   * @param roomId - Room ID
   * @param data - Partial room data to update
   * @returns Updated room object
   */
  static async updateRoom(roomId: number, data: Record<string, unknown>) {
    if (!roomId) throw new AppError(400, "Room ID required");
    if (!data || Object.keys(data).length === 0) {
      throw new AppError(400, "No data to update");
    }

    try {
      // Ensure room exists
      await this.findById(roomId);

      const room = await prisma.room.update({
        where: { id: roomId },
        data,
      });

      return room;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error updating room");
    }
  }

  /**
   * Check if a user is a member of a room
   * @param roomId - Room ID
   * @param userId - User ID
   * @returns Boolean indicating membership
   */
  static async isUserInRoom(roomId: number, userId: number) {
    if (!roomId) throw new AppError(400, "Room ID required");
    if (!userId) throw new AppError(400, "User ID required");

    try {
      const userRoom = await prisma.userRoom.findUnique({
        where: {
          userId_roomId: { userId, roomId },
        },
      });

      return !!userRoom;
    } catch (error) {
      throw new AppError(500, "Error checking room membership");
    }
  }

  /**
   * Delete a room
   * @param roomId - Room ID
   */
  static async deleteRoom(roomId: number) {
    if (!roomId) throw new AppError(400, "Room ID required");

    try {
      // Ensure room exists
      await this.findById(roomId);

      // Delete all associated user-room relations
      await prisma.userRoom.deleteMany({
        where: { roomId },
      });

      // Delete all messages in the room
      await prisma.message.deleteMany({
        where: { roomId },
      });

      // Delete the room
      await prisma.room.delete({
        where: { id: roomId },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error deleting room");
    }
  }
}
