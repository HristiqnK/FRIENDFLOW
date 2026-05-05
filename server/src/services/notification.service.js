import prisma from "../config/db.js";
import { getSocket } from "../config/socket.js";

export const notifyUser = async (userId, type, title, message, link) => {
  const notification = await prisma.notification.create({
    data: {
      userId,
      type,
      title,
      message,
      link,
    },
  });

  const io = getSocket();
  if (io) {
    io.to(`user:${userId}`).emit("new_notification", { notification });
  }

  return notification;
};

export const getNotificationsForUser = async (userId) => {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
};

export const markNotificationAsRead = async (notificationId, userId) => {
  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
  });

  if (!notification || notification.userId !== userId) {
    const error = new Error("Известието не е намерено.");
    error.status = 404;
    throw error;
  }

  return prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  });
};

export const markAllNotificationsAsRead = async (userId) => {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
};

export const deleteNotification = async (notificationId, userId) => {
  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
  });

  if (!notification || notification.userId !== userId) {
    const error = new Error("Известието не е намерено.");
    error.status = 404;
    throw error;
  }

  await prisma.notification.delete({ where: { id: notificationId } });
};

export const getUnreadCount = async (userId) => {
  const count = await prisma.notification.count({
    where: { userId, isRead: false },
  });
  return count;
};

export const notifyNewPoll = async (eventId, pollId, question, creatorId) => {
  const participants = await prisma.eventParticipant.findMany({
    where: { eventId },
    select: { userId: true },
  });

  for (const participant of participants) {
    if (participant.userId === creatorId) continue;
    await notifyUser(
      participant.userId,
      "new_poll",
      "Нова анкета",
      `Създадена е нова анкета: "${question}"`,
      `/events/${eventId}`
    );
  }
};

export const notifyNewTask = async (eventId, taskId, title, assigneeId, creatorId) => {
  if (assigneeId && assigneeId !== creatorId) {
    await notifyUser(
      assigneeId,
      "new_task",
      "Нова задача",
      `Възложена ти е задача: "${title}"`,
      `/events/${eventId}`
    );
  }
};

export const notifyNewSection = async (eventId, sectionId, sectionTitle, creatorId) => {
  const participants = await prisma.eventParticipant.findMany({
    where: { eventId },
    select: { userId: true },
  });

  for (const participant of participants) {
    if (participant.userId === creatorId) continue;
    await notifyUser(
      participant.userId,
      "new_section",
      "Нова секция",
      `Добавена е нова секция: "${sectionTitle}"`,
      `/events/${eventId}`
    );
  }
};

export const notifyNewEvent = async (eventId, eventTitle, creatorId, participantIds) => {
  for (const participantId of participantIds) {
    if (participantId === creatorId) continue;
    await notifyUser(
      participantId,
      "new_event",
      "Нова среща",
      `Добавен си към среща: "${eventTitle}"`,
      `/events/${eventId}`
    );
  }
};
