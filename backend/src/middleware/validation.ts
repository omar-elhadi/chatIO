// backend/src/middleware/validation.ts
import { body, validationResult } from "express-validator";
import xss from "xss";
import type { Request, Response, NextFunction } from "express";
import { AppError, asyncHandler } from "./errorHandler.js";

/**
 * Sanitize input string to prevent XSS attacks
 * Removes all HTML tags and suspicious content
 */
export function sanitizeInput(input: string): string {
  return xss(input, {
    whiteList: {}, // No HTML tags allowed
    stripIgnoreTag: true,
  });
}

/**
 * Middleware to handle express-validator errors
 * Collects all validation errors and throws AppError with 400 status
 */
export const handleValidationErrors = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const errorMessages = errors
        .array()
        .map((error) => error.msg)
        .join(", ");

      throw new AppError(400, `Validation error: ${errorMessages}`);
    }

    next();
  },
);

/**
 * Email validation
 * Standard RFC email validation
 */
export const validateEmail = () =>
  body("email")
    .trim()
    .isEmail()
    .withMessage("Invalid email address")
    .normalizeEmail();

/**
 * Password validation
 * Requirements:
 * - At least 8 characters
 * - At least one uppercase letter (A-Z)
 * - At least one number (0-9)
 * - At least one special character (!@#$%^&*)
 */
export const validatePassword = () =>
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[!@#$%^&*]/)
    .withMessage("Password must contain at least one special character (!@#$%^&*)");

/**
 * Username validation
 * Requirements:
 * - 3-30 characters
 * - Only alphanumeric and underscores
 */
export const validateUsername = () =>
  body("username")
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Username must be 3-30 characters")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username can only contain letters, numbers, and underscores");

/**
 * Chat message validation
 * Requirements:
 * - 1-5000 characters
 * - XSS sanitized
 */
export const validateMessage = () =>
  body("message")
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage("Message must be 1-5000 characters")
    .customSanitizer((value) => sanitizeInput(value));

/**
 * Room name validation
 * Requirements:
 * - 3-50 characters
 * - XSS sanitized
 */
export const validateRoomName = () =>
  body("roomName")
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("Room name must be 3-50 characters")
    .customSanitizer((value) => sanitizeInput(value));

/**
 * Bio validation (optional user bio)
 * Requirements:
 * - Maximum 500 characters
 * - XSS sanitized
 */
export const validateBio = () =>
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Bio must be maximum 500 characters")
    .customSanitizer((value) => sanitizeInput(value));

/**
 * URL validation (for avatar URLs, attachments, etc)
 * Requirements:
 * - Valid URL format
 */
export const validateURL = (field: string) =>
  body(field)
    .optional()
    .isURL()
    .withMessage(`${field} must be a valid URL`);
