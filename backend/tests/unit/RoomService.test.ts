import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock the Prisma client first
vi.mock('../../src/db.js', () => ({
  prisma: {
    room: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
    userRoom: {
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
import { RoomService } from '../../src/services/RoomService.js';
import { AppError } from '../../src/middleware/errorHandler.js';
import * as db from '../../src/db.js';
import { testDataGenerators, clearAllMocks } from '../setup.js';

describe('RoomService', () => {
  const mockPrisma = vi.mocked(db.prisma as any);

  beforeEach(() => {
    clearAllMocks();
  });

  describe('findById', () => {
    it('should find room by valid ID with members and messages', async () => {
      const mockRoom = testDataGenerators.room({
        users: [testDataGenerators.userRoom()],
        messages: [testDataGenerators.message()],
      });
      mockPrisma.room.findUnique.mockResolvedValue(mockRoom);

      const result = await RoomService.findById(1);
      
      expect(result).toEqual(mockRoom);
      expect(result.id).toBe(1);
      expect(result.name).toBe('Test Room');
      expect(mockPrisma.room.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1 },
        })
      );
    });

    it('should throw error when room not found', async () => {
      mockPrisma.room.findUnique.mockResolvedValue(null);

      await expect(RoomService.findById(999)).rejects.toThrow(AppError);
      await expect(RoomService.findById(999)).rejects.toThrowError('Room not found');
    });

    it('should throw error when room ID is not provided', async () => {
      await expect(RoomService.findById(0)).rejects.toThrow(AppError);
      await expect(RoomService.findById(0)).rejects.toThrowError('Room ID required');
    });

    it('should handle database errors', async () => {
      mockPrisma.room.findUnique.mockRejectedValue(new Error('DB error'));

      await expect(RoomService.findById(1)).rejects.toThrow(AppError);
      await expect(RoomService.findById(1)).rejects.toThrowError('Error finding room by ID');
    });
  });

  describe('findAll', () => {
    it('should return all rooms with owner and users', async () => {
      const mockRooms = [
        testDataGenerators.room({ id: 1 }),
        testDataGenerators.room({ id: 2, name: 'Room 2' }),
      ];
      mockPrisma.room.findMany.mockResolvedValue(mockRooms);

      const result = await RoomService.findAll();
      
      expect(result).toEqual(mockRooms);
      expect(result.length).toBe(2);
    });

    it('should handle empty room list', async () => {
      mockPrisma.room.findMany.mockResolvedValue([]);

      const result = await RoomService.findAll();
      
      expect(result).toEqual([]);
    });

    it('should handle database errors', async () => {
      mockPrisma.room.findMany.mockRejectedValue(new Error('DB error'));

      await expect(RoomService.findAll()).rejects.toThrow(AppError);
    });
  });

  describe('create', () => {
    it('should create room with valid inputs', async () => {
      mockPrisma.room.findUnique.mockResolvedValue(null);
      const createdRoom = testDataGenerators.room();
      mockPrisma.room.create.mockResolvedValue(createdRoom);

      const result = await RoomService.create('New Room', 'Room description', 1);
      
      expect(result).toBeDefined();
      expect(result.name).toBe('Test Room');
    });

    it('should throw error when room name already exists', async () => {
      const existingRoom = testDataGenerators.room();
      mockPrisma.room.findUnique.mockResolvedValue(existingRoom);

      await expect(RoomService.create('Test Room', 'Description', 1)).rejects.toThrow(AppError);
      await expect(RoomService.create('Test Room', 'Description', 1)).rejects.toThrowError('Room with this name already exists');
    });

    it('should throw error when room name is missing', async () => {
      await expect(RoomService.create('', 'Description', 1)).rejects.toThrow(AppError);
      await expect(RoomService.create('', 'Description', 1)).rejects.toThrowError('Room name is required');
    });

    it('should throw error when creator ID is missing', async () => {
      await expect(RoomService.create('New Room', 'Description', 0)).rejects.toThrow(AppError);
      await expect(RoomService.create('New Room', 'Description', 0)).rejects.toThrowError('Creator ID is required');
    });

    it('should create room with null description', async () => {
      mockPrisma.room.findUnique.mockResolvedValue(null);
      const createdRoom = testDataGenerators.room({ description: null });
      mockPrisma.room.create.mockResolvedValue(createdRoom);

      const result = await RoomService.create('New Room', null, 1);
      
      expect(result).toBeDefined();
    });
  });

  describe('updateRoom', () => {
    it('should update room with valid data', async () => {
      const updatedRoom = testDataGenerators.room({ name: 'Updated Room' });
      mockPrisma.room.update.mockResolvedValue(updatedRoom);

      const result = await RoomService.updateRoom(1, { name: 'Updated Room' });
      
      expect(result).toBeDefined();
      expect(result.name).toBe('Updated Room');
    });

    it('should throw error when room ID is missing', async () => {
      await expect(RoomService.updateRoom(0, { name: 'Updated Room' })).rejects.toThrow(AppError);
    });
  });

  describe('deleteRoom', () => {
    it('should delete room by ID', async () => {
      const mockRoom = testDataGenerators.room();
      mockPrisma.room.delete.mockResolvedValue(mockRoom);
      mockPrisma.userRoom.count.mockResolvedValue(0);

      const result = await RoomService.deleteRoom(1);
      
      expect(result).toBeDefined();
      expect(mockPrisma.room.delete).toHaveBeenCalled();
    });

    it('should throw error when room ID is missing', async () => {
      await expect(RoomService.deleteRoom(0)).rejects.toThrow(AppError);
    });
  });

  describe('addMember', () => {
    it('should add user to room', async () => {
      const mockUserRoom = testDataGenerators.userRoom();
      const mockRoom = testDataGenerators.room();
      const mockUser = testDataGenerators.user();
      
      mockPrisma.room.findUnique.mockResolvedValue(mockRoom);
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.userRoom.findUnique.mockResolvedValue(null); // Not already a member
      mockPrisma.userRoom.create.mockResolvedValue(mockUserRoom);

      const result = await RoomService.addMember(1, 1);
      
      expect(result).toBeDefined();
      expect(mockPrisma.userRoom.create).toHaveBeenCalled();
    });

    it('should throw error when member already in room', async () => {
      const existingUserRoom = testDataGenerators.userRoom();
      const mockRoom = testDataGenerators.room();
      const mockUser = testDataGenerators.user();
      
      mockPrisma.room.findUnique.mockResolvedValue(mockRoom);
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.userRoom.findUnique.mockResolvedValue(existingUserRoom); // Already a member

      await expect(RoomService.addMember(1, 1)).rejects.toThrow(AppError);
    });

    it('should throw error when IDs missing', async () => {
      await expect(RoomService.addMember(0, 1)).rejects.toThrow(AppError);
      await expect(RoomService.addMember(1, 0)).rejects.toThrow(AppError);
    });
  });

  describe('removeMember', () => {
    it('should remove user from room', async () => {
      const mockUserRoom = testDataGenerators.userRoom();
      mockPrisma.userRoom.findUnique.mockResolvedValue(mockUserRoom);
      mockPrisma.userRoom.delete.mockResolvedValue(mockUserRoom);

      const result = await RoomService.removeMember(1, 1);
      
      expect(result).toBeDefined();
    });

    it('should throw error when user is not a member', async () => {
      mockPrisma.userRoom.findUnique.mockResolvedValue(null);

      await expect(RoomService.removeMember(1, 1)).rejects.toThrow(AppError);
    });

    it('should throw error when IDs missing', async () => {
      await expect(RoomService.removeMember(0, 1)).rejects.toThrow(AppError);
    });
  });
});
