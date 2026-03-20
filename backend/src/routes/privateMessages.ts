import { Router } from 'express';
import type { Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { MessageService } from '../services/index.js';
import UserSearchService from '../services/UserSearchService.js';
import { AppError } from '../middleware/errorHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import type { AuthenticatedRequest } from '../types/auth.js';

const router = Router();
router.use(authMiddleware);

router.post('/:recipientId', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { content } = req.body;
  const { recipientId } = req.params;
  const userId = req.userId ?? 0;
  const recipientIdNum: number = parseInt(String(recipientId), 10);
  
  if (!content?.trim()) throw new AppError(400, 'Content required');
  if (userId === recipientIdNum) throw new AppError(400, 'Cannot message yourself');
  
  const message = await MessageService.createPrivateMessage(userId, recipientIdNum, content);
  res.status(201).json({ success: true, data: { message } });
}));

router.get('/:otherUserId', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { otherUserId } = req.params;
  const userId = req.userId ?? 0;
  const limitStr = Array.isArray(req.query.limit) ? (req.query.limit as string[])[0] : (req.query.limit as string ?? '20');
  const offsetStr = Array.isArray(req.query.offset) ? (req.query.offset as string[])[0] : (req.query.offset as string ?? '0');
  
  const messages = await MessageService.getPrivateMessages(userId, parseInt(String(otherUserId), 10), parseInt(limitStr, 10), parseInt(offsetStr, 10));
  res.json({ success: true, data: { messages } });
}));

router.get('/search/users', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { q } = req.query;
  const userId = req.userId ?? 0;
  
  if (!q) throw new AppError(400, 'Search query required');
  const results = await UserSearchService.searchUsers(q as string, String(userId));
  res.json({ success: true, data: { results } });
}));

export default router;
