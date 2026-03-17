import { useState, useCallback } from 'react';

interface Room {
  id: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface RoomMember {
  id: string;
  username: string;
  avatar?: string;
}

interface UseRoomReturn {
  currentRoom: Room | null;
  rooms: Room[];
  members: RoomMember[];
  isLoading: boolean;
  error: string | null;
  fetchRooms: () => Promise<void>;
  selectRoom: (roomId: string) => Promise<void>;
  createRoom: (name: string, description?: string) => Promise<Room | null>;
  joinRoom: (roomId: string, onSocket?: (event: string, data: any) => void) => Promise<void>;
  leaveRoom: (roomId: string, onSocket?: (event: string, data: any) => void) => Promise<void>;
  updateRoom: (roomId: string, data: Partial<Room>) => Promise<void>;
  getRoomMembers: (roomId: string) => Promise<RoomMember[]>;
}

const API_BASE = 'http://localhost:3000/api';

export const useRoom = (): UseRoomReturn => {
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const getToken = (): string | null => localStorage.getItem('token');

  const fetchRooms = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/rooms`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch rooms');
      }

      const data = await response.json();
      const roomsList = data.data || [];
      setRooms(roomsList);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to fetch rooms';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const selectRoom = useCallback(async (roomId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/rooms/${roomId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch room');
      }

      const data = await response.json();
      setCurrentRoom(data.data);
      await getRoomMembers(roomId);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to select room';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createRoom = useCallback(
    async (name: string, description?: string): Promise<Room | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const token = getToken();
        const response = await fetch(`${API_BASE}/rooms`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name, description }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.message || 'Failed to create room'
          );
        }

        const data = await response.json();
        const newRoom = data.data;
        setRooms((prev) => [...prev, newRoom]);
        return newRoom;
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Failed to create room';
        setError(errorMsg);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const joinRoom = useCallback(
    async (roomId: string, onSocket?: (event: string, data: any) => void) => {
      setIsLoading(true);
      setError(null);

      try {
        const token = getToken();
        
        // API call to join room
        const response = await fetch(`${API_BASE}/rooms/${roomId}/join`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.message || 'Failed to join room'
          );
        }

        // Emit socket event if callback provided
        if (onSocket) {
          onSocket('join-room', { roomId });
        }

        await selectRoom(roomId);
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Failed to join room';
        setError(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [selectRoom]
  );

  const leaveRoom = useCallback(
    async (roomId: string, onSocket?: (event: string, data: any) => void) => {
      setIsLoading(true);
      setError(null);

      try {
        const token = getToken();
        
        // API call to leave room
        const response = await fetch(`${API_BASE}/rooms/${roomId}/leave`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.message || 'Failed to leave room'
          );
        }

        // Emit socket event if callback provided
        if (onSocket) {
          onSocket('leave-room', { roomId });
        }

        setCurrentRoom(null);
        setMembers([]);
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Failed to leave room';
        setError(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const updateRoom = useCallback(
    async (roomId: string, data: Partial<Room>) => {
      setIsLoading(true);
      setError(null);

      try {
        const token = getToken();
        const response = await fetch(`${API_BASE}/rooms/${roomId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.message || 'Failed to update room'
          );
        }

        const result = await response.json();
        setCurrentRoom(result.data);
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Failed to update room';
        setError(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const getRoomMembers = useCallback(async (roomId: string): Promise<RoomMember[]> => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/rooms/${roomId}/members`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch room members');
      }

      const data = await response.json();
      const membersList = data.data || [];
      setMembers(membersList);
      return membersList;
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to fetch room members';
      setError(errorMsg);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    currentRoom,
    rooms,
    members,
    isLoading,
    error,
    fetchRooms,
    selectRoom,
    createRoom,
    joinRoom,
    leaveRoom,
    updateRoom,
    getRoomMembers,
  };
};
