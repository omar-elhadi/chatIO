import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock the Prisma client first
vi.mock('../../src/db.js', () => ({
  prisma: {
    notification: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
  },
  default: {},
}));

// Now import after mocks
import { NotificationService } from '../../src/services/NotificationService.js';
import { AppError } from '../../src/middleware/errorHandler.js';
import * as db from '../../src/db.js';
import { testDataGenerators, clearAllMocks } from '../setup.js';

describe('NotificationService', () => {
  const mockPrisma = vi.mocked(db.prisma as any);

  beforeEach(() => {
    clearAllMocks();
  });

  describe('create', () => {
    it('should create notification with valid inputs', async () => {
      const createdNotification = testDataGenerators.notification();
      mockPrisma.notification.create.mockResolvedValue(createdNotification);

      const result = await NotificationService.create(1, 'MESSAGE', { relatedId: 1 });
      
      expect(result).toBeDefined();
      expect(result.userId).toBe(1);
      expect(result.type).toBe('MESSAGE');
    });

    it('should create notification with different types', async () => {
      const types = ['MESSAGE', 'ROOM_INVITE', 'MENTION', 'FRIEND_REQUEST', 'FILE_UPLOAD'];
      
      for (const type of types) {
        mockPrisma.notification.create.mockResolvedValue(
          testDataGenerators.notification({ type: type as any })
        );

        const result = await NotificationService.create(1, type as any, {});
        expect(result.type).toBe(type);
      }
    });

    it('should throw error when user ID is missing', async () => {
      await expect(NotificationService.create(0, 'MESSAGE', {})).rejects.toThrow(AppError);
    });

    it('should throw error when notification type is missing', async () => {
      await expect(NotificationService.create(1, '' as any, {})).rejects.toThrow(AppError);
    });

    it('should create notification with related ID', async () => {
      const notification = testDataGenerators.notification({ relatedId: 42 });
      mockPrisma.notification.create.mockResolvedValue(notification);

      const result = await NotificationService.create(1, 'ROOM_INVITE', { relatedId: 42 });
      
      expect(result.relatedId).toBe(42);
    });
  });

  describe('findForUser', () => {
    it('should find all notifications for user', async () => {
      const notifications = [
        testDataGenerators.notification({ id: 1 }),
        testDataGenerators.notification({ id: 2 }),
      ];
      mockPrisma.notification.findMany.mockResolvedValue(notifications);

      const result = await NotificationService.findForUser(1);
      
      expect(result).toEqual(notifications);
      expect(result.length).toBe(2);
    });

    it('should return empty array when user has no notifications', async () => {
      mockPrisma.notification.findMany.mockResolvedValue([]);

      const result = await NotificationService.findForUser(1);
      
      expect(result).toEqual([]);
    });

    it('should throw error when user ID is missing', async () => {
      await expect(NotificationService.findForUser(0)).rejects.toThrow(AppError);
    });

    it('should order notifications by createdAt descending', async () => {
      mockPrisma.notification.findMany.mockResolvedValue([]);

      await NotificationService.findForUser(1);
      
      expect(mockPrisma.notification.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: 'desc' },
        })
      );
    });
  });

  describe('getUnread', () => {
    it('should get unread notifications for user', async () => {
      const unreadNotifications = [
        testDataGenerators.notification({ id: 1, isRead: false }),
        testDataGenerators.notification({ id: 2, isRead: false }),
      ];
      mockPrisma.notification.findMany.mockResolvedValue(unreadNotifications);

      const result = await NotificationService.getUnread(1);
      
      expect(result).toEqual(unreadNotifications);
      expect(result.every((n: any) => !n.isRead)).toBe(true);
    });

    it('should throw error when user ID is missing', async () => {
      await expect(NotificationService.getUnread(0)).rejects.toThrow(AppError);
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      const readNotification = testDataGenerators.notification({ isRead: true });
      mockPrisma.notification.update.mockResolvedValue(readNotification);

      const result = await NotificationService.markAsRead(1);
      
      expect(result.isRead).toBe(true);
    });

    it('should throw error when notification ID is missing', async () => {
      await expect(NotificationService.markAsRead(0)).rejects.toThrow(AppError);
    });
  });

  describe('delete', () => {
    it('should delete notification by ID', async () => {
      const notification = testDataGenerators.notification();
      mockPrisma.notification.delete.mockResolvedValue(notification);

      const result = await NotificationService.delete(1);
      
      expect(result).toBeDefined();
      expect(mockPrisma.notification.delete).toHaveBeenCalled();
    });

    it('should throw error when notification ID is missing', async () => {
      await expect(NotificationService.delete(0)).rejects.toThrow(AppError);
    });
  });
});
