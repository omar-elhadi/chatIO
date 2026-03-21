import { Socket } from "socket.io";

/**
 * Authenticated Socket with user information attached
 * Extends Socket.IO's base Socket type with custom properties added by authentication middleware
 */
export interface AuthenticatedSocket extends Socket {
  userId: number;
  authenticated: boolean;
}

/**
 * Message creation payload from client
 */
export interface MessageEventPayload {
  roomId: number;
  content: string;
  mentions?: number[];
}

/**
 * Message edit payload from client
 */
export interface EditMessagePayload {
  messageId: number;
  content: string;
}

/**
 * Message deletion payload from client
 */
export interface DeleteMessagePayload {
  messageId: number;
}

/**
 * Room join/leave payload
 */
export interface RoomEventPayload {
  roomId: number;
}

/**
 * Get room members payload
 */
export interface GetRoomMembersPayload {
  roomId: number;
}

/**
 * User typing indicator payload
 */
export interface TypingIndicatorPayload {
  roomId: number;
  isTyping: boolean;
}

/**
 * Notification payload
 */
export interface NotificationEventPayload {
  userId: number;
  type: "mention" | "message" | "room-update" | "typing";
  data: Record<string, unknown>;
}

/**
 * Mark notification as read
 */
export interface MarkNotificationReadPayload {
  notificationId: number;
}

/**
 * Private message payload
 */
export interface PrivateMessagePayload {
  recipientId: number;
  content: string;
  mentions?: number[];
}

/**
 * Socket event callback function type
 * Used for acknowledgments from server to client
 */
export type SocketCallback = (error?: Error | null, data?: unknown) => void;

/**
 * Socket event handler function type
 */
export type SocketEventHandler<T> = (
  socket: AuthenticatedSocket,
  payload: T,
) => Promise<void>;
