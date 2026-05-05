import { useState, useCallback, useEffect } from "react";
import notificationService from "../services/notificationService";
import useSocket from "./useSocket";
import useAuth from "./useAuth";

export default function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const { connect } = useSocket();

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const [data, countData] = await Promise.all([
        notificationService.list(),
        notificationService.getUnreadCount(),
      ]);
      setNotifications(data.notifications || []);
      setUnreadCount(countData.count || 0);
    } catch {
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
    }
  }, []);

  const deleteNotification = useCallback(async (id) => {
    try {
      const existing = notifications.find((n) => n.id === id);
      await notificationService.delete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (existing && !existing.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch {
    }
  }, [notifications]);

  useEffect(() => {
    if (!user?.id) return;

    const socket = connect();
    socket.emit("join_user_room", { userId: user.id });

    socket.on("new_notification", ({ notification }) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      socket.emit("leave_user_room", { userId: user.id });
      socket.off("new_notification");
    };
  }, [user?.id, connect]);

  useEffect(() => {
    if (user?.id) {
      loadNotifications();
    }
  }, [user?.id, loadNotifications]);

  return {
    notifications,
    unreadCount,
    isLoading,
    loadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
}
