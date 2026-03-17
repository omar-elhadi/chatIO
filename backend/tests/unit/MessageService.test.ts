import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock the Prisma client first
vi.mock('../../src/db.js', () => ({
  prisma: {
    message: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    userRoom: {
      findFirst: vi.fn(),
    },
  },
  default: {},
}));

// Now import after mocks
import { MessageService } from '../../src/services/MessageService.js';
import { AppError } from '../../src/middleware/errorHandler.js';
import * as db from '../../src/db.js';
import { testDataGenerators, clearAllMocks } from '../setup.js';

describe('MessageService', () => {
  const mockPrisma = vi.mocked(db.prisma as any);

  beforeEach(() => {
    clearAllMocks();
  });

  describe('findById', () => {
    it('should find message by valid ID', async () => {
      const mockMessage = testDataGenerators.message();
      mockPrisma.message.findUnique.mockResolvedValue(mockMessage);

      const result = await MessageService.findById(1);
      
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
      expect(result.content).toBe('Test message');
    });

    it('should throw error when message not found', async () => {
      mockPrisma.message.findUnique.mockResolvedValue(null);

      await expect(MessageService.findById(999)).rejects.toThrow(AppError);
      await expect(MessageService.findById(999)).rejects.toThrowError('Message not found');
    });

    it('should throw error when message ID is not provided', async () => {
      await expect(MessageService.findById(0)).rejects.toThrow(AppError);
      await expect(MessageService.findById(0)).rejects.toThrowError('Message ID required');
    });

    it('should handle database errors', async () => {
      mockPrisma.message.findUnique.mockRejectedValue(new Error('DB error'));

      await expect(MessageService.findById(1)).rejects.toThrow(AppError);
    });
  });

  describe('findByRoom', () => {
    it('should find messages by room with pagination', async () => {
      const mockMessages = [
        testDataGenerators.message({ id: 1 }),
        testDataGenerators.message({ id: 2 }),
      ];
      mockPrisma.message.findMany.mockResolvedValue(mockMessages);

      const result = await MessageService.findByRoom(1, 50, 0);
      
      expect(result).toEqual(mockMessages);
      expect(result.length).toBe(2);
      expect(mockPrisma.message.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { roomId: 1 },
          take: 50,
          skip: 0,
        })
      );
    });

    it('should throw error when room ID is missing', async () => {
      await expect(MessageService.findByRoom(0, 50, 0)).rejects.toThrow(AppError);
    });

    it('should throw error when limit is invalid', async () => {
      await expect(MessageService.findByRoom(1, 0, 0)).rejects.toThrow(AppError);
      await expect(MessageService.findByRoom(1, 101, 0)).rejects.toThrow(AppError);
    });

    it('should throw error when offset is negative', async () => {
      await expect(MessageService.findByRoom(1, 50, -1)).rejects.toThrow(AppError);
    });

    it('should handle custom pagination parameters', async () => {
      mockPrisma.message.findMany.mockResolvedValue([]);

      await MessageService.findByRoom(1, 10, 20);
      
      expect(mockPrisma.message.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 10,
          skip: 20,
        })
      );
    });
  });

  describe('create', () => {
    it('should create message with valid inputs', async () => {
      const createdMessage = testDataGenerators.message();
      mockPrisma.message.create.mockResolvedValue(createdMessage);

      const result = await MessageService.create(1, 1, 'Test message');
      
      expect(result).toBeDefined();
      expect(result.content).toBe('Test message');
    });

    it('should create message with attachment URL', async () => {
      const messageWithAttachment = testDataGenerators.message({ 
        attachmentUrl: 'https://example.com/file.pdf' 
      });
      mockPrisma.message.create.mockResolvedValue(messageWithAttachment);

      const result = await MessageService.create(1, 1, 'Check this file', 'https://example.com/file.pdf');
      
      expect(result.attachmentUrl).toBe('https://example.com/file.pdf');
    });

    it('should throw error when room ID is missing', async () => {
      await expect(MessageService.create(0, 1, 'message')).rejects.toThrow(AppError);
    });

    it('should throw error when user ID is missing', async () => {
      await expect(MessageService.create(1, 0, 'message')).rejects.toThrow(AppError);
    });

    it('should throw error when message content is missing', async () => {
      await expect(MessageService.create(1, 1, '')).rejects.toThrow(AppError);
    });

    it('should throw error when message content is not string', async () => {
      await expect(MessageService.create(1, 1, null as any)).rejects.toThrow(AppError);
    });
  });

  describe('delete', () => {
    it('should delete message by ID', async () => {
      const mockMessage = testDataGenerators.message();
      mockPrisma.message.delete.mockResolvedValue(mockMessage);

      const result = await MessageService.delete(1);
      
      expect(result).toBeDefined();
      expect(mockPrisma.message.delete).toHaveBeenCalled();
    });

    it('should throw error when message ID is missing', async () => {
      await expect(MessageService.delete(0)).rejects.toThrow(AppError);
    });

    it('should throw error when message not found', async () => {
      mockPrisma.message.delete.mockRejectedValue(new Error('Not found'));

      await expect(MessageService.delete(999)).rejects.toThrow();
    });
  });

  describe('canAccessMessage', () => {
    it('should return true when user is in the room', async () => {
      mockPrisma.userRoom.findFirst.mockResolvedValue({ userId: 1, roomId: 1 });

      const result = await MessageService.canAccessMessage(1, 1, 1);
      
      expect(result).toBe(true);
    });

    it('should return false when user is not in the room', async () => {
      mockPrisma.userRoom.findFirst.mockResolvedValue(null);

      const result = await MessageService.canAccessMessage(1, 1, 1);
      
      expect(result).toBe(false);
    });

    it('should throw error when IDs are missing', async () => {
      await expect(MessageService.canAccessMessage(0, 1, 1)).rejects.toThrow();
    });
  });
});
