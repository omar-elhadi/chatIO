import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MessageService } from '../services/MessageService.js';
import { AppError } from '../middleware/errorHandler.js';
import * as db from '../db.js';

// Mock the prisma client
vi.mock('../db.js', () => ({
  prisma: {
    message: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe('MessageService', () => {
  const mockPrisma = db.prisma;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('findById', () => {
    it('should return message when found', async () => {
      const mockMessage = {
        id: 1,
        content: 'Hello world',
        roomId: 1,
        userId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        attachmentUrl: null,
        user: { id: 1, username: 'user1' },
        room: { id: 1, name: 'General' },
      };

      vi.mocked(mockPrisma.message.findUnique).mockResolvedValue(
        mockMessage as any
      );

      const result = await MessageService.findById(1);
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
      expect(result.content).toBe('Hello world');
    });

    it('should throw AppError when message not found', async () => {
      vi.mocked(mockPrisma.message.findUnique).mockResolvedValue(null);

      await expect(MessageService.findById(999)).rejects.toThrow(AppError);
    });

    it('should throw AppError when messageId is missing', async () => {
      await expect(MessageService.findById(0 as any)).rejects.toThrow(AppError);
    });

    it('should include user and room in response', async () => {
      const mockMessage = {
        id: 1,
        content: 'Test message',
        user: { id: 1, username: 'author', email: 'author@test.com' },
        room: { id: 1, name: 'TestRoom' },
      };

      vi.mocked(mockPrisma.message.findUnique).mockResolvedValue(
        mockMessage as any
      );

      const result = await MessageService.findById(1);
      expect(result.user).toBeDefined();
      expect(result.room).toBeDefined();
      expect(result.user.username).toBe('author');
    });
  });

  describe('findByRoom', () => {
    it('should return paginated messages ordered by createdAt DESC', async () => {
      const mockMessages = [
        {
          id: 3,
          content: 'Message 3',
          roomId: 1,
          userId: 1,
          createdAt: new Date('2026-03-17'),
          user: { id: 1, username: 'user1' },
        },
        {
          id: 2,
          content: 'Message 2',
          roomId: 1,
          userId: 1,
          createdAt: new Date('2026-03-16'),
          user: { id: 1, username: 'user1' },
        },
      ];

      vi.mocked(mockPrisma.message.findMany).mockResolvedValue(
        mockMessages as any
      );

      const result = await MessageService.findByRoom(1, 50, 0);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(2);
      expect(result[0].createdAt.getTime()).toBeGreaterThan(
        result[1].createdAt.getTime()
      );
    });

    it('should return empty array when no messages in room', async () => {
      vi.mocked(mockPrisma.message.findMany).mockResolvedValue([]);

      const result = await MessageService.findByRoom(1, 50, 0);
      expect(result).toEqual([]);
    });

    it('should enforce limit constraints (1-100)', async () => {
      await expect(
        MessageService.findByRoom(1, 0, 0)
      ).rejects.toThrow('Limit must be between 1 and 100');

      await expect(
        MessageService.findByRoom(1, 101, 0)
      ).rejects.toThrow('Limit must be between 1 and 100');
    });

    it('should enforce non-negative offset', async () => {
      await expect(
        MessageService.findByRoom(1, 50, -1)
      ).rejects.toThrow('Offset must be non-negative');
    });

    it('should throw AppError when roomId is missing', async () => {
      await expect(MessageService.findByRoom(0 as any, 50, 0)).rejects.toThrow(
        AppError
      );
    });

    it('should support pagination with custom limit and offset', async () => {
      vi.mocked(mockPrisma.message.findMany).mockResolvedValue([]);

      await MessageService.findByRoom(1, 20, 40);

      expect(vi.mocked(mockPrisma.message.findMany)).toHaveBeenCalledWith({
        where: { roomId: 1 },
        include: {
          user: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
        skip: 40,
      });
    });
  });

  describe('create', () => {
    it('should create a new message', async () => {
      const mockMessage = {
        id: 1,
        content: 'New message',
        roomId: 1,
        userId: 1,
        attachmentUrl: null,
        createdAt: new Date(),
        user: { id: 1, username: 'user1' },
        room: { id: 1, name: 'General' },
      };

      vi.mocked(mockPrisma.message.create).mockResolvedValue(
        mockMessage as any
      );

      const result = await MessageService.create(1, 1, 'New message');

      expect(result.id).toBeDefined();
      expect(result.content).toBe('New message');
    });

    it('should trim message content', async () => {
      const mockMessage = {
        id: 1,
        content: 'Trimmed message',
        roomId: 1,
        userId: 1,
        attachmentUrl: null,
      };

      vi.mocked(mockPrisma.message.create).mockResolvedValue(
        mockMessage as any
      );

      await MessageService.create(1, 1, '  Message with spaces  ');

      expect(vi.mocked(mockPrisma.message.create)).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            content: 'Message with spaces',
          }),
        })
      );
    });

    it('should handle attachment URL', async () => {
      const mockMessage = {
        id: 1,
        content: 'Message with attachment',
        roomId: 1,
        userId: 1,
        attachmentUrl: 'https://example.com/file.pdf',
      };

      vi.mocked(mockPrisma.message.create).mockResolvedValue(
        mockMessage as any
      );

      const result = await MessageService.create(
        1,
        1,
        'Message with attachment',
        'https://example.com/file.pdf'
      );

      expect(result.attachmentUrl).toBe('https://example.com/file.pdf');
    });

    it('should throw AppError when roomId is missing', async () => {
      await expect(
        MessageService.create(0 as any, 1, 'message')
      ).rejects.toThrow('Room ID required');
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(
        MessageService.create(1, 0 as any, 'message')
      ).rejects.toThrow('User ID required');
    });

    it('should throw AppError when content is empty', async () => {
      await expect(MessageService.create(1, 1, '')).rejects.toThrow(
        'Message content is required'
      );
    });

    it('should throw AppError when content is not a string', async () => {
      await expect(
        MessageService.create(1, 1, 123 as any)
      ).rejects.toThrow('Message content is required');
    });
  });

  describe('update', () => {
    it('should update message content', async () => {
      const mockMessage = {
        id: 1,
        content: 'Updated message',
        roomId: 1,
        userId: 1,
        user: { id: 1 },
        room: { id: 1 },
      };

      vi.mocked(mockPrisma.message.findUnique).mockResolvedValue(
        mockMessage as any
      );
      vi.mocked(mockPrisma.message.update).mockResolvedValue(
        mockMessage as any
      );

      const result = await MessageService.update(1, 'Updated message');

      expect(result.content).toBe('Updated message');
    });

    it('should trim updated content', async () => {
      const mockMessage = {
        id: 1,
        content: 'Trimmed',
      };

      vi.mocked(mockPrisma.message.findUnique).mockResolvedValue(
        mockMessage as any
      );
      vi.mocked(mockPrisma.message.update).mockResolvedValue(
        mockMessage as any
      );

      await MessageService.update(1, '  Updated content  ');

      expect(vi.mocked(mockPrisma.message.update)).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { content: 'Updated content' },
        })
      );
    });

    it('should throw AppError when message not found', async () => {
      vi.mocked(mockPrisma.message.findUnique).mockResolvedValue(null);

      await expect(MessageService.update(999, 'new content')).rejects.toThrow(
        AppError
      );
    });

    it('should throw AppError when messageId is missing', async () => {
      await expect(
        MessageService.update(0 as any, 'content')
      ).rejects.toThrow(AppError);
    });

    it('should throw AppError when content is empty', async () => {
      await expect(MessageService.update(1, '')).rejects.toThrow(
        'Message content is required'
      );
    });
  });

  describe('delete', () => {
    it('should delete message', async () => {
      const mockMessage = { id: 1, content: 'To delete' };

      vi.mocked(mockPrisma.message.findUnique).mockResolvedValue(
        mockMessage as any
      );
      vi.mocked(mockPrisma.message.delete).mockResolvedValue(
        mockMessage as any
      );

      await MessageService.delete(1);

      expect(vi.mocked(mockPrisma.message.delete)).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw AppError when message not found', async () => {
      vi.mocked(mockPrisma.message.findUnique).mockResolvedValue(null);

      await expect(MessageService.delete(999)).rejects.toThrow(AppError);
    });

    it('should throw AppError when messageId is missing', async () => {
      await expect(MessageService.delete(0 as any)).rejects.toThrow(AppError);
    });
  });

  describe('search', () => {
    it('should search messages by content (case-insensitive)', async () => {
      const mockMessages = [
        { id: 1, content: 'Hello World', roomId: 1 },
        { id: 2, content: 'hello from room', roomId: 1 },
      ];

      vi.mocked(mockPrisma.message.findMany).mockResolvedValue(
        mockMessages as any
      );

      const result = await MessageService.search('hello');

      expect(result.length).toBe(2);
      expect(vi.mocked(mockPrisma.message.findMany)).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            content: {
              contains: 'hello',
              mode: 'insensitive',
            },
          }),
        })
      );
    });

    it('should limit search results to 20 by default', async () => {
      vi.mocked(mockPrisma.message.findMany).mockResolvedValue([]);

      await MessageService.search('query');

      expect(vi.mocked(mockPrisma.message.findMany)).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 20,
        })
      );
    });

    it('should accept custom limit', async () => {
      vi.mocked(mockPrisma.message.findMany).mockResolvedValue([]);

      await MessageService.search('query', 1, 50);

      expect(vi.mocked(mockPrisma.message.findMany)).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 50,
        })
      );
    });

    it('should filter by room when roomId is provided', async () => {
      vi.mocked(mockPrisma.message.findMany).mockResolvedValue([]);

      await MessageService.search('query', 1, 20);

      expect(vi.mocked(mockPrisma.message.findMany)).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            roomId: 1,
          }),
        })
      );
    });

    it('should throw AppError when query is missing', async () => {
      await expect(MessageService.search('')).rejects.toThrow(
        'Search query is required'
      );
    });

    it('should throw AppError when query is not a string', async () => {
      await expect(MessageService.search(123 as any)).rejects.toThrow(
        'Search query is required'
      );
    });

    it('should enforce limit constraints', async () => {
      await expect(MessageService.search('query', undefined, 0)).rejects.toThrow(
        'Limit must be between 1 and 100'
      );

      await expect(
        MessageService.search('query', undefined, 101)
      ).rejects.toThrow('Limit must be between 1 and 100');
    });

    it('should order results by createdAt DESC', async () => {
      vi.mocked(mockPrisma.message.findMany).mockResolvedValue([]);

      await MessageService.search('query');

      expect(vi.mocked(mockPrisma.message.findMany)).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: 'desc' },
        })
      );
    });
  });
});
