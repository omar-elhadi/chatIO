import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAuth } from '../../hooks/useAuth';

// Mock react-router-dom
vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}));

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
global.localStorage = localStorageMock as any;

// Mock fetch
global.fetch = vi.fn();

describe('useAuth Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (global.fetch as any).mockClear();
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
    localStorageMock.removeItem.mockClear();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const mockUser = { id: '1', email: 'test@example.com', username: 'testuser' };
      const mockToken = 'test-token-123';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { token: mockToken, user: mockUser },
        }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.register('test@example.com', 'password123', 'testuser');
      });

      expect(result.current.user).toEqual(mockUser);
      expect(localStorageMock.setItem).toHaveBeenCalledWith('token', mockToken);
      expect(result.current.error).toBeNull();
    });

    it('should handle registration errors', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Email already exists' }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        try {
          await result.current.register('existing@example.com', 'password123', 'testuser');
        } catch (err) {
          // Expected error
        }
      });

      expect(result.current.error).toBe('Email already exists');
      expect(result.current.user).toBeNull();
    });

    it('should set loading state during registration', async () => {
      (global.fetch as any).mockImplementation(
        () => new Promise(resolve =>
          setTimeout(
            () =>
              resolve({
                ok: true,
                json: async () => ({ data: { token: 'token', user: {} } }),
              }),
            50
          )
        )
      );

      const { result } = renderHook(() => useAuth());

      act(() => {
        result.current.register('test@example.com', 'password123', 'testuser');
      });

      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const mockUser = { id: '1', email: 'test@example.com', username: 'testuser' };
      const mockToken = 'test-token-123';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { token: mockToken, user: mockUser },
        }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.user).toEqual(mockUser);
      expect(localStorageMock.setItem).toHaveBeenCalledWith('token', mockToken);
      expect(result.current.error).toBeNull();
    });

    it('should handle login errors', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Invalid credentials' }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'wrongpassword');
        } catch (err) {
          // Expected error
        }
      });

      expect(result.current.error).toBe('Invalid credentials');
      expect(result.current.user).toBeNull();
    });

    it('should send correct request payload', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { token: 'token', user: {} } }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/login',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'test@example.com',
            password: 'password123',
          }),
        })
      );
    });
  });

  describe('logout', () => {
    it('should clear user and token on logout', async () => {
      const mockUser = { id: '1', email: 'test@example.com', username: 'testuser' };
      const mockToken = 'test-token-123';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { token: mockToken, user: mockUser },
        }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.user).not.toBeNull();

      act(() => {
        result.current.logout();
      });

      expect(result.current.user).toBeNull();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
    });
  });

  describe('verifyToken', () => {
    it('should verify valid token', async () => {
      localStorageMock.getItem.mockReturnValueOnce('valid-token');
      const mockUser = { id: '1', email: 'test@example.com', username: 'testuser' };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockUser }),
      });

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.user).not.toBeNull();
      });

      expect(result.current.user).toEqual(mockUser);
    });

    it('should return false for invalid token', async () => {
      localStorageMock.getItem.mockReturnValueOnce(null);

      const { result } = renderHook(() => useAuth());

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when user is logged in', async () => {
      const mockUser = { id: '1', email: 'test@example.com', username: 'testuser' };
      const mockToken = 'test-token-123';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { token: mockToken, user: mockUser },
        }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should return false when user is not logged in', () => {
      const { result } = renderHook(() => useAuth());
      expect(result.current.isAuthenticated).toBe(false);
    });
  });
});
