import { Socket, Server as SocketIOServer } from "socket.io";
import { RoomService } from "../services/index.js";
import { handleSendMessage, handleEditMessage, handleDeleteMessage } from "./messaging.js";
import { handleJoinRoom, handleLeaveRoom, handleGetRoomMembers } from "./rooms.js";
import {
  handleNotify,
  handleMarkNotificationRead,
  handleMarkAllNotificationsRead,
} from "./notifications.js";
import { handlePrivateMessage } from "./privateMessages.js";

/**
 * Register all Socket.IO event handlers for a socket connection
 * @param io - Socket.IO server instance
 * @param socket - Socket connection instance
 */
export async function registerSocketHandlers(
  io: SocketIOServer,
  socket: Socket,
): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userId = (socket as any).userId as number;
  console.log(`✅ Registered handlers for authenticated user ${userId}`);

  // Subscribe user to their personal room for notifications
  socket.join(userId.toString());

  // Messaging handlers
  socket.on("send-message", (data, callback) => {
    handleSendMessage(socket, data)
      .catch((error) => {
        console.error("Error in send-message handler:", error);
      });
    if (callback && typeof callback === "function") callback();
  });

  socket.on("edit-message", (data, callback) => {
    handleEditMessage(socket, data)
      .catch((error) => {
        console.error("Error in edit-message handler:", error);
      });
    if (callback && typeof callback === "function") callback();
  });

  socket.on("delete-message", (data, callback) => {
    handleDeleteMessage(socket, data)
      .catch((error) => {
        console.error("Error in delete-message handler:", error);
      });
    if (callback && typeof callback === "function") callback();
  });

  // Room handlers
  socket.on("join-room", (data, callback) => {
    handleJoinRoom(socket, data)
      .catch((error) => {
        console.error("Error in join-room handler:", error);
      });
    if (callback && typeof callback === "function") callback();
  });

  socket.on("leave-room", (data, callback) => {
    handleLeaveRoom(socket, data)
      .catch((error) => {
        console.error("Error in leave-room handler:", error);
      });
    if (callback && typeof callback === "function") callback();
  });

  socket.on("get-room-members", (data, callback) => {
    handleGetRoomMembers(socket, data)
      .catch((error) => {
        console.error("Error in get-room-members handler:", error);
      });
    if (callback && typeof callback === "function") callback();
  });

  // Notification handlers
  socket.on("notify", (data, callback) => {
    handleNotify(socket, data)
      .catch((error) => {
        console.error("Error in notify handler:", error);
      });
    if (callback && typeof callback === "function") callback();
  });

  socket.on("mark-notification-read", (data, callback) => {
    handleMarkNotificationRead(socket, data)
      .catch((error) => {
        console.error("Error in mark-notification-read handler:", error);
      });
    if (callback && typeof callback === "function") callback();
  });

  socket.on("mark-all-notifications-read", (data, callback) => {
    handleMarkAllNotificationsRead(socket, data)
      .catch((error) => {
        console.error("Error in mark-all-notifications-read handler:", error);
      });
    if (callback && typeof callback === "function") callback();
  });

  // Private message handlers
  socket.on("private-message", (data, callback) => {
    handlePrivateMessage(socket, data)
      .catch((error) => {
        console.error("Error in private-message handler:", error);
      });
    if (callback && typeof callback === "function") callback();
  });

  // Disconnect handler - remove user from all rooms
  socket.on("disconnect", async () => {
    console.log(`👋 User ${userId} disconnected`);
    try {
      // Find all rooms user is in and remove them
      const allRooms = socket.rooms;
      for (const roomId of allRooms) {
        if (roomId !== socket.id) {
          // Skip socket's own ID
          const parsedRoomId = parseInt(roomId, 10);
          if (!Number.isNaN(parsedRoomId)) {
            try {
              await RoomService.removeMember(parsedRoomId, userId);
              console.log(
                `Removed user ${userId} from room ${parsedRoomId} on disconnect`,
              );
            } catch (error) {
              console.error(
                `Error removing user from room on disconnect: ${error}`,
              );
            }
          }
        }
      }
    } catch (error) {
      console.error("Error during disconnect cleanup:", error);
    }
  });
}
