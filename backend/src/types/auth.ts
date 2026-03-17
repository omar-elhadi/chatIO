import type { Request } from "express";

/**
 * Authenticated user object (safe to send to client)
 */
export interface AuthUser {
  id: number;
  email: string;
  username: string;
  avatar?: string | null;
  bio?: string | null;
  createdAt: Date;
}

/**
 * JWT token payload
 */
export interface TokenPayload {
  userId: number;
  iat?: number;
  exp?: number;
}

/**
 * Request body for login
 */
export interface AuthLoginRequest {
  email: string;
  password: string;
}

/**
 * Request body for registration
 */
export interface AuthRegisterRequest extends AuthLoginRequest {
  username: string;
}

/**
 * Authentication response (token + user)
 */
export interface AuthResponse {
  token: string;
  user: AuthUser;
}

/**
 * Extended Express Request with user ID from JWT
 */
export interface AuthenticatedRequest extends Request {
  userId?: number;
}
