import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useNotifications } from '../../hooks/useNotifications';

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

describe('useNotifications Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (global.fetch as any).mockClear();
    localStorageMock.getItem.mockReturnValue('test-token');
  });

  describe('fetchNotifications', () => {
    it('should fetch notifications successfully', async () => {
      const mockNotifications = [
        {
          id: '1',
          userId: 'user1',
          type: 'message' as const,
          title: 'New message',
          message: 'You have a new message',
          isRead: false,
          createdAt: '2024-01-01T10:00:00Z',
        },
        {
          id: '2',
          userId: 'user1',
          type: 'mention' as const,
          title: 'Mentioned',
          message: 'You were mentioned in General',
          isRead: false,
          createdAt: '2024-01-01T10:05:00Z',
        },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockNotifications }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.fetchNotifications();
      });

      expect(result.current.notifications).toEqual(mockNotifications);
      expect(result.current.error).toBeNull();
    });

    it('should calculate unread count correctly', async () => {
      const mockNotifications = [
        {
          id: '1',
          userId: 'user1',
          type: 'message' as const,
          title: 'New message',
          message: 'Message 1',
          isRead: false,
          createdAt: '2024-01-01T10:00:00Z',
        },
        {
          id: '2',
          userId: 'user1',
          type: 'message' as const,
          title: 'New message',
          message: 'Message 2',
          isRead: true,
          createdAt: '2024-01-01T10:05:00Z',
        },
        {
          id: '3',
          userId: 'user1',
          type: 'message' as const,
          title: 'New message',
          message: 'Message 3',
          isRead: false,
          createdAt: '2024-01-01T10:10:00Z',
        },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockNotifications }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.fetchNotifications();
      });

      expect(result.current.unreadCount).toBe(2);
    });

    it('should handle fetch notifications error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch notifications' }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.fetchNotifications();
      });

      expect(result.current.error).toBe('Failed to fetch notifications');
      expect(result.current.notifications).toEqual([]);
    });

    it('should include authorization header', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [] }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.fetchNotifications();
      });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-token',
          }),
        })
      );
    });

    it('should set loading state during fetch', async () => {
      (global.fetch as any).mockImplementation(
        () => new Promise(resolve =>
          setTimeout(
            () =>
              resolve({
                ok: true,
                json: async () => ({ data: [] }),
              }),
            50
          )
        )
      );

      const { result } = renderHook(() => useNotifications());

      act(() => {
        result.current.fetchNotifications();
      });

      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('markAsRead', () => {
    it('should mark a notification as read', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { success: true } }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.markAsRead('1');
      });

      expect(result.current.error).toBeNull();
    });

    it('should send correct PUT request', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: {} }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.markAsRead('notif1');
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/notifications/notif1/read',
        expect.objectContaining({
          method: 'PUT',
        })
      );
    });

    it('should handle mark as read error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Notification not found' }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        try {
          await result.current.markAsRead('invalid-id');
        } catch (err) {
          // Expected error
        }
      });

      expect(result.current.error).toBe('Notification not found');
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { success: true } }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.markAllAsRead();
      });

      expect(result.current.error).toBeNull();
    });

    it('should send correct PUT request to mark all', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: {} }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.markAllAsRead();
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/notifications/read-all',
        expect.objectContaining({
          method: 'PUT',
        })
      );
    });
  });

  describe('deleteNotification', () => {
    it('should delete a notification', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { success: true } }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.deleteNotification('1');
      });

      expect(result.current.error).toBeNull();
    });

    it('should send correct DELETE request', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: {} }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.deleteNotification('notif1');
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/notifications/notif1',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  describe('getUnread', () => {
    it('should return only unread notifications', async () => {
      const mockNotifications = [
        {
          id: '1',
          userId: 'user1',
          type: 'message' as const,
          title: 'Message 1',
          message: 'Unread message',
          isRead: false,
          createdAt: '2024-01-01T10:00:00Z',
        },
        {
          id: '2',
          userId: 'user1',
          type: 'message' as const,
          title: 'Message 2',
          message: 'Read message',
          isRead: true,
          createdAt: '2024-01-01T10:05:00Z',
        },
        {
          id: '3',
          userId: 'user1',
          type: 'message' as const,
          title: 'Message 3',
          message: 'Another unread',
          isRead: false,
          createdAt: '2024-01-01T10:10:00Z',
        },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockNotifications }),
      });

      const { result } = renderHook(() => useNotifications());

      await act(async () => {
        await result.current.fetchNotifications();
      });

      const unread = result.current.getUnread();
      expect(unread.length).toBe(2);
      expect(unread.every(n => !n.isRead)).toBe(true);
    });
  });

  describe('addNotification', () => {
    it('should add a new notification', () => {
      const { result } = renderHook(() => useNotifications());

      const newNotification = {
        id: '1',
        userId: 'user1',
        type: 'message' as const,
        title: 'New message',
        message: 'You have a new message',
        isRead: false,
        createdAt: '2024-01-01T10:00:00Z',
      };

      act(() => {
        result.current.addNotification(newNotification);
      });

      expect(result.current.notifications).toContain(newNotification);
      expect(result.current.unreadCount).toBe(1);
    });

    it('should increment unread count when adding unread notification', () => {
      const { result } = renderHook(() => useNotifications());

      const unreadNotif = {
        id: '1',
        userId: 'user1',
        type: 'message' as const,
        title: 'New',
        message: 'Message',
        isRead: false,
        createdAt: '2024-01-01T10:00:00Z',
      };

      act(() => {
        result.current.addNotification(unreadNotif);
      });

      expect(result.current.unreadCount).toBe(1);

      const readNotif = {
        id: '2',
        userId: 'user1',
        type: 'message' as const,
        title: 'Old',
        message: 'Message',
        isRead: true,
        createdAt: '2024-01-01T09:00:00Z',
      };

      act(() => {
        result.current.addNotification(readNotif);
      });

      expect(result.current.unreadCount).toBe(1);
    });
  });
});
