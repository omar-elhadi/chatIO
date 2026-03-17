import { useState, useCallback } from 'react';

interface Message {
  id: string;
  content: string;
  userId: string;
  username: string;
  roomId: string;
  createdAt: string;
  updatedAt?: string;
}

interface UseMessagesReturn {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  fetchMessages: (roomId: string, limit?: number, offset?: number) => Promise<void>;
  sendMessage: (roomId: string, content: string, onEmit?: (event: string, data: any) => void) => Promise<void>;
  editMessage: (messageId: string, content: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  searchMessages: (query: string, roomId?: string) => Promise<Message[]>;
  addMessage: (message: Message) => void;
  updateMessage: (messageId: string, content: string) => void;
  removeMessage: (messageId: string) => void;
}

const API_BASE = 'http://localhost:3000/api';

export const useMessages = (): UseMessagesReturn => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const getToken = (): string | null => localStorage.getItem('token');

  const fetchMessages = useCallback(
    async (roomId: string, limit: number = 50, offset: number = 0) => {
      setIsLoading(true);
      setError(null);

      try {
        const token = getToken();
        const response = await fetch(
          `${API_BASE}/messages?roomId=${roomId}&limit=${limit}&offset=${offset}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch messages');
        }

        const data = await response.json();
        const fetchedMessages = data.data || [];
        
        if (offset === 0) {
          setMessages(fetchedMessages);
        } else {
          setMessages((prev) => [...prev, ...fetchedMessages]);
        }

        setHasMore(fetchedMessages.length === limit);
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Failed to fetch messages';
        setError(errorMsg);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const sendMessage = useCallback(
    async (roomId: string, content: string, onEmit?: (event: string, data: any) => void) => {
      setError(null);

      try {
        const token = getToken();
        const response = await fetch(`${API_BASE}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ roomId, content }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.message || 'Failed to send message'
          );
        }

        const data = await response.json();
        const newMessage = data.data;

        // Add message to local state
        setMessages((prev) => [...prev, newMessage]);

        // Emit socket event if callback provided
        if (onEmit) {
          onEmit('send-message', {
            roomId,
            message: newMessage,
          });
        }
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Failed to send message';
        setError(errorMsg);
        throw err;
      }
    },
    []
  );

  const editMessage = useCallback(async (messageId: string, content: string) => {
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/messages/${messageId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || 'Failed to edit message'
        );
      }

      await response.json();
      updateMessage(messageId, content);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to edit message';
      setError(errorMsg);
      throw err;
    }
  }, []);

  const deleteMessage = useCallback(async (messageId: string) => {
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/messages/${messageId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || 'Failed to delete message'
        );
      }

      removeMessage(messageId);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to delete message';
      setError(errorMsg);
      throw err;
    }
  }, []);

  const searchMessages = useCallback(
    async (query: string, roomId?: string): Promise<Message[]> => {
      setIsLoading(true);
      setError(null);

      try {
        const token = getToken();
        const params = new URLSearchParams({ q: query });
        if (roomId) {
          params.append('roomId', roomId);
        }

        const response = await fetch(`${API_BASE}/messages/search?${params.toString()}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Search failed');
        }

        const data = await response.json();
        return data.data || [];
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

  const addMessage = useCallback((message: Message) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  const updateMessage = useCallback((messageId: string, content: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, content, updatedAt: new Date().toISOString() } : msg
      )
    );
  }, []);

  const removeMessage = useCallback((messageId: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
  }, []);

  return {
    messages,
    isLoading,
    error,
    hasMore,
    fetchMessages,
    sendMessage,
    editMessage,
    deleteMessage,
    searchMessages,
    addMessage,
    updateMessage,
    removeMessage,
  };
};
