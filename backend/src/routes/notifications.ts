import express from "express";
import type { Request, Response } from "express";
import { param, validationResult } from "express-validator";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { AppError, asyncHandler } from "../middleware/errorHandler.js";
import { NotificationService } from "../services/index.js";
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
 * GET /api/notifications
 * Get all user notifications (requires auth)
 */
router.get(
  "/",
  authMiddleware,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const notifications = await NotificationService.findForUser(req.userId!);
    res.json({ success: true, data: notifications });
  }),
);

/**
 * GET /api/notifications/unread
 * Get unread notifications only
 */
router.get(
  "/unread",
  authMiddleware,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const notifications = await NotificationService.getUnread(req.userId!);
    res.json({ success: true, data: notifications });
  }),
);

/**
 * PUT /api/notifications/:notificationId
 * Mark notification as read
 */
router.put(
  "/:notificationId",
  authMiddleware,
  param("notificationId")
    .isInt({ min: 1 })
    .withMessage("Notification ID must be a positive integer"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { notificationId } = req.params;

    const notification = await NotificationService.markAsRead(
      Number(notificationId),
    );

    res.json({ success: true, data: notification });
  }),
);

/**
 * DELETE /api/notifications/:notificationId
 * Delete a notification
 */
router.delete(
  "/:notificationId",
  authMiddleware,
  param("notificationId")
    .isInt({ min: 1 })
    .withMessage("Notification ID must be a positive integer"),
  handleValidationErrors,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { notificationId } = req.params;

    await NotificationService.delete(Number(notificationId));
    res.json({ success: true, message: "Notification deleted successfully" });
  }),
);

/**
 * DELETE /api/notifications
 * Mark all notifications as read
 */
router.delete(
  "/",
  authMiddleware,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const count = await NotificationService.markAllAsRead(req.userId!);
    res.json({
      success: true,
      message: `${count} notifications marked as read`,
    });
  }),
);

export default router;
