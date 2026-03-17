import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as authUtils from '../../src/utils/auth.js';

describe('Auth Utils', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test_secret_key_minimum_32_characters_required_here';
    process.env.JWT_EXPIRES_IN = '7d';
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('hashPassword', () => {
    it('should hash password successfully', async () => {
      const password = 'TestPassword123!';
      const hash = await authUtils.hashPassword(password);
      
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(0);
    });

    it('should produce different hashes for same password (due to salt)', async () => {
      const password = 'TestPassword123!';
      const hash1 = await authUtils.hashPassword(password);
      const hash2 = await authUtils.hashPassword(password);
      
      expect(hash1).not.toBe(hash2);
    });

    it('should handle empty password', async () => {
      const hash = await authUtils.hashPassword('');
      
      expect(hash).toBeDefined();
    });

    it('should handle long passwords', async () => {
      const longPassword = 'a'.repeat(1000);
      const hash = await authUtils.hashPassword(longPassword);
      
      expect(hash).toBeDefined();
    });

    it('should handle special characters in password', async () => {
      const specialPassword = '!@#$%^&*()_+-=[]{}|;:,.<>?';
      const hash = await authUtils.hashPassword(specialPassword);
      
      expect(hash).toBeDefined();
    });
  });

  describe('verifyPassword', () => {
    it('should verify correct password', async () => {
      const password = 'TestPassword123!';
      const hash = await authUtils.hashPassword(password);
      
      const isValid = await authUtils.verifyPassword(password, hash);
      
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const password = 'TestPassword123!';
      const hash = await authUtils.hashPassword(password);
      
      const isValid = await authUtils.verifyPassword('WrongPassword123!', hash);
      
      expect(isValid).toBe(false);
    });

    it('should return false for invalid hash', async () => {
      const isValid = await authUtils.verifyPassword('password', 'invalid_hash');
      
      expect(isValid).toBe(false);
    });

    it('should be case-sensitive', async () => {
      const password = 'TestPassword123!';
      const hash = await authUtils.hashPassword(password);
      
      const isValid = await authUtils.verifyPassword('testpassword123!', hash);
      
      expect(isValid).toBe(false);
    });

    it('should verify password with special characters', async () => {
      const specialPassword = 'P@ssw0rd!#$%';
      const hash = await authUtils.hashPassword(specialPassword);
      
      const isValid = await authUtils.verifyPassword(specialPassword, hash);
      
      expect(isValid).toBe(true);
    });
  });

  describe('generateJWT', () => {
    it('should generate JWT token', () => {
      const token = authUtils.generateJWT(1);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3); // JWT has 3 parts
    });

    it('should generate token with different payload', () => {
      const token1 = authUtils.generateJWT(1);
      const token2 = authUtils.generateJWT(2);
      
      expect(token1).not.toBe(token2);
    });

    it('should throw error when JWT_SECRET is missing', () => {
      delete process.env.JWT_SECRET;
      
      expect(() => authUtils.generateJWT(1)).toThrow();
    });

    it('should throw error when JWT_SECRET is too short', () => {
      process.env.JWT_SECRET = 'short';
      
      expect(() => authUtils.generateJWT(1)).toThrow('JWT_SECRET must be at least 32 characters');
    });

    it('should encode userId in token', () => {
      const token = authUtils.generateJWT(123);
      const verified = authUtils.verifyJWT(token);
      
      expect(verified?.userId).toBe(123);
    });

    it('should use custom expiration time', () => {
      process.env.JWT_EXPIRES_IN = '1h';
      const token = authUtils.generateJWT(1);
      
      expect(token).toBeDefined();
      expect(authUtils.verifyJWT(token)).toBeDefined();
    });
  });

  describe('verifyJWT', () => {
    it('should verify valid JWT token', () => {
      const token = authUtils.generateJWT(1);
      const decoded = authUtils.verifyJWT(token);
      
      expect(decoded).toBeDefined();
      expect(decoded?.userId).toBe(1);
    });

    it('should return null for invalid token', () => {
      const decoded = authUtils.verifyJWT('invalid.token.here');
      
      expect(decoded).toBeNull();
    });

    it('should return null for tampered token', () => {
      const token = authUtils.generateJWT(1);
      const tampered = token.slice(0, -5) + 'tamper';
      
      const decoded = authUtils.verifyJWT(tampered);
      
      expect(decoded).toBeNull();
    });

    it('should return null when JWT_SECRET is missing', () => {
      const token = authUtils.generateJWT(1);
      delete process.env.JWT_SECRET;
      
      const decoded = authUtils.verifyJWT(token);
      
      expect(decoded).toBeNull();
    });

    it('should return null for empty token', () => {
      const decoded = authUtils.verifyJWT('');
      
      expect(decoded).toBeNull();
    });

    it('should extract correct userId from token', () => {
      const userId = 42;
      const token = authUtils.generateJWT(userId);
      const decoded = authUtils.verifyJWT(token);
      
      expect(decoded?.userId).toBe(userId);
    });

    it('should handle token with different secret', () => {
      const token = authUtils.generateJWT(1);
      process.env.JWT_SECRET = 'different_secret_key_minimum_32_characters_required_for_test';
      
      const decoded = authUtils.verifyJWT(token);
      
      expect(decoded).toBeNull();
    });
  });

  describe('Password and JWT round-trip', () => {
    it('should hash password and verify it correctly', async () => {
      const originalPassword = 'MySecurePassword123!';
      
      const hash = await authUtils.hashPassword(originalPassword);
      const isValid = await authUtils.verifyPassword(originalPassword, hash);
      
      expect(isValid).toBe(true);
    });

    it('should generate JWT and verify it correctly', () => {
      const userId = 999;
      
      const token = authUtils.generateJWT(userId);
      const decoded = authUtils.verifyJWT(token);
      
      expect(decoded?.userId).toBe(userId);
    });

    it('should handle multiple users with different tokens', () => {
      const users = [1, 2, 3, 4, 5];
      const tokens = users.map(id => authUtils.generateJWT(id));
      
      tokens.forEach((token, index) => {
        const decoded = authUtils.verifyJWT(token);
        expect(decoded?.userId).toBe(users[index]);
      });
    });
  });
});
