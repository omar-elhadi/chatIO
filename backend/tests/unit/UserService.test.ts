import { describe, it, expect, beforeEach, vi } from 'vitest';

// Setup mocks BEFORE any imports using vi.hoisted()
const { mockPrismaUser, mockPrismaUserRoom, mockPrismaMessage } = vi.hoisted(() => {
  return {
    mockPrismaUser: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    mockPrismaUserRoom: {
      count: vi.fn(),
    },
    mockPrismaMessage: {
      count: vi.fn(),
    },
  };
});

const { mockAuthFunctions } = vi.hoisted(() => {
  return {
    mockAuthFunctions: {
      hashPassword: vi.fn((password: string) => Promise.resolve(`hashed_${password}`)),
      verifyPassword: vi.fn((password: string, hash: string) => Promise.resolve(password === hash.replace('hashed_', ''))),
      generateJWT: vi.fn((userId: number) => `jwt_token_${userId}`),
      verifyJWT: vi.fn((token: string) => ({ userId: 1 })),
    },
  };
});

vi.mock('../../src/db.ts', () => ({
  prisma: {
    user: mockPrismaUser,
    userRoom: mockPrismaUserRoom,
    message: mockPrismaMessage,
  },
  default: {
    user: mockPrismaUser,
    userRoom: mockPrismaUserRoom,
    message: mockPrismaMessage,
  },
}));

vi.mock('../../src/utils/auth.ts', () => ({
  hashPassword: mockAuthFunctions.hashPassword,
  verifyPassword: mockAuthFunctions.verifyPassword,
  generateJWT: mockAuthFunctions.generateJWT,
  verifyJWT: mockAuthFunctions.verifyJWT,
}));

import { UserService } from '../../src/services/UserService.js';
import { AppError } from '../../src/middleware/errorHandler.js';
import * as db from '../../src/db.js';
import { testDataGenerators, clearAllMocks } from '../setup.js';

describe('UserService', () => {
  beforeEach(() => {
    clearAllMocks();
    vi.clearAllMocks();
  });

  describe('findById', () => {
    it('should find user by valid ID', async () => {
      const mockUser = testDataGenerators.user();
      mockPrismaUser.findUnique.mockResolvedValue(mockUser);

      const result = await UserService.findById(1);
      
      expect(result).toEqual(mockUser);
      expect(result.id).toBe(1);
      expect(result.email).toBe('user@example.com');
      expect(mockPrismaUser.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw error when user not found', async () => {
      mockPrismaUser.findUnique.mockResolvedValue(null);

      await expect(UserService.findById(999)).rejects.toThrow(AppError);
      await expect(UserService.findById(999)).rejects.toThrowError('User not found');
    });

    it('should throw error when ID is not provided', async () => {
      await expect(UserService.findById(0)).rejects.toThrow(AppError);
      await expect(UserService.findById(0)).rejects.toThrowError('User ID required');
    });

    it('should handle database errors gracefully', async () => {
      mockPrismaUser.findUnique.mockRejectedValue(new Error('DB error'));

      await expect(UserService.findById(1)).rejects.toThrow(AppError);
      await expect(UserService.findById(1)).rejects.toThrowError('Error finding user by ID');
    });
  });

  describe('findByEmail', () => {
    it('should find user by valid email', async () => {
      const mockUser = testDataGenerators.user({ email: 'test@example.com' });
      mockPrismaUser.findUnique.mockResolvedValue(mockUser);

      const result = await UserService.findByEmail('test@example.com');
      
      expect(result).toEqual(mockUser);
      expect(mockPrismaUser.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('should return null when user not found', async () => {
      mockPrismaUser.findUnique.mockResolvedValue(null);

      const result = await UserService.findByEmail('nonexistent@example.com');
      
      expect(result).toBeNull();
    });

    it('should throw error when email is not provided', async () => {
      await expect(UserService.findByEmail('')).rejects.toThrow(AppError);
    });

    it('should throw error when email is invalid type', async () => {
      await expect(UserService.findByEmail(null as any)).rejects.toThrow(AppError);
    });
  });

  describe('create', () => {
    it('should create user with valid inputs', async () => {
      mockPrismaUser.findFirst.mockResolvedValue(null);
      const createdUser = testDataGenerators.user({ email: 'new@example.com', username: 'newuser' });
      mockPrismaUser.create.mockResolvedValue(createdUser);

      const result = await UserService.create('new@example.com', 'Password123!', 'newuser');
      
      expect(result).toBeDefined();
      expect(result.email).toBe('new@example.com');
      expect(mockPrismaUser.create).toHaveBeenCalled();
    });

    it('should throw error when email already exists', async () => {
      const existingUser = testDataGenerators.user();
      mockPrismaUser.findFirst.mockResolvedValue(existingUser);

      await expect(UserService.create('user@example.com', 'Password123!', 'newuser')).rejects.toThrow(AppError);
      await expect(UserService.create('user@example.com', 'Password123!', 'newuser')).rejects.toThrowError('User with this email or username already exists');
    });

    it('should throw error when username already exists', async () => {
      const existingUser = testDataGenerators.user();
      mockPrismaUser.findFirst.mockResolvedValue(existingUser);

      await expect(UserService.create('new@example.com', 'Password123!', 'testuser')).rejects.toThrow(AppError);
    });

    it('should throw error when email is missing', async () => {
      await expect(UserService.create('', 'Password123!', 'newuser')).rejects.toThrow(AppError);
    });

    it('should throw error when password is missing', async () => {
      await expect(UserService.create('new@example.com', '', 'newuser')).rejects.toThrow(AppError);
    });

    it('should throw error when username is missing', async () => {
      await expect(UserService.create('new@example.com', 'Password123!', '')).rejects.toThrow(AppError);
    });
  });

  describe('update', () => {
    it('should update user with valid data', async () => {
      const existingUser = testDataGenerators.user();
      const updatedUser = testDataGenerators.user({ username: 'updateduser' });
      mockPrismaUser.findUnique.mockResolvedValue(existingUser);
      mockPrismaUser.update.mockResolvedValue(updatedUser);

      const result = await UserService.update(1, { username: 'updateduser' });
      
      expect(result).toEqual(updatedUser);
      expect(result.username).toBe('updateduser');
    });

    it('should throw error when user ID is missing', async () => {
      await expect(UserService.update(0, { username: 'newname' })).rejects.toThrow(AppError);
    });

    it('should throw error when update fails', async () => {
      const existingUser = testDataGenerators.user();
      mockPrismaUser.findUnique.mockResolvedValue(existingUser);
      mockPrismaUser.update.mockRejectedValue(new Error('Update failed'));

      await expect(UserService.update(1, { username: 'newname' })).rejects.toThrow();
    });
  });

  describe('delete', () => {
    it('should delete user by ID', async () => {
      const mockUser = testDataGenerators.user();
      mockPrismaUser.findUnique.mockResolvedValue(mockUser);
      mockPrismaUserRoom.count.mockResolvedValue(0);
      mockPrismaMessage.count.mockResolvedValue(0);
      mockPrismaUser.delete.mockResolvedValue(mockUser);

      const result = await UserService.delete(1);
      
      expect(result).toBeDefined();
      expect(mockPrismaUser.delete).toHaveBeenCalled();
    });

    it('should throw error when user ID is missing', async () => {
      await expect(UserService.delete(0)).rejects.toThrow(AppError);
    });
  });
});
