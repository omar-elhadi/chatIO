import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { RoomService } from '../services/RoomService.js';
import { AppError } from '../middleware/errorHandler.js';
import * as db from '../db.js';

// Mock the prisma client
vi.mock('../db.js', () => ({
  prisma: {
    room: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
    userRoom: {
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
    message: {
      deleteMany: vi.fn(),
    },
  },
}));

describe('RoomService', () => {
  const mockPrisma = db.prisma;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('findById', () => {
    it('should return room with members when found', async () => {
      const mockRoom = {
        id: 1,
        name: 'General',
        description: 'General discussion',
        ownerId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        users: [],
        owner: { id: 1, username: 'admin' },
        messages: [],
      };

      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(mockRoom as any);

      const result = await RoomService.findById(1);
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
      expect(result.name).toBe('General');
    });

    it('should throw AppError when room not found', async () => {
      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(null);

      await expect(RoomService.findById(999)).rejects.toThrow(AppError);
    });

    it('should throw AppError when roomId is missing', async () => {
      await expect(RoomService.findById(0 as any)).rejects.toThrow(AppError);
    });

    it('should include owner and members in response', async () => {
      const mockRoom = {
        id: 1,
        name: 'TestRoom',
        ownerId: 1,
        owner: { id: 1, username: 'owner' },
        users: [
          { userId: 1, roomId: 1, user: { id: 1, username: 'owner' } },
          { userId: 2, roomId: 1, user: { id: 2, username: 'member' } },
        ],
        messages: [{ id: 1, content: 'Hello', createdAt: new Date() }],
      };

      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(mockRoom as any);

      const result = await RoomService.findById(1);
      expect(result.owner).toBeDefined();
      expect(result.users.length).toBe(2);
      expect(result.messages.length).toBe(1);
    });
  });

  describe('findAll', () => {
    it('should return array of all rooms', async () => {
      const mockRooms = [
        { id: 1, name: 'General', owner: { id: 1 }, users: [] },
        { id: 2, name: 'Random', owner: { id: 1 }, users: [] },
      ];

      vi.mocked(mockPrisma.room.findMany).mockResolvedValue(mockRooms as any);

      const result = await RoomService.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(2);
    });

    it('should return empty array when no rooms exist', async () => {
      vi.mocked(mockPrisma.room.findMany).mockResolvedValue([]);

      const result = await RoomService.findAll();
      expect(result).toEqual([]);
    });

    it('should order rooms by createdAt DESC', async () => {
      const date1 = new Date('2026-03-17');
      const date2 = new Date('2026-03-16');
      const mockRooms = [
        { id: 1, name: 'Room1', createdAt: date1, owner: {}, users: [] },
        { id: 2, name: 'Room2', createdAt: date2, owner: {}, users: [] },
      ];

      vi.mocked(mockPrisma.room.findMany).mockResolvedValue(mockRooms as any);

      const result = await RoomService.findAll();
      expect(result[0].createdAt.getTime()).toBeGreaterThan(
        result[1].createdAt.getTime()
      );
    });
  });

  describe('create', () => {
    it('should create a new room with creator as member', async () => {
      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(null);
      const mockRoom = {
        id: 1,
        name: 'NewRoom',
        description: 'A new room',
        ownerId: 1,
        owner: { id: 1, username: 'creator' },
        createdAt: new Date(),
      };

      vi.mocked(mockPrisma.room.create).mockResolvedValue(mockRoom as any);
      vi.mocked(mockPrisma.userRoom.create).mockResolvedValue({} as any);

      const result = await RoomService.create('NewRoom', 'A new room', 1);

      expect(result.id).toBeDefined();
      expect(result.name).toBe('NewRoom');
      expect(vi.mocked(mockPrisma.room.create)).toHaveBeenCalled();
      expect(vi.mocked(mockPrisma.userRoom.create)).toHaveBeenCalledWith({
        data: {
          userId: 1,
          roomId: result.id,
        },
      });
    });

    it('should throw AppError when room name already exists', async () => {
      const existingRoom = { id: 1, name: 'ExistingRoom' };
      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(
        existingRoom as any
      );

      await expect(
        RoomService.create('ExistingRoom', 'Description', 1)
      ).rejects.toThrow('Room with this name already exists');
    });

    it('should throw AppError when room name is missing', async () => {
      await expect(RoomService.create('', 'Description', 1)).rejects.toThrow(
        'Room name is required'
      );
    });

    it('should throw AppError when creator ID is missing', async () => {
      await expect(RoomService.create('NewRoom', 'Description', 0 as any)).rejects.toThrow(
        'Creator ID is required'
      );
    });

    it('should handle null description', async () => {
      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(null);
      const mockRoom = {
        id: 1,
        name: 'NewRoom',
        description: null,
        ownerId: 1,
      };

      vi.mocked(mockPrisma.room.create).mockResolvedValue(mockRoom as any);
      vi.mocked(mockPrisma.userRoom.create).mockResolvedValue({} as any);

      const result = await RoomService.create('NewRoom', null, 1);
      expect(result.description).toBeNull();
    });
  });

  describe('addMember', () => {
    it('should add a new member to room', async () => {
      const mockRoom = { id: 1, name: 'Room1' };
      const mockUser = { id: 2, username: 'newmember' };

      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(mockRoom as any);
      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(mockUser as any);
      vi.mocked(mockPrisma.userRoom.findUnique).mockResolvedValue(null);
      vi.mocked(mockPrisma.userRoom.create).mockResolvedValue({
        userId: 2,
        roomId: 1,
      } as any);

      const result = await RoomService.addMember(1, 2);

      expect(result.userId).toBe(2);
      expect(result.roomId).toBe(1);
    });

    it('should throw AppError when user already a member', async () => {
      const mockRoom = { id: 1 };
      const mockUser = { id: 2 };
      const existingMember = { userId: 2, roomId: 1 };

      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(mockRoom as any);
      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(mockUser as any);
      vi.mocked(mockPrisma.userRoom.findUnique).mockResolvedValue(
        existingMember as any
      );

      await expect(RoomService.addMember(1, 2)).rejects.toThrow(
        'User is already a member of this room'
      );
    });

    it('should throw AppError when user not found', async () => {
      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue({ id: 1 } as any);
      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(null);

      await expect(RoomService.addMember(1, 999)).rejects.toThrow('User not found');
    });

    it('should throw AppError when room not found', async () => {
      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(null);

      await expect(RoomService.addMember(999, 1)).rejects.toThrow('Room not found');
    });

    it('should throw AppError when roomId is missing', async () => {
      await expect(RoomService.addMember(0 as any, 1)).rejects.toThrow(AppError);
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(RoomService.addMember(1, 0 as any)).rejects.toThrow(AppError);
    });
  });

  describe('removeMember', () => {
    it('should remove member from room', async () => {
      const existingMember = { userId: 1, roomId: 1 };

      vi.mocked(mockPrisma.userRoom.findUnique).mockResolvedValue(
        existingMember as any
      );
      vi.mocked(mockPrisma.userRoom.delete).mockResolvedValue(
        existingMember as any
      );

      await RoomService.removeMember(1, 1);

      expect(vi.mocked(mockPrisma.userRoom.delete)).toHaveBeenCalledWith({
        where: {
          userId_roomId: { userId: 1, roomId: 1 },
        },
      });
    });

    it('should throw AppError when member not found', async () => {
      vi.mocked(mockPrisma.userRoom.findUnique).mockResolvedValue(null);

      await expect(RoomService.removeMember(1, 2)).rejects.toThrow(
        'User is not a member of this room'
      );
    });

    it('should throw AppError when roomId is missing', async () => {
      await expect(RoomService.removeMember(0 as any, 1)).rejects.toThrow(AppError);
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(RoomService.removeMember(1, 0 as any)).rejects.toThrow(AppError);
    });
  });

  describe('updateRoom', () => {
    it('should update room data successfully', async () => {
      const mockRoom = {
        id: 1,
        name: 'UpdatedRoom',
        description: 'Updated description',
      };

      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(mockRoom as any);
      vi.mocked(mockPrisma.room.update).mockResolvedValue(mockRoom as any);

      const result = await RoomService.updateRoom(1, {
        name: 'UpdatedRoom',
      });

      expect(result.name).toBe('UpdatedRoom');
    });

    it('should throw AppError when room not found', async () => {
      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(null);

      await expect(
        RoomService.updateRoom(999, { name: 'NewName' })
      ).rejects.toThrow(AppError);
    });

    it('should throw AppError when roomId is missing', async () => {
      await expect(
        RoomService.updateRoom(0 as any, { name: 'NewName' })
      ).rejects.toThrow(AppError);
    });

    it('should throw AppError when no data provided', async () => {
      await expect(RoomService.updateRoom(1, {})).rejects.toThrow(
        'No data to update'
      );
    });
  });

  describe('isUserInRoom', () => {
    it('should return true when user is in room', async () => {
      vi.mocked(mockPrisma.userRoom.findUnique).mockResolvedValue({
        userId: 1,
        roomId: 1,
      } as any);

      const result = await RoomService.isUserInRoom(1, 1);
      expect(result).toBe(true);
    });

    it('should return false when user not in room', async () => {
      vi.mocked(mockPrisma.userRoom.findUnique).mockResolvedValue(null);

      const result = await RoomService.isUserInRoom(1, 2);
      expect(result).toBe(false);
    });

    it('should throw AppError when roomId is missing', async () => {
      await expect(RoomService.isUserInRoom(0 as any, 1)).rejects.toThrow(
        AppError
      );
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(RoomService.isUserInRoom(1, 0 as any)).rejects.toThrow(
        AppError
      );
    });
  });

  describe('deleteRoom', () => {
    it('should delete room and all associated members', async () => {
      const mockRoom = { id: 1, name: 'RoomToDelete' };

      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(mockRoom as any);
      vi.mocked(mockPrisma.userRoom.deleteMany).mockResolvedValue({
        count: 5,
      } as any);
      vi.mocked(mockPrisma.message.deleteMany).mockResolvedValue({
        count: 10,
      } as any);
      vi.mocked(mockPrisma.room.delete).mockResolvedValue(mockRoom as any);

      await RoomService.deleteRoom(1);

      expect(vi.mocked(mockPrisma.userRoom.deleteMany)).toHaveBeenCalledWith({
        where: { roomId: 1 },
      });
      expect(vi.mocked(mockPrisma.message.deleteMany)).toHaveBeenCalledWith({
        where: { roomId: 1 },
      });
      expect(vi.mocked(mockPrisma.room.delete)).toHaveBeenCalled();
    });

    it('should throw AppError when room not found', async () => {
      vi.mocked(mockPrisma.room.findUnique).mockResolvedValue(null);

      await expect(RoomService.deleteRoom(999)).rejects.toThrow(AppError);
    });

    it('should throw AppError when roomId is missing', async () => {
      await expect(RoomService.deleteRoom(0 as any)).rejects.toThrow(AppError);
    });
  });
});
