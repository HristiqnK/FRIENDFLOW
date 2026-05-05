import prisma from "../config/db.js";
import { getSocket } from "../config/socket.js";
import { notifyNewSection } from "./notification.service.js";

const ensureEventAccess = async (eventId, userId) => {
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
  const membership = await ensureEventAccess(eventId, userId);
  if (membership.role !== "organizer") {
    const error = new Error("Само организаторът може да променя секции.");
    error.status = 403;
    throw error;
  }
  return membership;
};

export const listSections = async (eventId, userId) => {
  await ensureEventAccess(eventId, userId);

  return prisma.planSection.findMany({
    where: { eventId },
    orderBy: { orderIndex: "asc" },
  });
};

export const createSection = async (eventId, userId, payload) => {
  await ensureOrganizer(eventId, userId);

  const maxOrder = await prisma.planSection.aggregate({
    where: { eventId },
    _max: { orderIndex: true },
  });

  const section = await prisma.planSection.create({
    data: {
      eventId,
      title: payload.title,
      content: payload.content || "",
      orderIndex: (maxOrder._max.orderIndex ?? -1) + 1,
      createdBy: userId,
    },
  });

  const io = getSocket();
  if (io) {
    io.to(`event:${eventId}`).emit("new_section_added", { section });
  }

  notifyNewSection(eventId, section.id, payload.title, userId);

  return section;
};

export const updateSection = async (eventId, sectionId, userId, payload) => {
  await ensureOrganizer(eventId, userId);

  const section = await prisma.planSection.findFirst({ where: { id: sectionId, eventId } });
  if (!section) {
    const error = new Error("Секцията не е намерена.");
    error.status = 404;
    throw error;
  }

  return prisma.planSection.update({
    where: { id: sectionId },
    data: {
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.content !== undefined ? { content: payload.content } : {}),
    },
  });
};

export const deleteSection = async (eventId, sectionId, userId) => {
  await ensureOrganizer(eventId, userId);

  const section = await prisma.planSection.findFirst({ where: { id: sectionId, eventId } });
  if (!section) {
    const error = new Error("Секцията не е намерена.");
    error.status = 404;
    throw error;
  }

  await prisma.planSection.delete({ where: { id: sectionId } });

  const remaining = await prisma.planSection.findMany({
    where: { eventId },
    orderBy: { orderIndex: "asc" },
  });

  await prisma.$transaction(
    remaining.map((item, index) =>
      prisma.planSection.update({ where: { id: item.id }, data: { orderIndex: index } })
    )
  );
};

export const reorderSections = async (eventId, userId, orderedSectionIds) => {
  await ensureOrganizer(eventId, userId);

  const sections = await prisma.planSection.findMany({ where: { eventId } });
  if (sections.length !== orderedSectionIds.length) {
    const error = new Error("Несъответстващ брой секции.");
    error.status = 400;
    throw error;
  }

  const currentIds = new Set(sections.map((section) => section.id));
  const isValid = orderedSectionIds.every((id) => currentIds.has(id));
  if (!isValid) {
    const error = new Error("Несъответстващ брой секции.");
    error.status = 400;
    throw error;
  }

  await prisma.$transaction(
    orderedSectionIds.map((id, index) =>
      prisma.planSection.update({ where: { id }, data: { orderIndex: index } })
    )
  );

  return listSections(eventId, userId);
};
