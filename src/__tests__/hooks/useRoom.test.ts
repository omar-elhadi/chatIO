import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useRoom } from '../../hooks/useRoom';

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

describe('useRoom Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (global.fetch as any).mockClear();
    localStorageMock.getItem.mockReturnValue('test-token');
  });

  describe('fetchRooms', () => {
    it('should fetch rooms successfully', async () => {
      const mockRooms = [
        { id: '1', name: 'General', description: 'General chat', createdBy: 'admin', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
        { id: '2', name: 'Random', description: 'Random topics', createdBy: 'admin', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockRooms }),
      });

      const { result } = renderHook(() => useRoom());

      await act(async () => {
        await result.current.fetchRooms();
      });

      expect(result.current.rooms).toEqual(mockRooms);
      expect(result.current.error).toBeNull();
    });

    it('should handle fetch rooms error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch rooms' }),
      });

      const { result } = renderHook(() => useRoom());

      await act(async () => {
        await result.current.fetchRooms();
      });

      expect(result.current.error).toBe('Failed to fetch rooms');
      expect(result.current.rooms).toEqual([]);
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

      const { result } = renderHook(() => useRoom());

      act(() => {
        result.current.fetchRooms();
      });

      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should include authorization header', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [] }),
      });

      const { result } = renderHook(() => useRoom());

      await act(async () => {
        await result.current.fetchRooms();
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/rooms',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-token',
          }),
        })
      );
    });
  });

  describe('selectRoom', () => {
    it('should select a room and fetch members', async () => {
      const mockRoom = {
        id: '1',
        name: 'General',
        description: 'General chat',
        createdBy: 'admin',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };
      const mockMembers = [
        { id: '1', username: 'user1', avatar: 'avatar1.jpg' },
        { id: '2', username: 'user2', avatar: 'avatar2.jpg' },
      ];

      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ data: mockRoom }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ data: mockMembers }),
        });

      const { result } = renderHook(() => useRoom());

      await act(async () => {
        await result.current.selectRoom('1');
      });

      expect(result.current.currentRoom).toEqual(mockRoom);
      expect(result.current.members).toEqual(mockMembers);
    });

    it('should handle select room error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Room not found' }),
      });

      const { result } = renderHook(() => useRoom());

      await act(async () => {
        await result.current.selectRoom('invalid-id');
      });

      expect(result.current.error).toBe('Failed to fetch room');
      expect(result.current.currentRoom).toBeNull();
    });
  });

  describe('createRoom', () => {
    it('should create a new room', async () => {
      const newRoom = {
        id: '3',
        name: 'New Room',
        description: 'A new room',
        createdBy: 'user1',
        createdAt: '2024-01-02',
        updatedAt: '2024-01-02',
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: newRoom }),
      });

      const { result } = renderHook(() => useRoom());

      let createdRoom;
      await act(async () => {
        createdRoom = await result.current.createRoom('New Room', 'A new room');
      });

      expect(createdRoom).toEqual(newRoom);
      expect(result.current.error).toBeNull();
    });

    it('should handle create room error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Invalid room name' }),
      });

      const { result } = renderHook(() => useRoom());

      let createdRoom;
      await act(async () => {
        createdRoom = await result.current.createRoom('', '');
      });

      expect(createdRoom).toBeNull();
      expect(result.current.error).toBe('Invalid room name');
    });

    it('should send correct POST request for room creation', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { id: '3' } }),
      });

      const { result } = renderHook(() => useRoom());

      await act(async () => {
        await result.current.createRoom('TestRoom', 'Test description');
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/rooms',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            name: 'TestRoom',
            description: 'Test description',
          }),
        })
      );
    });
  });

  describe('joinRoom', () => {
    it('should join a room successfully', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { success: true } }),
      });

      const { result } = renderHook(() => useRoom());

      await act(async () => {
        await result.current.joinRoom('1');
      });

      expect(result.current.error).toBeNull();
    });

    it('should handle join room error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Already in room' }),
      });

      const { result } = renderHook(() => useRoom());

      await act(async () => {
        await result.current.joinRoom('1');
      });

      expect(result.current.error).toBe('Already in room');
    });
  });

  describe('leaveRoom', () => {
    it('should leave a room successfully', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { success: true } }),
      });

      const { result } = renderHook(() => useRoom());

      await act(async () => {
        await result.current.leaveRoom('1');
      });

      expect(result.current.error).toBeNull();
    });

    it('should handle leave room error', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Not in room' }),
      });

      const { result } = renderHook(() => useRoom());

      await act(async () => {
        await result.current.leaveRoom('1');
      });

      expect(result.current.error).toBe('Not in room');
    });
  });

  describe('getRoomMembers', () => {
    it('should fetch members with token authorization', async () => {
      const mockMembers = [
        { id: '1', username: 'user1', avatar: 'avatar1.jpg' },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockMembers }),
      });

      const { result } = renderHook(() => useRoom());

      let members;
      await act(async () => {
        members = await result.current.getRoomMembers('1');
      });

      expect(members).toEqual(mockMembers);
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/rooms/1/members',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-token',
          }),
        })
      );
    });
  });
});
