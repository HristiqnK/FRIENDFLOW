import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/db.js";

const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "7d";

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl,
  createdAt: user.createdAt,
});

const signToken = (user) =>
  jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: jwtExpiresIn }
  );

export const registerUser = async ({ name, email, password }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const error = new Error("Този имейл вече е зает.");
    error.status = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
  });

  const token = signToken(user);
  return { user: sanitizeUser(user), token };
};

export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash) {
    const error = new Error("Грешен имейл или парола.");
    error.status = 401;
    throw error;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const error = new Error("Грешен имейл или парола.");
    error.status = 401;
    throw error;
  }

  const token = signToken(user);
  return { user: sanitizeUser(user), token };
};

export const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    const error = new Error("Потребителят не е намерен.");
    error.status = 404;
    throw error;
  }
  return sanitizeUser(user);
};

export const updateProfile = async (userId, payload) => {
  if (!Object.keys(payload).length) {
    const error = new Error("Няма данни за промяна.");
    error.status = 400;
    throw error;
  }

  if (payload.email) {
    const existing = await prisma.user.findUnique({ where: { email: payload.email } });
    if (existing && existing.id !== userId) {
      const error = new Error("Този имейл вече се използва от друг потребител.");
      error.status = 409;
      throw error;
    }
  }

  const data = { ...payload };
  if (payload.password) {
    data.passwordHash = await bcrypt.hash(payload.password, 12);
    delete data.password;
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data,
  });

  return sanitizeUser(user);
};
