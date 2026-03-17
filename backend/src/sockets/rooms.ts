import { Socket } from "socket.io";
import { RoomService, UserService } from "../services/index.js";
import { AppError } from "../middleware/errorHandler.js";

/**
 * Handle join-room event
 * Adds user to room and broadcasts user-joined event
 */
export async function handleJoinRoom(
  socket: Socket,
  data: { roomId: number },
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (socket as any).userId as number;

    if (!userId) {
      throw new AppError(401, "Not authenticated");
    }

    if (!data.roomId) {
      throw new AppError(400, "Room ID is required");
    }

    // Check if user is already in room
    const isAlreadyInRoom = await RoomService.isUserInRoom(
      data.roomId,
      userId,
    );

    // Add user to room if not already member
    if (!isAlreadyInRoom) {
      await RoomService.addMember(data.roomId, userId);
    }

    // Get room with members
    const room = await RoomService.findById(data.roomId);

    // Get user details
    const user = await UserService.findById(userId);

    // Subscribe socket to room channel
    socket.join(data.roomId.toString());

    // Get room members count
    const totalMembers = room.users.length;

    // Emit user-joined to room (excluding sender)
    socket.to(data.roomId.toString()).emit("user-joined", {
      success: true,
      data: {
        userId,
        username: user.username,
        totalMembers,
      },
    });

    // Emit join-confirmed to sender
    socket.emit("join-confirmed", {
      success: true,
      data: {
        roomId: data.roomId,
        room: {
          id: room.id,
          name: room.name,
          description: room.description,
          members: room.users.map((ur) => ({
            id: ur.user.id,
            username: ur.user.username,
            email: ur.user.email,
          })),
          totalMembers,
        },
      },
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
 * Handle leave-room event
 * Removes user from room and broadcasts user-left event
 */
export async function handleLeaveRoom(
  socket: Socket,
  data: { roomId: number },
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (socket as any).userId as number;

    if (!userId) {
      throw new AppError(401, "Not authenticated");
    }

    if (!data.roomId) {
      throw new AppError(400, "Room ID is required");
    }

    // Get user details before removing
    const user = await UserService.findById(userId);

    // Remove user from room
    await RoomService.removeMember(data.roomId, userId);

    // Unsubscribe socket from room channel
    socket.leave(data.roomId.toString());

    // Get updated room members count
    const room = await RoomService.findById(data.roomId);
    const totalMembers = room.users.length;

    // Emit user-left to room
    socket.to(data.roomId.toString()).emit("user-left", {
      success: true,
      data: {
        userId,
        username: user.username,
        totalMembers,
      },
    });

    // Emit leave-confirmed to sender
    socket.emit("leave-confirmed", {
      success: true,
      data: { roomId: data.roomId },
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
 * Handle get-room-members event
 * Fetches room and emits room-members event
 */
export async function handleGetRoomMembers(
  socket: Socket,
  data: { roomId: number },
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (socket as any).userId as number;

    if (!userId) {
      throw new AppError(401, "Not authenticated");
    }

    if (!data.roomId) {
      throw new AppError(400, "Room ID is required");
    }

    // Verify user is in room
    const isInRoom = await RoomService.isUserInRoom(
      data.roomId,
      userId,
    );
    if (!isInRoom) {
      throw new AppError(403, "You are not a member of this room");
    }

    // Fetch room with members
    const room = await RoomService.findById(data.roomId);

    // Emit room-members to sender
    socket.emit("room-members", {
      success: true,
      data: {
        roomId: data.roomId,
        members: room.users.map((ur) => ({
          id: ur.user.id,
          username: ur.user.username,
          email: ur.user.email,
          joinedAt: ur.joinedAt,
        })),
        totalMembers: room.users.length,
      },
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
