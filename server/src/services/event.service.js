import { randomUUID } from "crypto";
import prisma from "../config/db.js";
import { getSocket } from "../config/socket.js";
import { sendInviteEmail } from "./email.service.js";
import { notifyNewEvent } from "./notification.service.js";

const includeEvent = {
  participants: {
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
        },
      },
    },
  },
  creator: {
    select: {
      id: true,
      name: true,
      avatarUrl: true,
    },
  },
};

const mapEvent = (event) => ({
  id: event.id,
  title: event.title,
  description: event.description,
  coverImage: event.coverImage,
  dateTime: event.dateTime,
  location: event.location,
  status: event.status,
  createdBy: event.createdBy,
  createdAt: event.createdAt,
  participants: event.participants,
  participantsCount: event.participants.length,
  creator: event.creator,
});

const getMembership = async (eventId, userId) =>
  prisma.eventParticipant.findUnique({
    where: { eventId_userId: { eventId, userId } },
  });

export const listEventsForUser = async (userId) => {
  const records = await prisma.event.findMany({
    where: {
      participants: {
        some: { userId },
      },
    },
    include: includeEvent,
    orderBy: { dateTime: "asc" },
  });

  return records.map(mapEvent);
};

export const listOrganizedEvents = async (userId) => {
  const records = await prisma.event.findMany({
    where: { createdBy: userId },
    include: includeEvent,
    orderBy: { createdAt: "desc" },
  });

  return records.map(mapEvent);
};

export const listParticipatingEvents = async (userId) => {
  const records = await prisma.event.findMany({
    where: {
      participants: {
        some: {
          userId,
          role: "participant",
        },
      },
    },
    include: includeEvent,
    orderBy: { createdAt: "desc" },
  });

  return records.map(mapEvent);
};

export const createEventForUser = async (userId, payload) => {
  const event = await prisma.event.create({
    data: {
      title: payload.title,
      description: payload.description,
      location: payload.location,
      coverImage: payload.coverImage,
      dateTime: payload.dateTime ? new Date(payload.dateTime) : null,
      status: "draft",
      createdBy: userId,
      participants: {
        create: {
          userId,
          role: "organizer",
        },
      },
    },
    include: includeEvent,
  });

  return mapEvent(event);
};

export const getEventByIdForUser = async (eventId, userId) => {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: includeEvent,
  });

  if (!event) {
    const error = new Error("Срещата не е намерена.");
    error.status = 404;
    throw error;
  }

  const membership = event.participants.find((item) => item.userId === userId);
  if (!membership) {
    const error = new Error("Нямате достъп до тази среща.");
    error.status = 403;
    throw error;
  }

  return mapEvent(event);
};

export const updateEventForOrganizer = async (eventId, userId, payload) => {
  const membership = await getMembership(eventId, userId);
  if (!membership || membership.role !== "organizer") {
    const error = new Error("Само организаторът може да променя срещата.");
    error.status = 403;
    throw error;
  }

  const data = {
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.description !== undefined ? { description: payload.description } : {}),
    ...(payload.location !== undefined ? { location: payload.location } : {}),
    ...(payload.coverImage !== undefined ? { coverImage: payload.coverImage } : {}),
    ...(payload.dateTime !== undefined
      ? { dateTime: payload.dateTime ? new Date(payload.dateTime) : null }
      : {}),
  };

  const event = await prisma.event.update({
    where: { id: eventId },
    data,
    include: includeEvent,
  });

  return mapEvent(event);
};

export const deleteEventForOrganizer = async (eventId, userId) => {
  const membership = await getMembership(eventId, userId);
  if (!membership || membership.role !== "organizer") {
    const error = new Error("Само организаторът може да изтрие срещата.");
    error.status = 403;
    throw error;
  }

  await prisma.event.delete({ where: { id: eventId } });
};

export const updateEventStatusForOrganizer = async (eventId, userId, status) => {
  const membership = await getMembership(eventId, userId);
  if (!membership || membership.role !== "organizer") {
    const error = new Error("Само организаторът може да смени статуса.");
    error.status = 403;
    throw error;
  }

  const event = await prisma.event.update({
    where: { id: eventId },
    data: { status },
    include: includeEvent,
  });

  return mapEvent(event);
};

export const setEventCoverImage = async (eventId, userId, coverImage) => {
  const membership = await getMembership(eventId, userId);
  if (!membership || membership.role !== "organizer") {
    const error = new Error("Само организаторът може да качи корица.");
    error.status = 403;
    throw error;
  }

  const event = await prisma.event.update({
    where: { id: eventId },
    data: { coverImage },
    include: includeEvent,
  });

  return mapEvent(event);
};

export const listParticipants = async (eventId, userId) => {
  await getEventByIdForUser(eventId, userId);

  return prisma.eventParticipant.findMany({
    where: { eventId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: { joinedAt: "asc" },
  });
};

export const createInvite = async ({ eventId, organizerId, email, clientUrl }) => {
  const membership = await getMembership(eventId, organizerId);
  if (!membership || membership.role !== "organizer") {
    const error = new Error("Само организаторът може да кани участници.");
    error.status = 403;
    throw error;
  }

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    const error = new Error("Срещата не е намерена.");
    error.status = 404;
    throw error;
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    const existingParticipant = await getMembership(eventId, existingUser.id);
    if (existingParticipant) {
      const error = new Error("Този потребител вече участва в срещата.");
      error.status = 409;
      throw error;
    }
  }

  const token = randomUUID();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);

  const invite = await prisma.eventInvite.create({
    data: {
      eventId,
      email,
      token,
      status: "pending",
      expiresAt,
    },
  });

  const inviteUrl = `${clientUrl.replace(/\/$/, "")}/join/${token}`;
  await sendInviteEmail({ to: email, inviteUrl, eventTitle: event.title });

  return { invite, inviteUrl };
};

export const acceptInvite = async ({ token, userId, userEmail }) => {
  const invite = await prisma.eventInvite.findUnique({ where: { token } });
  if (!invite) {
    const error = new Error("Поканата не е намерена.");
    error.status = 404;
    throw error;
  }

  if (invite.status !== "pending") {
    const error = new Error("Поканата вече е използвана.");
    error.status = 400;
    throw error;
  }

  if (invite.expiresAt < new Date()) {
    const error = new Error("Поканата е изтекла.");
    error.status = 400;
    throw error;
  }

  if (invite.email.toLowerCase() !== userEmail.toLowerCase()) {
    const error = new Error("Поканата не е предназначена за вас.");
    error.status = 403;
    throw error;
  }

  const event = await prisma.event.findUnique({ where: { id: invite.eventId } });
  if (!event) {
    const error = new Error("Срещата не е намерена.");
    error.status = 404;
    throw error;
  }

  const existing = await getMembership(invite.eventId, userId);

  const [participant] = await prisma.$transaction(async (tx) => {
    const createdParticipant =
      existing ||
      (await tx.eventParticipant.create({
        data: {
          eventId: invite.eventId,
          userId,
          role: "participant",
        },
      }));

    await tx.eventInvite.update({
      where: { id: invite.id },
      data: { status: "accepted" },
    });

    return [createdParticipant];
  });

  if (event.createdBy !== userId) {
    const io = getSocket();
    if (io) {
      io.to(`user:${event.createdBy}`).emit("new_notification", {
        notification: {
          id: randomUUID(),
          type: "event_invite",
          title: "Нова покана приета",
          message: "Потребител се присъедини към срещата ти.",
          link: `/events/${event.id}`,
        },
      });
    }
  }

  return participant;
};

export const removeParticipant = async (eventId, organizerId, targetUserId) => {
  const membership = await getMembership(eventId, organizerId);
  if (!membership || membership.role !== "organizer") {
    const error = new Error("Само организаторът може да премахва участници.");
    error.status = 403;
    throw error;
  }

  const targetMembership = await getMembership(eventId, targetUserId);
  if (!targetMembership) {
    const error = new Error("Участникът не е намерен.");
    error.status = 404;
    throw error;
  }

  if (targetMembership.role === "organizer") {
    const error = new Error("Организаторът не може да бъде премахнат.");
    error.status = 400;
    throw error;
  }

  await prisma.eventParticipant.delete({ where: { id: targetMembership.id } });
};