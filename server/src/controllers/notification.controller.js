import {
  getNotificationsForUser,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  getUnreadCount,
} from "../services/notification.service.js";

export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await getNotificationsForUser(req.user.sub);
    return res.json({ notifications });
  } catch (error) {
    return next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const notification = await markNotificationAsRead(req.params.id, req.user.sub);
    return res.json({ notification });
  } catch (error) {
    return next(error);
  }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    await markAllNotificationsAsRead(req.user.sub);
    return res.json({ message: "Всички известия са маркирани като прочетени." });
  } catch (error) {
    return next(error);
  }
};

export const deleteNotif = async (req, res, next) => {
  try {
    await deleteNotification(req.params.id, req.user.sub);
    return res.json({ message: "Известието е изтрито." });
  } catch (error) {
    return next(error);
  }
};

export const getUnread = async (req, res, next) => {
  try {
    const count = await getUnreadCount(req.user.sub);
    return res.json({ count });
  } catch (error) {
    return next(error);
  }
};
