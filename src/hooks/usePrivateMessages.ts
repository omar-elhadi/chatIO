import { useState, useCallback } from "react";

interface PrivateMessage {
  id: number;
  content: string;
  fromId: number;
  toId: number;
  from: {
    id: number;
    username: string;
    email: string;
    avatar: string | null;
  };
  to: {
    id: number;
    username: string;
    email: string;
    avatar: string | null;
  };
  createdAt: string;
  attachmentUrl?: string | null;
}

interface UsePrivateMessagesReturn {
  messages: PrivateMessage[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  fetchPrivateChat: (
    otherUserId: number,
    limit?: number,
    offset?: number,
  ) => Promise<void>;
  sendPrivateMessage: (
    recipientId: number,
    content: string,
    attachmentUrl?: string,
  ) => Promise<void>;
  addMessage: (message: PrivateMessage) => void;
  clearMessages: () => void;
}

const API_BASE = "http://localhost:3000/api";

export const usePrivateMessages = (): UsePrivateMessagesReturn => {
  const [messages, setMessages] = useState<PrivateMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const getToken = (): string | null => localStorage.getItem("token");

  const fetchPrivateChat = useCallback(
    async (otherUserId: number, limit: number = 50, offset: number = 0) => {
      setIsLoading(true);
      setError(null);

      try {
        const token = getToken();
        const response = await fetch(
          `${API_BASE}/private/${otherUserId}?limit=${limit}&offset=${offset}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Failed to fetch private messages");
        }

        const result = await response.json();
        const fetchedMessages = result.data?.messages || [];

        if (offset === 0) {
          setMessages(fetchedMessages);
        } else {
          setMessages((prev) => [...prev, ...fetchedMessages]);
        }

        setHasMore(result.data?.hasMore ?? false);
      } catch (err) {
        const errorMsg =
          err instanceof Error
            ? err.message
            : "Failed to fetch private messages";
        setError(errorMsg);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const sendPrivateMessage = useCallback(
    async (recipientId: number, content: string, attachmentUrl?: string) => {
      setError(null);

      try {
        const token = getToken();
        const response = await fetch(`${API_BASE}/private/${recipientId}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            content,
            ...(attachmentUrl && { attachmentUrl }),
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to send private message");
        }

        const result = await response.json();
        const newMessage = result.data;

        // Add message to state
        setMessages((prev) => [newMessage, ...prev]);
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Failed to send private message";
        setError(errorMsg);
        throw err;
      }
    },
    [],
  );

  const addMessage = useCallback((message: PrivateMessage) => {
    setMessages((prev) => [message, ...prev]);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
    setHasMore(true);
  }, []);

  return {
    messages,
    isLoading,
    error,
    hasMore,
    fetchPrivateChat,
    sendPrivateMessage,
    addMessage,
    clearMessages,
  };
};
