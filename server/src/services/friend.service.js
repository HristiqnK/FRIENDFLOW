import prisma from "../config/db.js";
import { notifyUser } from "./notification.service.js";

export const listFriends = async (userId) => {
  const friendships = await prisma.friendship.findMany({
    where: { userId },
    include: {
      friend: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return friendships.map((f) => f.friend);
};

export const addFriend = async (userId, friendId) => {
  if (userId === friendId) {
    const error = new Error("Не можете да добавите себе си.");
    error.status = 400;
    throw error;
  }

  const friend = await prisma.user.findUnique({
    where: { id: friendId },
    select: { id: true, name: true, email: true, avatarUrl: true },
  });

  if (!friend) {
    const error = new Error("Потребителят не е намерен.");
    error.status = 404;
    throw error;
  }

  const existing = await prisma.friendship.findUnique({
    where: { userId_friendId: { userId, friendId } },
  });

  if (existing) {
    const error = new Error("Този потребител вече е в списъка с приятели.");
    error.status = 409;
    throw error;
  }

  await prisma.friendship.create({
    data: { userId, friendId },
  });

  await notifyUser(
    friendId,
    "friend_request",
    "Нова приятелска покана",
    "Имаш нова покана за приятелство.",
    "/friends"
  );

  return friend;
};

export const removeFriend = async (userId, friendId) => {
  const friendship = await prisma.friendship.findUnique({
    where: { userId_friendId: { userId, friendId } },
  });

  if (!friendship) {
    const error = new Error("Този потребител не е в списъка с приятели.");
    error.status = 404;
    throw error;
  }

  await prisma.friendship.delete({
    where: { id: friendship.id },
  });

  const reverse = await prisma.friendship.findUnique({
    where: { userId_friendId: { userId: friendId, friendId: userId } },
  });

  if (reverse) {
    await prisma.friendship.delete({ where: { id: reverse.id } });
  }
};