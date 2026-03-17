import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { UserService } from '../services/UserService.js';
import { AppError } from '../middleware/errorHandler.js';
import * as db from '../db.js';

// Mock the prisma client
vi.mock('../db.js', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    userRoom: {
      count: vi.fn(),
    },
    message: {
      count: vi.fn(),
    },
  },
}));

// Mock the auth utils
vi.mock('../utils/auth.js', () => ({
  hashPassword: vi.fn((password) => Promise.resolve(`hashed_${password}`)),
}));

describe('UserService', () => {
  const mockPrisma = db.prisma;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('findById', () => {
    it('should return user when found', async () => {
      const mockUser = {
        id: 1,
        email: 'user@example.com',
        username: 'testuser',
        passwordHash: 'hashed_password',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(mockUser as any);

      const result = await UserService.findById(1);
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
      expect(result.email).toBe('user@example.com');
    });

    it('should throw AppError when user not found', async () => {
      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(null);

      await expect(UserService.findById(999)).rejects.toThrow(AppError);
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(UserService.findById(0 as any)).rejects.toThrow(AppError);
    });

    it('should throw AppError on database error', async () => {
      vi.mocked(mockPrisma.user.findUnique).mockRejectedValue(
        new Error('Database error')
      );

      await expect(UserService.findById(1)).rejects.toThrow(AppError);
    });
  });

  describe('findByEmail', () => {
    it('should return user when email exists', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        username: 'testuser',
        passwordHash: 'hashed_password',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(mockUser as any);

      const result = await UserService.findByEmail('test@example.com');
      expect(result).toBeDefined();
      if (result) {
        expect(result.email).toBe('test@example.com');
      }
    });

    it('should return null when email not found', async () => {
      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(null);

      const result = await UserService.findByEmail('nonexistent@example.com');
      expect(result).toBeNull();
    });

    it('should throw AppError when email is missing', async () => {
      await expect(UserService.findByEmail('')).rejects.toThrow(AppError);
    });

    it('should throw AppError when email is not a string', async () => {
      await expect(UserService.findByEmail(123 as any)).rejects.toThrow(AppError);
    });

    it('should throw AppError on database error', async () => {
      vi.mocked(mockPrisma.user.findUnique).mockRejectedValue(
        new Error('Database error')
      );

      await expect(UserService.findByEmail('test@example.com')).rejects.toThrow(
        AppError
      );
    });
  });

  describe('create', () => {
    it('should create a new user with valid data', async () => {
      vi.mocked(mockPrisma.user.findFirst).mockResolvedValue(null);
      const mockUser = {
        id: 1,
        email: 'newuser@example.com',
        username: 'newuser',
        passwordHash: 'hashed_password123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(mockPrisma.user.create).mockResolvedValue(mockUser as any);

      const result = await UserService.create(
        'newuser@example.com',
        'password123',
        'newuser'
      );

      expect(result.email).toBe('newuser@example.com');
      expect(result.username).toBe('newuser');
      expect(vi.mocked(mockPrisma.user.create)).toHaveBeenCalled();
    });

    it('should throw AppError when user email already exists', async () => {
      const existingUser = {
        id: 1,
        email: 'existing@example.com',
        username: 'existing',
        passwordHash: 'hashed',
      };

      vi.mocked(mockPrisma.user.findFirst).mockResolvedValue(
        existingUser as any
      );

      await expect(
        UserService.create('existing@example.com', 'password', 'newuser')
      ).rejects.toThrow('User with this email or username already exists');
    });

    it('should throw AppError when username already exists', async () => {
      const existingUser = { id: 2, username: 'existinguser' };
      vi.mocked(mockPrisma.user.findFirst).mockResolvedValue(
        existingUser as any
      );

      await expect(
        UserService.create('newuser@example.com', 'password', 'existinguser')
      ).rejects.toThrow('User with this email or username already exists');
    });

    it('should throw AppError when email is missing', async () => {
      await expect(
        UserService.create('', 'password', 'username')
      ).rejects.toThrow(AppError);
    });

    it('should throw AppError when password is missing', async () => {
      await expect(
        UserService.create('test@example.com', '', 'username')
      ).rejects.toThrow(AppError);
    });

    it('should throw AppError when username is missing', async () => {
      await expect(
        UserService.create('test@example.com', 'password', '')
      ).rejects.toThrow(AppError);
    });
  });

  describe('update', () => {
    it('should update user data successfully', async () => {
      const originalUser = {
        id: 1,
        email: 'user@example.com',
        username: 'testuser',
      };
      const updatedUser = {
        id: 1,
        email: 'newemail@example.com',
        username: 'testuser',
      };

      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(
        originalUser as any
      );
      vi.mocked(mockPrisma.user.update).mockResolvedValue(updatedUser as any);

      const result = await UserService.update(1, { email: 'newemail@example.com' });

      expect(result.email).toBe('newemail@example.com');
      expect(vi.mocked(mockPrisma.user.update)).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { email: 'newemail@example.com' },
      });
    });

    it('should throw AppError when user not found', async () => {
      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(null);

      await expect(UserService.update(999, { username: 'newname' })).rejects.toThrow(
        AppError
      );
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(UserService.update(0 as any, { username: 'newname' })).rejects.toThrow(
        AppError
      );
    });

    it('should throw AppError when no data provided', async () => {
      await expect(UserService.update(1, {})).rejects.toThrow(
        'No data to update'
      );
    });
  });

  describe('delete', () => {
    it('should delete user successfully', async () => {
      const mockUser = { id: 1, email: 'user@example.com' };

      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(mockUser as any);
      vi.mocked(mockPrisma.user.delete).mockResolvedValue(mockUser as any);

      await UserService.delete(1);

      expect(vi.mocked(mockPrisma.user.delete)).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw AppError when user not found', async () => {
      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(null);

      await expect(UserService.delete(999)).rejects.toThrow(AppError);
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(UserService.delete(0 as any)).rejects.toThrow(AppError);
    });
  });

  describe('getProfile', () => {
    it('should return user profile with statistics', async () => {
      const mockUser = {
        id: 1,
        email: 'user@example.com',
        username: 'testuser',
      };

      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(mockUser as any);
      vi.mocked(mockPrisma.userRoom.count).mockResolvedValue(5);
      vi.mocked(mockPrisma.message.count).mockResolvedValue(12);

      const result = await UserService.getProfile(1);

      expect(result.user).toBeDefined();
      expect(result.roomCount).toBe(5);
      expect(result.messageCount).toBe(12);
    });

    it('should return profile with zero counts', async () => {
      const mockUser = { id: 2, email: 'newuser@example.com' };

      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(mockUser as any);
      vi.mocked(mockPrisma.userRoom.count).mockResolvedValue(0);
      vi.mocked(mockPrisma.message.count).mockResolvedValue(0);

      const result = await UserService.getProfile(2);

      expect(result.roomCount).toBe(0);
      expect(result.messageCount).toBe(0);
    });

    it('should throw AppError when userId is missing', async () => {
      await expect(UserService.getProfile(0 as any)).rejects.toThrow(AppError);
    });

    it('should throw AppError when user not found', async () => {
      vi.mocked(mockPrisma.user.findUnique).mockResolvedValue(null);

      await expect(UserService.getProfile(999)).rejects.toThrow(AppError);
    });
  });
});
