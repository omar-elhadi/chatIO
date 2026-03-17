import { useState, useCallback, useRef, useEffect } from "react";

interface SearchUser {
  id: number;
  username: string;
  email: string;
  avatar: string | null;
  lastSeen: string;
}

interface UseUserSearchReturn {
  results: SearchUser[];
  isSearching: boolean;
  error: string | null;
  searchUsers: (query: string) => Promise<void>;
  clearResults: () => void;
}

const API_BASE = "http://localhost:3000/api";
const DEBOUNCE_DELAY = 300; // ms

export const useUserSearch = (): UseUserSearchReturn => {
  const [results, setResults] = useState<SearchUser[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getToken = (): string | null => localStorage.getItem("token");

  const performSearch = useCallback(async (query: string) => {
    if (!query || query.trim().length === 0) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(
        `${API_BASE}/private/search/users?q=${encodeURIComponent(query)}&limit=20`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to search users");
      }

      const result = await response.json();
      setResults(result.data || []);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to search users";
      setError(errorMsg);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const searchUsers = useCallback(
    (query: string) => {
      // Clear existing timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new timer for debounced search
      debounceTimerRef.current = setTimeout(() => {
        performSearch(query).catch((err) => {
          console.error("Search error:", err);
        });
      }, DEBOUNCE_DELAY);

      return Promise.resolve();
    },
    [performSearch],
  );

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return {
    results,
    isSearching,
    error,
    searchUsers,
    clearResults,
  };
};
