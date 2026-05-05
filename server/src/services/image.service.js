import prisma from "../config/db.js";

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
    const error = new Error("Само организаторът може да управлява изображения.");
    error.status = 403;
    throw error;
  }
  return membership;
};

export const createEventImage = async ({ eventId, sectionId, imageUrl, caption, uploadedBy }) => {
  if (sectionId) {
    const section = await prisma.planSection.findFirst({ where: { id: sectionId, eventId } });
    if (!section) {
      const error = new Error("Секцията не е намерена.");
      error.status = 404;
      throw error;
    }
  }

  return prisma.sectionImage.create({
    data: {
      eventId,
      sectionId: sectionId || null,
      imageUrl,
      caption: caption || null,
      uploadedBy,
    },
  });
};

export const listImages = async (eventId, userId) => {
  await ensureEventAccess(eventId, userId);

  return prisma.sectionImage.findMany({
    where: { eventId },
    orderBy: { uploadedAt: "desc" },
  });
};

export const deleteImageById = async (imageId, userId) => {
  const image = await prisma.sectionImage.findUnique({ where: { id: imageId } });
  if (!image) {
    const error = new Error("Изображението не е намерено.");
    error.status = 404;
    throw error;
  }

  await ensureOrganizer(image.eventId, userId);
  await prisma.sectionImage.delete({ where: { id: imageId } });

  return image;
};

export { ensureEventAccess, ensureOrganizer };
