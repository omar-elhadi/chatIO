import express from "express";
import type { Request, Response } from "express";
import { body, param, query, validationResult } from "express-validator";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { AppError, asyncHandler } from "../middleware/errorHandler.js";
import { RoomService } from "../services/index.js";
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
 * GET /api/rooms
 * List all rooms
 */
router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const rooms = await RoomService.findAll();
    res.json({ success: true, data: rooms });
  }),
);

/**
 * POST /api/rooms
 * Create a new room
 */
router.post(
  "/",
  authMiddleware,
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Room name is required")
    .isLength({ min: 3, max: 50 })
    .withMessage("Room name must be 3-50 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description must be maximum 500 characters"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { name, description } = req.body;
    const room = await RoomService.create(name, description, req.userId!);
    res.status(201).json({ success: true, data: room });
  }),
);

/**
 * GET /api/rooms/:roomId
 * Get room details with members
 */
router.get(
  "/:roomId",
  param("roomId")
    .isInt({ min: 1 })
    .withMessage("Room ID must be a positive integer"),
  handleValidationErrors,
  asyncHandler(async (req: Request, res: Response) => {
    const { roomId } = req.params;
    const room = await RoomService.findById(Number(roomId));
    res.json({ success: true, data: room });
  }),
);

/**
 * PUT /api/rooms/:roomId
 * Update room (name, description)
 */
router.put(
  "/:roomId",
  authMiddleware,
  param("roomId")
    .isInt({ min: 1 })
    .withMessage("Room ID must be a positive integer"),
  body("name")
    .optional()
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("Room name must be 3-50 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description must be maximum 500 characters"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { roomId } = req.params;
    const room = await RoomService.findById(Number(roomId));

    // Check ownership
    if (room.ownerId !== req.userId) {
      throw new AppError(403, "Only room owner can update room");
    }

    const { name, description } = req.body;
    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;

    const updatedRoom = await RoomService.updateRoom(
      Number(roomId),
      updateData,
    );
    res.json({ success: true, data: updatedRoom });
  }),
);

/**
 * DELETE /api/rooms/:roomId
 * Delete room (owner only)
 */
router.delete(
  "/:roomId",
  authMiddleware,
  param("roomId")
    .isInt({ min: 1 })
    .withMessage("Room ID must be a positive integer"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { roomId } = req.params;
    const room = await RoomService.findById(Number(roomId));

    // Check ownership
    if (room.ownerId !== req.userId) {
      throw new AppError(403, "Only room owner can delete room");
    }

    await RoomService.deleteRoom(Number(roomId));
    res.json({ success: true, message: "Room deleted successfully" });
  }),
);

/**
 * POST /api/rooms/:roomId/members
 * Add member to room
 */
router.post(
  "/:roomId/members",
  authMiddleware,
  param("roomId")
    .isInt({ min: 1 })
    .withMessage("Room ID must be a positive integer"),
  body("userId")
    .isInt({ min: 1 })
    .withMessage("User ID must be a positive integer"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { roomId } = req.params;
    const { userId } = req.body;

    // Verify room exists
    await RoomService.findById(Number(roomId));

    // Add member
    await RoomService.addMember(Number(roomId), userId);
    res.status(201).json({ success: true, message: "Member added to room" });
  }),
);

/**
 * DELETE /api/rooms/:roomId/members/:userId
 * Remove member from room
 */
router.delete(
  "/:roomId/members/:userId",
  authMiddleware,
  param("roomId")
    .isInt({ min: 1 })
    .withMessage("Room ID must be a positive integer"),
  param("userId")
    .isInt({ min: 1 })
    .withMessage("User ID must be a positive integer"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { roomId, userId } = req.params;

    // Verify room exists
    await RoomService.findById(Number(roomId));

    // Remove member
    await RoomService.removeMember(Number(roomId), Number(userId));
    res.json({ success: true, message: "Member removed from room" });
  }),
);

/**
 * GET /api/rooms/:roomId/members
 * List room members
 */
router.get(
  "/:roomId/members",
  param("roomId")
    .isInt({ min: 1 })
    .withMessage("Room ID must be a positive integer"),
  handleValidationErrors,
  asyncHandler(async (req: Request, res: Response) => {
    const { roomId } = req.params;
    const room = await RoomService.findById(Number(roomId));

    // Extract members from the room object
    const members = room.users || [];
    res.json({ success: true, data: members });
  }),
);

export default router;
