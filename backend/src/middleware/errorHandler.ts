// backend/src/middleware/errorHandler.ts
import type { Request, Response, NextFunction } from "express";

/**
 * Custom error class with HTTP status code
 * Used throughout the application for consistent error handling
 */
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true,
  ) {
    super(message);
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handling middleware
 * Should be registered LAST in middleware chain
 * Express error handlers require all 4 parameters even if not all are used
 */
/* eslint-disable @typescript-eslint/no-unused-vars */
export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  /* eslint-enable @typescript-eslint/no-unused-vars */
  // Handle our custom AppError
  if (err instanceof AppError) {
    if (err.isOperational) {
      res.status(err.statusCode).json({
        status: "error",
        message: err.message,
        statusCode: err.statusCode,
      });
      return;
    }
    // For non-operational errors, log and send generic message
    console.error("Non-operational error:", err);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
    return;
  }

  // Handle unhandled errors (should rarely happen)
  console.error("Unhandled error:", err);
  res.status(500).json({
    status: "error",
    message: "Internal server error",
    ...(process.env.NODE_ENV === "development" && {
      error: err instanceof Error ? err.message : "Unknown error",
    }),
  });
};

/**
 * Middleware to catch async errors and pass to errorHandler
 * Wrap route handlers with this
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) => (req: Request, res: Response, next: NextFunction): void => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
