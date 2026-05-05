import prisma from "../config/db.js";
import { getSocket } from "../config/socket.js";
import { notifyNewTask } from "./notification.service.js";

const ensureMembership = async (eventId, userId) => {
  const membership = await prisma.eventParticipant.findUnique({
    where: { eventId_userId: { eventId, userId } },
  });

  if (!membership) {
    const error = new Error("Нямате достъп до тази среща.");
    error.status = 403;
    throw error;
  }

  return membership;
};

const ensureOrganizer = async (eventId, userId) => {
  const membership = await ensureMembership(eventId, userId);
  if (membership.role !== "organizer") {
    const error = new Error("Само организаторът може да управлява задачи.");
    error.status = 403;
    throw error;
  }
  return membership;
};

export const listTasks = async (eventId, userId) => {
  await ensureMembership(eventId, userId);

  const tasks = await prisma.task.findMany({
    where: { eventId },
    include: { assignee: { select: { id: true, name: true, avatarUrl: true } } },
    orderBy: { createdAt: "desc" },
  });

  return tasks.map((task) => ({
    ...task,
    assignedTo: task.assignedTo,
  }));
};

export const createTask = async (eventId, userId, payload) => {
  await ensureOrganizer(eventId, userId);

  const task = await prisma.task.create({
    data: {
      eventId,
      sectionId: payload.sectionId || null,
      title: payload.title,
      description: payload.description || null,
      assignedTo: payload.assignedTo || null,
      dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
      createdBy: userId,
    },
    include: { assignee: { select: { id: true, name: true, avatarUrl: true } } },
  });

  if (payload.assignedTo) {
    notifyNewTask(eventId, task.id, payload.title, payload.assignedTo, userId);
  }

  return task;
};

export const updateTask = async (eventId, taskId, userId, payload) => {
  await ensureOrganizer(eventId, userId);

  const task = await prisma.task.findFirst({ where: { id: taskId, eventId } });
  if (!task) {
    const error = new Error("Задачата не е намерена.");
    error.status = 404;
    throw error;
  }

  const data = {
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.description !== undefined ? { description: payload.description } : {}),
    ...(payload.assignedTo !== undefined ? { assignedTo: payload.assignedTo } : {}),
    ...(payload.dueDate !== undefined
      ? { dueDate: payload.dueDate ? new Date(payload.dueDate) : null }
      : {}),
  };

  return prisma.task.update({
    where: { id: taskId },
    data,
    include: { assignee: { select: { id: true, name: true, avatarUrl: true } } },
  });
};

export const updateTaskStatus = async (eventId, taskId, userId, status) => {
  const membership = await ensureMembership(eventId, userId);

  const task = await prisma.task.findFirst({ where: { id: taskId, eventId } });
  if (!task) {
    const error = new Error("Задачата не е намерена.");
    error.status = 404;
    throw error;
  }

  const isOrganizer = membership.role === "organizer";
  const isAssignee = task.assignedTo === userId;
  if (!isOrganizer && !isAssignee) {
    const error = new Error("Можете да променяте само задачите, които са ви възложени.");
    error.status = 403;
    throw error;
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: { status },
    include: { assignee: { select: { id: true, name: true, avatarUrl: true } } },
  });

  const io = getSocket();
  if (io) {
    io.to(`event:${eventId}`).emit("task_status_changed", {
      taskId,
      status,
      userId,
      task: updated,
    });
  }

  return updated;
};

export const deleteTask = async (eventId, taskId, userId) => {
  await ensureOrganizer(eventId, userId);

  const task = await prisma.task.findFirst({ where: { id: taskId, eventId } });
  if (!task) {
    const error = new Error("Задачата не е намерена.");
    error.status = 404;
    throw error;
  }

  await prisma.task.delete({ where: { id: taskId } });
};
