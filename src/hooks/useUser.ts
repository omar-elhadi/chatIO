import { useState, useCallback } from 'react';

interface UserProfile {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  bio?: string;
  createdAt: string;
}

interface UseUserReturn {
  profile: UserProfile | null;
  users: UserProfile[];
  isLoading: boolean;
  error: string | null;
  getProfile: (userId: string) => Promise<UserProfile | null>;
  updateProfile: (userId: string, data: Partial<UserProfile>) => Promise<void>;
  searchUsers: (query: string) => Promise<UserProfile[]>;
}

const API_BASE = 'http://localhost:3000/api';

export const useUser = (): UseUserReturn => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const getToken = (): string | null => localStorage.getItem('token');

  const getProfile = useCallback(async (userId: string): Promise<UserProfile | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/users/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user profile');
      }

      const data = await response.json();
      const userData = data.data;
      setProfile(userData);
      return userData;
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to fetch user profile';
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProfile = useCallback(
    async (userId: string, data: Partial<UserProfile>) => {
      setIsLoading(true);
      setError(null);

      try {
        const token = getToken();
        const response = await fetch(`${API_BASE}/users/${userId}`, {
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
            errorData.message || 'Failed to update profile'
          );
        }

        const result = await response.json();
        setProfile(result.data);
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Failed to update profile';
        setError(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const searchUsers = useCallback(
    async (query: string): Promise<UserProfile[]> => {
      setIsLoading(true);
      setError(null);

      try {
        const token = getToken();
        const response = await fetch(
          `${API_BASE}/users/search?q=${encodeURIComponent(query)}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              ...(token && { Authorization: `Bearer ${token}` }),
            },
          }
        );

        if (!response.ok) {
          throw new Error('Search failed');
        }

        const data = await response.json();
        const searchResults = data.data || [];
        setUsers(searchResults);
        return searchResults;
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Search failed';
        setError(errorMsg);
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return {
    profile,
    users,
    isLoading,
    error,
    getProfile,
    updateProfile,
    searchUsers,
  };
};
