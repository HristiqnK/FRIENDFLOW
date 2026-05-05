import prisma from "../config/db.js";
import { getSocket } from "../config/socket.js";
import { notifyNewPoll } from "./notification.service.js";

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
    const error = new Error("Само организаторът може да управлява анкети.");
    error.status = 403;
    throw error;
  }
};

const includePoll = {
  options: { orderBy: { orderIndex: "asc" } },
  votes: true,
};

const mapPoll = (poll, userId) => {
  const totalVotes = poll.votes.length;
  const userVotes = poll.votes.filter((vote) => vote.userId === userId).map((vote) => vote.optionId);

  return {
    id: poll.id,
    eventId: poll.eventId,
    sectionId: poll.sectionId,
    question: poll.question,
    pollType: poll.pollType,
    status: poll.status,
    createdBy: poll.createdBy,
    createdAt: poll.createdAt,
    closesAt: poll.closesAt,
    totalVotes,
    hasVoted: userVotes.length > 0,
    userVotes,
    options: poll.options.map((option) => {
      const votes = poll.votes.filter((vote) => vote.optionId === option.id).length;
      return {
        id: option.id,
        text: option.text,
        orderIndex: option.orderIndex,
        isCustom: option.isCustom,
        votes,
        percent: totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0,
      };
    }),
  };
};

export const listPolls = async (eventId, userId) => {
  await ensureMembership(eventId, userId);
  const polls = await prisma.poll.findMany({
    where: { eventId },
    include: includePoll,
    orderBy: { createdAt: "desc" },
  });
  return polls.map((poll) => mapPoll(poll, userId));
};

export const getPollById = async (eventId, pollId, userId) => {
  await ensureMembership(eventId, userId);
  const poll = await prisma.poll.findFirst({ where: { id: pollId, eventId }, include: includePoll });
  if (!poll) {
    const error = new Error("Анкетата не е намерена.");
    error.status = 404;
    throw error;
  }
  return mapPoll(poll, userId);
};

export const createPoll = async (eventId, userId, payload) => {
  await ensureOrganizer(eventId, userId);

  const poll = await prisma.poll.create({
    data: {
      eventId,
      sectionId: payload.sectionId || null,
      question: payload.question,
      pollType: payload.pollType,
      status: "open",
      createdBy: userId,
      closesAt: payload.closesAt ? new Date(payload.closesAt) : null,
      options: {
        create: payload.options.map((text, index) => ({ text, orderIndex: index })),
      },
    },
    include: includePoll,
  });

  if (payload.allowOther) {
    const otherOption = await prisma.pollOption.create({
      data: {
        pollId: poll.id,
        text: "Друго (напиши свой отговор)",
        orderIndex: payload.options.length,
        isCustom: true,
      },
    });
    poll.options.push(otherOption);
  }

  notifyNewPoll(eventId, poll.id, payload.question, userId);

  return mapPoll(poll, userId);
};

export const votePoll = async (eventId, pollId, userId, optionIds, customAnswer) => {
  await ensureMembership(eventId, userId);

  const poll = await prisma.poll.findFirst({ where: { id: pollId, eventId }, include: includePoll });
  if (!poll) {
    const error = new Error("Анкетата не е намерена.");
    error.status = 404;
    throw error;
  }

  if (poll.status !== "open") {
    const error = new Error("Анкетата е затворена.");
    error.status = 400;
    throw error;
  }

  const alreadyVoted = poll.votes.some((vote) => vote.userId === userId);
  if (alreadyVoted) {
    const error = new Error("Вече сте гласували в тази анкета.");
    error.status = 409;
    throw error;
  }

  if (poll.pollType === "single_choice" && optionIds.length !== 1) {
    const error = new Error("Може да изберете само една опция.");
    error.status = 400;
    throw error;
  }

  const validOptionIds = new Set(poll.options.map((option) => option.id));
  const areValid = optionIds.every((id) => validOptionIds.has(id));
  if (!areValid) {
    const error = new Error("Някои от опциите не са валидни.");
    error.status = 400;
    throw error;
  }

  await prisma.pollVote.createMany({
    data: optionIds.map((optionId) => ({ pollId, optionId, userId, customAnswer: customAnswer || null })),
  });

  const updated = await prisma.poll.findUnique({ where: { id: pollId }, include: includePoll });
  const mapped = mapPoll(updated, userId);

  const io = getSocket();
  io.to(`event:${eventId}`).emit("poll_vote_updated", {
    pollId,
    results: mapped,
  });

  return mapped;
};

export const deleteVote = async (eventId, pollId, userId) => {
  await ensureMembership(eventId, userId);

  const poll = await prisma.poll.findFirst({ where: { id: pollId, eventId }, include: includePoll });
  if (!poll) {
    const error = new Error("Анкетата не е намерена.");
    error.status = 404;
    throw error;
  }

  if (poll.status !== "open") {
    const error = new Error("Анкетата е затворена.");
    error.status = 400;
    throw error;
  }

  const userVotes = poll.votes.filter((vote) => vote.userId === userId);
  if (userVotes.length === 0) {
    const error = new Error("Не сте гласували в тази анкета.");
    error.status = 400;
    throw error;
  }

  await prisma.pollVote.deleteMany({
    where: { pollId, userId },
  });

  const updated = await prisma.poll.findUnique({ where: { id: pollId }, include: includePoll });
  const mapped = mapPoll(updated, userId);

  const io = getSocket();
  io.to(`event:${eventId}`).emit("poll_vote_updated", {
    pollId,
    results: mapped,
  });

  return mapped;
};

export const updatePoll = async (eventId, pollId, userId, payload) => {
  await ensureOrganizer(eventId, userId);

  const poll = await prisma.poll.findFirst({ where: { id: pollId, eventId } });
  if (!poll) {
    const error = new Error("Анкетата не е намерена.");
    error.status = 404;
    throw error;
  }

  await prisma.poll.update({
    where: { id: pollId },
    data: {
      ...(payload.question !== undefined ? { question: payload.question } : {}),
      ...(payload.closesAt !== undefined ? { closesAt: payload.closesAt ? new Date(payload.closesAt) : null } : {}),
    },
  });

  return getPollById(eventId, pollId, userId);
};

export const deletePoll = async (eventId, pollId, userId) => {
  await ensureOrganizer(eventId, userId);

  const poll = await prisma.poll.findFirst({ where: { id: pollId, eventId } });
  if (!poll) {
    const error = new Error("Анкетата не е намерена.");
    error.status = 404;
    throw error;
  }

  await prisma.poll.delete({ where: { id: pollId } });
};

export const closePoll = async (eventId, pollId, userId) => {
  await ensureOrganizer(eventId, userId);

  const poll = await prisma.poll.findFirst({ where: { id: pollId, eventId } });
  if (!poll) {
    const error = new Error("Анкетата не е намерена.");
    error.status = 404;
    throw error;
  }

  await prisma.poll.update({ where: { id: pollId }, data: { status: "closed" } });
  return getPollById(eventId, pollId, userId);
};
