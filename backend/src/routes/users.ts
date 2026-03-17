import express from "express";
import type { Request, Response } from "express";
import { body, param, query, validationResult } from "express-validator";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { AppError, asyncHandler } from "../middleware/errorHandler.js";
import { UserService } from "../services/index.js";
import { prisma } from "../db.js";
import type { AuthenticatedRequest } from "../types/auth.js";

const router = express.Router();

/**
 * Middleware to handle validation errors
 */
const handleValidationErrors = asyncHandler(
  async (req: Request, res: Response, next) => {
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
 * GET /api/users/:userId
 * Get user profile
 */
router.get(
  "/:userId",
  param("userId")
    .isInt({ min: 1 })
    .withMessage("User ID must be a positive integer"),
  handleValidationErrors,
  asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params;
    const user = await UserService.findById(Number(userId));

    // Return safe user data (without passwordHash)
    const safeUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      avatar: user.avatar,
      bio: user.bio,
      createdAt: user.createdAt,
    };

    res.json({ success: true, data: safeUser });
  }),
);

/**
 * PUT /api/users/:userId
 * Update user profile (self-only access)
 */
router.put(
  "/:userId",
  authMiddleware,
  param("userId")
    .isInt({ min: 1 })
    .withMessage("User ID must be a positive integer"),
  body("username")
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Username must be 3-30 characters")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username can only contain letters, numbers, and underscores"),
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Bio must be maximum 500 characters"),
  body("avatar")
    .optional()
    .trim()
    .isURL()
    .withMessage("Avatar URL must be valid"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { userId } = req.params;
    const numUserId = Number(userId);

    // Check self-only access
    if (numUserId !== req.userId) {
      throw new AppError(403, "You can only update your own profile");
    }

    const { username, bio, avatar } = req.body;
    const updateData: Record<string, unknown> = {};

    // Check if new username is already taken
    if (username !== undefined) {
      const existingUser = await prisma.user.findFirst({
        where: {
          username,
          NOT: { id: numUserId },
        },
      });

      if (existingUser) {
        throw new AppError(409, "Username already taken");
      }

      updateData.username = username;
    }

    if (bio !== undefined) updateData.bio = bio;
    if (avatar !== undefined) updateData.avatar = avatar;

    const updatedUser = await UserService.update(numUserId, updateData);

    // Return safe user data
    const safeUser = {
      id: updatedUser.id,
      email: updatedUser.email,
      username: updatedUser.username,
      avatar: updatedUser.avatar,
      bio: updatedUser.bio,
      createdAt: updatedUser.createdAt,
    };

    res.json({ success: true, data: safeUser });
  }),
);

/**
 * DELETE /api/users/:userId
 * Delete user account (self-only access)
 */
router.delete(
  "/:userId",
  authMiddleware,
  param("userId")
    .isInt({ min: 1 })
    .withMessage("User ID must be a positive integer"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { userId } = req.params;
    const numUserId = Number(userId);

    // Check self-only access
    if (numUserId !== req.userId) {
      throw new AppError(403, "You can only delete your own account");
    }

    await UserService.delete(numUserId);
    res.json({ success: true, message: "User account deleted successfully" });
  }),
);

/**
 * GET /api/users/search
 * Search users by query
 */
router.get(
  "/search",
  query("q")
    .trim()
    .notEmpty()
    .withMessage("Search query is required"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50")
    .toInt(),
  handleValidationErrors,
  asyncHandler(async (req: Request, res: Response) => {
    const { q: searchQuery } = req.query;
    const limit = (req.query.limit as unknown as number) || 20;

    try {
      const users = await prisma.user.findMany({
        where: {
          OR: [
            {
              username: {
                contains: String(searchQuery),
                mode: "insensitive",
              },
            },
            {
              email: {
                contains: String(searchQuery),
                mode: "insensitive",
              },
            },
          ],
        },
        select: {
          id: true,
          username: true,
          email: true,
          avatar: true,
          bio: true,
          createdAt: true,
        },
        take: limit,
      });

      res.json({ success: true, data: users });
    } catch (error) {
      throw new AppError(500, "Error searching users");
    }
  }),
);

export default router;
