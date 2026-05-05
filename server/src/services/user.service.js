import prisma from "../config/db.js";

export const searchUserByEmail = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
    },
  });

  if (!user) {
    const error = new Error("Потребителят не е намерен.");
    error.status = 404;
    throw error;
  }

  return user;
};