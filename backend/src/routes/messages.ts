import express from "express";
import type { Request, Response } from "express";
import { body, param, query, validationResult } from "express-validator";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { AppError, asyncHandler } from "../middleware/errorHandler.js";
import { MessageService, RoomService } from "../services/index.js";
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
 * GET /api/messages
 * Get messages (paginated) with optional roomId filter
 */
router.get(
  "/",
  query("roomId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Room ID must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),
  query("offset")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Offset must be non-negative")
    .toInt(),
  handleValidationErrors,
  asyncHandler(async (req: Request, res: Response) => {
    const roomId = req.query.roomId ? Number(req.query.roomId) : undefined;
    const limit = (req.query.limit as unknown as number) || 50;
    const offset = (req.query.offset as unknown as number) || 0;

    // If roomId is provided, verify room exists
    if (roomId) {
      await RoomService.findById(roomId);
      const messages = await MessageService.findByRoom(roomId, limit, offset);
      res.json({ success: true, data: messages });
    } else {
      // Return empty array if no roomId provided
      res.json({ success: true, data: [] });
    }
  }),
);

/**
 * POST /api/messages
 * Send a message
 */
router.post(
  "/",
  authMiddleware,
  body("roomId")
    .isInt({ min: 1 })
    .withMessage("Room ID must be a positive integer"),
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Message content is required")
    .isLength({ min: 1, max: 5000 })
    .withMessage("Message must be 1-5000 characters"),
  body("attachmentUrl")
    .optional()
    .trim()
    .isURL()
    .withMessage("Attachment URL must be valid"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { roomId, content, attachmentUrl } = req.body;

    // Verify room exists
    await RoomService.findById(roomId);

    // Verify user is in room
    const isInRoom = await RoomService.isUserInRoom(roomId, req.userId!);
    if (!isInRoom) {
      throw new AppError(403, "You are not a member of this room");
    }

    const message = await MessageService.create(
      roomId,
      req.userId!,
      content,
      attachmentUrl,
    );
    res.status(201).json({ success: true, data: message });
  }),
);

/**
 * PUT /api/messages/:messageId
 * Edit a message (owner only)
 */
router.put(
  "/:messageId",
  authMiddleware,
  param("messageId")
    .isInt({ min: 1 })
    .withMessage("Message ID must be a positive integer"),
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Message content is required")
    .isLength({ min: 1, max: 5000 })
    .withMessage("Message must be 1-5000 characters"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { messageId } = req.params;
    const { content } = req.body;

    const message = await MessageService.findById(Number(messageId));

    // Check ownership
    if (message.userId !== req.userId) {
      throw new AppError(403, "Only message author can edit message");
    }

    const updatedMessage = await MessageService.update(Number(messageId), content);
    res.json({ success: true, data: updatedMessage });
  }),
);

/**
 * DELETE /api/messages/:messageId
 * Delete a message (owner only)
 */
router.delete(
  "/:messageId",
  authMiddleware,
  param("messageId")
    .isInt({ min: 1 })
    .withMessage("Message ID must be a positive integer"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { messageId } = req.params;

    const message = await MessageService.findById(Number(messageId));

    // Check ownership
    if (message.userId !== req.userId) {
      throw new AppError(403, "Only message author can delete message");
    }

    await MessageService.delete(Number(messageId));
    res.json({ success: true, message: "Message deleted successfully" });
  }),
);

/**
 * GET /api/messages/search
 * Search messages by query
 */
router.get(
  "/search",
  query("query")
    .trim()
    .notEmpty()
    .withMessage("Search query is required"),
  query("roomId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Room ID must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),
  handleValidationErrors,
  asyncHandler(async (req: Request, res: Response) => {
    const { query: searchQuery } = req.query;
    const roomId = req.query.roomId ? Number(req.query.roomId) : undefined;
    const limit = (req.query.limit as unknown as number) || 20;

    // If roomId is provided, verify room exists
    if (roomId) {
      await RoomService.findById(roomId);
    }

    const messages = await MessageService.search(
      String(searchQuery),
      roomId,
      limit,
    );
    res.json({ success: true, data: messages });
  }),
);

export default router;
