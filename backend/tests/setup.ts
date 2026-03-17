import { vi, beforeEach, afterEach } from 'vitest';

/**
 * Mock Prisma Client for all tests
 * Provides a complete mock of the Prisma database client
 */
export const mockPrisma = {
  user: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
  room: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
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
  message: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
  notification: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
  privateMessage: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
};

/**
 * Mock environment variables
 */
export function setupTestEnv() {
  process.env.JWT_SECRET = 'test_secret_key_minimum_32_characters_required_here';
  process.env.JWT_EXPIRES_IN = '7d';
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = 'file:./test.sqlite';
}

/**
 * Clear all mocks between tests
 */
export function clearAllMocks() {
  Object.values(mockPrisma).forEach((model) => {
    Object.values(model as Record<string, any>).forEach((method) => {
      if (typeof method === 'function' && method.mockClear) {
        method.mockClear();
      }
    });
  });
}

/**
 * Sample test data generators
 */
export const testDataGenerators = {
  user: (overrides?: Partial<any>) => ({
    id: 1,
    email: 'user@example.com',
    username: 'testuser',
    passwordHash: 'hashed_password_here',
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSeen: new Date(),
    ...overrides,
  }),

  room: (overrides?: Partial<any>) => ({
    id: 1,
    name: 'Test Room',
    description: 'A test room',
    ownerId: 1,
    owner: { id: 1, username: 'testuser', email: 'user@example.com' },
    createdAt: new Date(),
    updatedAt: new Date(),
    users: [],
    messages: [],
    ...overrides,
  }),

  message: (overrides?: Partial<any>) => ({
    id: 1,
    content: 'Test message',
    roomId: 1,
    userId: 1,
    attachmentUrl: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    user: { id: 1, username: 'testuser', email: 'user@example.com' },
    room: { id: 1, name: 'Test Room' },
    ...overrides,
  }),

  notification: (overrides?: Partial<any>) => ({
    id: 1,
    userId: 1,
    type: 'MESSAGE',
    relatedId: 1,
    isRead: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    user: { id: 1, username: 'testuser', email: 'user@example.com' },
    ...overrides,
  }),

  privateMessage: (overrides?: Partial<any>) => ({
    id: 1,
    senderId: 1,
    recipientId: 2,
    content: 'Private message',
    isRead: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    sender: { id: 1, username: 'sender', email: 'sender@example.com' },
    recipient: { id: 2, username: 'recipient', email: 'recipient@example.com' },
    ...overrides,
  }),

  userRoom: (overrides?: Partial<any>) => ({
    userId: 1,
    roomId: 1,
    joinedAt: new Date(),
    user: { id: 1, username: 'testuser', email: 'user@example.com' },
    room: { id: 1, name: 'Test Room' },
    ...overrides,
  }),
};

/**
 * Error codes and messages for testing
 */
export const testErrors = {
  INVALID_EMAIL: { status: 400, message: 'Email is required' },
  USER_NOT_FOUND: { status: 404, message: 'User not found' },
  USER_EXISTS: { status: 409, message: 'User with this email or username already exists' },
  ROOM_NOT_FOUND: { status: 404, message: 'Room not found' },
  ROOM_EXISTS: { status: 409, message: 'Room with this name already exists' },
  MESSAGE_NOT_FOUND: { status: 404, message: 'Message not found' },
  UNAUTHORIZED: { status: 403, message: 'Unauthorized' },
  INVALID_TOKEN: { status: 401, message: 'Invalid token' },
};

/**
 * Setup hook for all tests
 */
export function setupTests() {
  setupTestEnv();
}

/**
 * Teardown hook for all tests
 */
export function teardownTests() {
  clearAllMocks();
}
