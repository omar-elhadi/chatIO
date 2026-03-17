import type { Response, NextFunction } from "express";
import { verifyJWT } from "../utils/auth.js";
import { extractTokenFromHeader } from "../utils/tokenExtractor.js";
import { AppError } from "./errorHandler.js";
import type { AuthenticatedRequest } from "../types/auth.js";

/**
 * REST API middleware to verify JWT token
 * Extracts token from Authorization: Bearer <token> header
 * Sets req.userId if valid, throws 401 otherwise
 */
export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = (req.headers as Record<string, string>).authorization;
  const token = extractTokenFromHeader(authHeader);

  if (!token) {
    throw new AppError(401, "Authorization header missing or invalid");
  }

  const payload = verifyJWT(token);

  if (!payload) {
    throw new AppError(401, "Invalid or expired token");
  }

  req.userId = payload.userId;
  next();
};

/**
 * Socket.IO middleware to verify JWT token
 * Extracts token from socket.handshake.auth.token
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
export const socketAuthMiddleware = (socket: any, next: any): void => {
  try {
    const token = socket.handshake?.auth?.token;

    if (!token) {
      return next(new AppError(401, "Authentication token required"));
    }

    const payload = verifyJWT(token);

    if (!payload) {
      return next(new AppError(401, "Invalid or expired token"));
    }

    // Attach userId to socket object for later use
    socket.userId = payload.userId;
    socket.authenticated = true;

    next();
  } catch {
    next(new AppError(401, "Authentication failed"));
  }
};
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * Optional authentication middleware (doesn't fail if not authenticated)
 */
export const optionalAuthMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = (req.headers as Record<string, string>).authorization;
  const token = extractTokenFromHeader(authHeader);

  if (token) {
    const payload = verifyJWT(token);
    if (payload) {
      req.userId = payload.userId;
    }
  }

  next();
};
