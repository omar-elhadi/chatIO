import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMessages } from '../../hooks/useMessages';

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

describe('useMessages Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (global.fetch as any).mockClear();
    localStorageMock.getItem.mockReturnValue('test-token');
  });

  describe('fetchMessages', () => {
    it('should fetch messages for a room', async () => {
      const mockMessages = [
        {
          id: '1',
          content: 'Hello',
          userId: 'user1',
          username: 'User One',
          roomId: 'room1',
          createdAt: '2024-01-01T10:00:00Z',
        },
        {
          id: '2',
          content: 'Hi there',
          userId: 'user2',
          username: 'User Two',
          roomId: 'room1',
          createdAt: '2024-01-01T10:05:00Z',
        },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockMessages }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.fetchMessages('room1');
      });

      expect(result.current.messages).toEqual(mockMessages);
      expect(result.current.error).toBeNull();
    });

    it('should handle fetch messages error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch messages' }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.fetchMessages('room1');
      });

      expect(result.current.error).toBe('Failed to fetch messages');
      expect(result.current.messages).toEqual([]);
    });

    it('should paginate messages with limit and offset', async () => {
      const mockMessages = [{ id: '1', content: 'Message' } as any];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockMessages }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.fetchMessages('room1', 20, 40);
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/messages?roomId=room1&limit=20&offset=40',
        expect.any(Object)
      );
    });

    it('should include authorization header', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [] }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.fetchMessages('room1');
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

    it('should set hasMore based on message count', async () => {
      const fiftyMessages = Array.from({ length: 50 }, (_, i) => ({
        id: `${i}`,
        content: `Message ${i}`,
      } as any));

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: fiftyMessages }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.fetchMessages('room1', 50, 0);
      });

      expect(result.current.hasMore).toBe(true);
    });
  });

  describe('sendMessage', () => {
    it('should send a message successfully', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { id: '3', content: 'New message', userId: 'user1', username: 'User One', roomId: 'room1', createdAt: '2024-01-01T10:10:00Z' },
        }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.sendMessage('room1', 'New message');
      });

      expect(result.current.error).toBeNull();
    });

    it('should handle send message error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Message too long' }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        try {
          await result.current.sendMessage('room1', 'x'.repeat(5000));
        } catch (err) {
          // Expected error
        }
      });

      expect(result.current.error).toBe('Message too long');
    });

    it('should send correct POST request', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { id: '3' } }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.sendMessage('room1', 'Test message');
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/messages',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ roomId: 'room1', content: 'Test message' }),
        })
      );
    });
  });

  describe('editMessage', () => {
    it('should edit a message successfully', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { id: '1', content: 'Updated message' } }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.editMessage('1', 'Updated message');
      });

      expect(result.current.error).toBeNull();
    });

    it('should handle edit message error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Message not found' }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        try {
          await result.current.editMessage('invalid-id', 'Updated');
        } catch (err) {
          // Expected error
        }
      });

      expect(result.current.error).toBe('Message not found');
    });

    it('should send correct PUT request', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: {} }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.editMessage('msg1', 'New content');
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/messages/msg1',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify({ content: 'New content' }),
        })
      );
    });
  });

  describe('deleteMessage', () => {
    it('should delete a message successfully', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { success: true } }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.deleteMessage('1');
      });

      expect(result.current.error).toBeNull();
    });

    it('should handle delete message error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Unauthorized to delete' }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        try {
          await result.current.deleteMessage('1');
        } catch (err) {
          // Expected error
        }
      });

      expect(result.current.error).toBe('Unauthorized to delete');
    });

    it('should send correct DELETE request', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: {} }),
      });

      const { result } = renderHook(() => useMessages());

      await act(async () => {
        await result.current.deleteMessage('msg1');
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/messages/msg1',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  describe('searchMessages', () => {
    it('should search messages with query', async () => {
      const mockSearchResults = [
        { id: '1', content: 'Search result 1', userId: 'user1', username: 'User 1', roomId: 'room1', createdAt: '2024-01-01' },
        { id: '2', content: 'Search result 2', userId: 'user2', username: 'User 2', roomId: 'room1', createdAt: '2024-01-02' },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockSearchResults }),
      });

      const { result } = renderHook(() => useMessages());

      let searchResults;
      await act(async () => {
        searchResults = await result.current.searchMessages('query', 'room1');
      });

      expect(searchResults).toEqual(mockSearchResults);
    });
  });

  describe('addMessage', () => {
    it('should add a message to the list', () => {
      const { result } = renderHook(() => useMessages());

      const newMessage = {
        id: '1',
        content: 'New message',
        userId: 'user1',
        username: 'User One',
        roomId: 'room1',
        createdAt: '2024-01-01T10:00:00Z',
      };

      act(() => {
        result.current.addMessage(newMessage);
      });

      expect(result.current.messages).toContain(newMessage);
    });
  });

  describe('updateMessage', () => {
    it('should update a message in the list', () => {
      const initialMessage = {
        id: '1',
        content: 'Original',
        userId: 'user1',
        username: 'User One',
        roomId: 'room1',
        createdAt: '2024-01-01T10:00:00Z',
      };

      const { result } = renderHook(() => useMessages());

      act(() => {
        result.current.addMessage(initialMessage);
      });

      act(() => {
        result.current.updateMessage('1', 'Updated content');
      });

      expect(result.current.messages[0].content).toBe('Updated content');
    });
  });

  describe('removeMessage', () => {
    it('should remove a message from the list', () => {
      const message = {
        id: '1',
        content: 'Test message',
        userId: 'user1',
        username: 'User One',
        roomId: 'room1',
        createdAt: '2024-01-01T10:00:00Z',
      };

      const { result } = renderHook(() => useMessages());

      act(() => {
        result.current.addMessage(message);
      });

      expect(result.current.messages.length).toBe(1);

      act(() => {
        result.current.removeMessage('1');
      });

      expect(result.current.messages.length).toBe(0);
    });
  });
});
