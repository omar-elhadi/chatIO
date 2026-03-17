import { useState, useCallback } from 'react';

interface Notification {
  id: string;
  userId: string;
  type: 'message' | 'mention' | 'room_invite' | 'user_status';
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: string;
}

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  fetchNotifications: () => Promise<void>;
  getUnread: () => Notification[];
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  addNotification: (notification: Notification) => void;
}

const API_BASE = 'http://localhost:3000/api';

export const useNotifications = (): UseNotificationsReturn => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const getToken = (): string | null => localStorage.getItem('token');

  const updateUnreadCount = useCallback((notifs: Notification[]) => {
    const unread = notifs.filter((n) => !n.isRead).length;
    setUnreadCount(unread);
  }, []);

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/notifications`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }

      const data = await response.json();
      const notifs = data.data || [];
      setNotifications(notifs);
      updateUnreadCount(notifs);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to fetch notifications';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [updateUnreadCount]);

  const getUnread = useCallback((): Notification[] => {
    return notifications.filter((n) => !n.isRead);
  }, [notifications]);

  const markAsRead = useCallback(async (notificationId: string) => {
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(
        `${API_BASE}/notifications/${notificationId}/read`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to mark notification as read');
      }

      // Update local state
      const updatedNotifications = notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      );
      setNotifications(updatedNotifications);
      updateUnreadCount(updatedNotifications);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to mark notification as read';
      setError(errorMsg);
      throw err;
    }
  }, [notifications, updateUnreadCount]);

  const markAllAsRead = useCallback(async () => {
    setError(null);

    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/notifications/read-all`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to mark all notifications as read');
      }

      // Update local state
      const updatedNotifications = notifications.map((n) => ({ ...n, isRead: true }));
      setNotifications(updatedNotifications);
      setUnreadCount(0);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to mark all notifications as read';
      setError(errorMsg);
      throw err;
    }
  }, [notifications]);

  const deleteNotification = useCallback(
    async (notificationId: string) => {
      setError(null);

      try {
        const token = getToken();
        const response = await fetch(
          `${API_BASE}/notifications/${notificationId}`,
          {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to delete notification');
        }

        // Update local state
        const updatedNotifications = notifications.filter(
          (n) => n.id !== notificationId
        );
        setNotifications(updatedNotifications);
        updateUnreadCount(updatedNotifications);
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Failed to delete notification';
        setError(errorMsg);
        throw err;
      }
    },
    [notifications, updateUnreadCount]
  );

  const addNotification = useCallback(
    (notification: Notification) => {
      setNotifications((prev) => [notification, ...prev]);
      if (!notification.isRead) {
        setUnreadCount((prev) => prev + 1);
      }
    },
    []
  );

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    fetchNotifications,
    getUnread,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    addNotification,
  };
};
