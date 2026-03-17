import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NotificationService, type NotificationType } from '../services/NotificationService.js';
import { AppError } from '../middleware/errorHandler.js';
import * as db from '../db.js';

// Mock the prisma client
vi.mock('../db.js', () => ({
  prisma: {
    notification: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

describe('NotificationService', () => {
  const mockPrisma = db.prisma;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('create', () => {
    it('should create a MESSAGE type notification', async () => {
      const mockNotification = {
        id: 1,
        userId: 1,
        type: 'MESSAGE' as NotificationType,
        relatedId: 5,
        read: false,
        createdAt: new Date(),
        user: { id: 1, username: 'user1' },
      };

      vi.mocked(mockPrisma.notification.create).mockResolvedValue(
        mockNotification as any
      );

      const result = await NotificationService.create(1, 'MESSAGE', {
        relatedId: 5,
      });

      expect(result.type).toBe('MESSAGE');
      expect(result.relatedId).toBe(5);
    });

    it('should create a ROOM_INVITE type notification', async () => {
      const mockNotification = {
        id: 2,
        userId: 2,
        type: 'ROOM_INVITE' as NotificationType,
        relatedId: 10,
        read: false,
        createdAt: new Date(),
      };

      vi.mocked(mockPrisma.notification.create).mockResolvedValue(
        mockNotification as any
      );

      const result = await NotificationService.create(2, 'ROOM_INVITE', {
        relatedId: 10,
      });

      expect(result.type).toBe('ROOM_INVITE');
    });

    it('should create a MENTION type notification', async () => {
      const mockNotification = {
        id: 3,
        userId: 3,
        type: 'MENTION' as NotificationType,
        relatedId: null,
      };

      vi.mocked(mockPrisma.notification.create).mockResolvedValue(
        mockNotification as any
      );

      const result = await NotificationService.create(3, 'MENTION', {});

      expect(result.type).toBe('MENTION');
    });

    it('should handle relatedId in data', async () => {
      const mockNotification = {
        id: 4,
        userId: 1,
        type: 'MESSAGE',
        relatedId: 42,
      };

      vi.mocked(mockPrisma.notification.create).mockResolvedValue(
        mockNotification as any
      );

      await NotificationService.create(1, 'MESSAGE', { relatedId: 42 });

      expect(vi.mocked(mockPrisma.notification.create)).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            relatedId: 42,
          }),
        })
      );
    });

    it('should set relatedId to null when not provided', async () => {
      const mockNotification = {
        id: 5,
        userId: 1,
        type: 'MENTION',
        relatedId: null,
      };

      vi.mocked(mockPrisma.notification.create).mockResolvedValue(
        mockNotification as any
      );

      await NotificationService.create(1, 'MENTION', {});

      expect(vi.mocked(mockPrisma.notification.create)).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            relatedId: null,
          }),
        })
      );
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(
        NotificationService.create(0 as any, 'MESSAGE', {})
      ).rejects.toThrow('User ID required');
    });

    it('should throw AppError when type is missing', async () => {
      await expect(
        NotificationService.create(1, '' as NotificationType, {})
      ).rejects.toThrow('Notification type is required');
    });
  });

  describe('findForUser', () => {
    it('should return all notifications for a user', async () => {
      const mockNotifications = [
        {
          id: 1,
          userId: 1,
          type: 'MESSAGE',
          createdAt: new Date('2026-03-17'),
          user: { id: 1, username: 'user1' },
        },
        {
          id: 2,
          userId: 1,
          type: 'ROOM_INVITE',
          createdAt: new Date('2026-03-16'),
          user: { id: 1, username: 'user1' },
        },
      ];

      vi.mocked(mockPrisma.notification.findMany).mockResolvedValue(
        mockNotifications as any
      );

      const result = await NotificationService.findForUser(1);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(2);
    });

    it('should return empty array when user has no notifications', async () => {
      vi.mocked(mockPrisma.notification.findMany).mockResolvedValue([]);

      const result = await NotificationService.findForUser(1);
      expect(result).toEqual([]);
    });

    it('should order notifications by createdAt DESC', async () => {
      const mockNotifications = [
        { id: 3, createdAt: new Date('2026-03-17'), userId: 1 },
        { id: 2, createdAt: new Date('2026-03-16'), userId: 1 },
        { id: 1, createdAt: new Date('2026-03-15'), userId: 1 },
      ];

      vi.mocked(mockPrisma.notification.findMany).mockResolvedValue(
        mockNotifications as any
      );

      const result = await NotificationService.findForUser(1);

      expect(result[0].createdAt.getTime()).toBeGreaterThan(
        result[1].createdAt.getTime()
      );
      expect(result[1].createdAt.getTime()).toBeGreaterThan(
        result[2].createdAt.getTime()
      );
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(NotificationService.findForUser(0 as any)).rejects.toThrow(
        'User ID required'
      );
    });

    it('should only fetch notifications for the specific user', async () => {
      vi.mocked(mockPrisma.notification.findMany).mockResolvedValue([]);

      await NotificationService.findForUser(5);

      expect(vi.mocked(mockPrisma.notification.findMany)).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 5 },
        })
      );
    });
  });

  describe('getUnread', () => {
    it('should return only unread notifications', async () => {
      const mockNotifications = [
        { id: 1, userId: 1, read: false, type: 'MESSAGE' },
        { id: 2, userId: 1, read: false, type: 'ROOM_INVITE' },
      ];

      vi.mocked(mockPrisma.notification.findMany).mockResolvedValue(
        mockNotifications as any
      );

      const result = await NotificationService.getUnread(1);

      expect(result.length).toBe(2);
      expect(result.every((n) => !n.read)).toBe(true);
    });

    it('should return empty array when all notifications are read', async () => {
      vi.mocked(mockPrisma.notification.findMany).mockResolvedValue([]);

      const result = await NotificationService.getUnread(1);
      expect(result).toEqual([]);
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(NotificationService.getUnread(0 as any)).rejects.toThrow(
        'User ID required'
      );
    });

    it('should only fetch unread notifications for user', async () => {
      vi.mocked(mockPrisma.notification.findMany).mockResolvedValue([]);

      await NotificationService.getUnread(3);

      expect(vi.mocked(mockPrisma.notification.findMany)).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId: 3,
            read: false,
          },
        })
      );
    });
  });

  describe('markAsRead', () => {
    it('should mark a notification as read', async () => {
      const mockNotification = {
        id: 1,
        userId: 1,
        type: 'MESSAGE',
        read: false,
      };
      const updatedNotification = {
        ...mockNotification,
        read: true,
      };

      vi.mocked(mockPrisma.notification.findUnique).mockResolvedValue(
        mockNotification as any
      );
      vi.mocked(mockPrisma.notification.update).mockResolvedValue(
        updatedNotification as any
      );

      const result = await NotificationService.markAsRead(1);

      expect(result.read).toBe(true);
    });

    it('should throw AppError when notification not found', async () => {
      vi.mocked(mockPrisma.notification.findUnique).mockResolvedValue(null);

      await expect(NotificationService.markAsRead(999)).rejects.toThrow(
        'Notification not found'
      );
    });

    it('should throw AppError when notificationId is missing', async () => {
      await expect(NotificationService.markAsRead(0 as any)).rejects.toThrow(
        'Notification ID required'
      );
    });

    it('should call update with read: true', async () => {
      const mockNotification = { id: 1, read: false };
      const updated = { id: 1, read: true, user: { id: 1 } };

      vi.mocked(mockPrisma.notification.findUnique).mockResolvedValue(
        mockNotification as any
      );
      vi.mocked(mockPrisma.notification.update).mockResolvedValue(updated as any);

      await NotificationService.markAsRead(1);

      expect(vi.mocked(mockPrisma.notification.update)).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { read: true },
        })
      );
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all unread notifications as read for a user', async () => {
      vi.mocked(mockPrisma.notification.updateMany).mockResolvedValue({
        count: 3,
      } as any);

      const result = await NotificationService.markAllAsRead(1);

      expect(result).toBe(3);
    });

    it('should return 0 when no unread notifications', async () => {
      vi.mocked(mockPrisma.notification.updateMany).mockResolvedValue({
        count: 0,
      } as any);

      const result = await NotificationService.markAllAsRead(1);
      expect(result).toBe(0);
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(NotificationService.markAllAsRead(0 as any)).rejects.toThrow(
        'User ID required'
      );
    });

    it('should update only unread notifications for user', async () => {
      vi.mocked(mockPrisma.notification.updateMany).mockResolvedValue({
        count: 5,
      } as any);

      await NotificationService.markAllAsRead(2);

      expect(vi.mocked(mockPrisma.notification.updateMany)).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId: 2,
            read: false,
          },
          data: { read: true },
        })
      );
    });
  });

  describe('delete', () => {
    it('should delete a notification', async () => {
      const mockNotification = { id: 1, userId: 1, type: 'MESSAGE' };

      vi.mocked(mockPrisma.notification.findUnique).mockResolvedValue(
        mockNotification as any
      );
      vi.mocked(mockPrisma.notification.delete).mockResolvedValue(
        mockNotification as any
      );

      await NotificationService.delete(1);

      expect(vi.mocked(mockPrisma.notification.delete)).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw AppError when notification not found', async () => {
      vi.mocked(mockPrisma.notification.findUnique).mockResolvedValue(null);

      await expect(NotificationService.delete(999)).rejects.toThrow(
        'Notification not found'
      );
    });

    it('should throw AppError when notificationId is missing', async () => {
      await expect(NotificationService.delete(0 as any)).rejects.toThrow(
        'Notification ID required'
      );
    });
  });

  describe('deleteAll', () => {
    it('should delete all notifications for a user', async () => {
      vi.mocked(mockPrisma.notification.deleteMany).mockResolvedValue({
        count: 5,
      } as any);

      const result = await NotificationService.deleteAll(1);

      expect(result).toBe(5);
    });

    it('should return 0 when user has no notifications', async () => {
      vi.mocked(mockPrisma.notification.deleteMany).mockResolvedValue({
        count: 0,
      } as any);

      const result = await NotificationService.deleteAll(1);
      expect(result).toBe(0);
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(NotificationService.deleteAll(0 as any)).rejects.toThrow(
        'User ID required'
      );
    });

    it('should delete all notifications for specific user', async () => {
      vi.mocked(mockPrisma.notification.deleteMany).mockResolvedValue({
        count: 3,
      } as any);

      await NotificationService.deleteAll(4);

      expect(vi.mocked(mockPrisma.notification.deleteMany)).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 4 },
        })
      );
    });

    it('should handle multiple notification types', async () => {
      const mockNotifications = [
        { id: 1, type: 'MESSAGE', userId: 1 },
        { id: 2, type: 'ROOM_INVITE', userId: 1 },
        { id: 3, type: 'MENTION', userId: 1 },
      ];

      vi.mocked(mockPrisma.notification.deleteMany).mockResolvedValue({
        count: mockNotifications.length,
      } as any);

      const result = await NotificationService.deleteAll(1);
      expect(result).toBe(3);
    });
  });

  describe('Integration scenarios', () => {
    it('should handle full notification lifecycle', async () => {
      // Create
      const mockCreated = {
        id: 1,
        userId: 1,
        type: 'MESSAGE' as NotificationType,
        read: false,
        createdAt: new Date(),
        user: { id: 1 },
      };

      vi.mocked(mockPrisma.notification.create).mockResolvedValue(
        mockCreated as any
      );

      const created = await NotificationService.create(1, 'MESSAGE', {});
      expect(created.read).toBe(false);

      // Get unread
      vi.mocked(mockPrisma.notification.findMany).mockResolvedValue([
        mockCreated,
      ] as any);

      const unread = await NotificationService.getUnread(1);
      expect(unread.length).toBe(1);

      // Mark as read
      const mockUpdated = { ...mockCreated, read: true };
      vi.mocked(mockPrisma.notification.findUnique).mockResolvedValue(
        mockCreated as any
      );
      vi.mocked(mockPrisma.notification.update).mockResolvedValue(
        mockUpdated as any
      );

      const updated = await NotificationService.markAsRead(1);
      expect(updated.read).toBe(true);
    });

    it('should support all notification types', async () => {
      const types: NotificationType[] = [
        'MESSAGE',
        'ROOM_INVITE',
        'MENTION',
        'FRIEND_REQUEST',
        'FILE_UPLOAD',
      ];

      for (const type of types) {
        vi.mocked(mockPrisma.notification.create).mockResolvedValue({
          id: Math.random(),
          type,
          userId: 1,
          read: false,
        } as any);

        const result = await NotificationService.create(1, type, {});
        expect(result.type).toBe(type);
      }
    });
  });
});
