import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate.middleware.js";
import {
  login,
  logout,
  me,
  profileUpdate,
  register,
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email(),
    password: z.string().min(6).max(64),
  }),
  params: z.object({}),
  query: z.object({}),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    password: z.string().min(6).max(64),
  }),
  params: z.object({}),
  query: z.object({}),
});

const profileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      email: z.string().trim().email().optional(),
      avatarUrl: z.string().trim().url().max(500).optional(),
      password: z.string().min(6).max(64).optional(),
    })
    .refine((value) => Object.keys(value).length > 0, {
      message: "Трябва да избереш поне едно поле за промяна.",
    }),
  params: z.object({}),
  query: z.object({}),
});

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/logout", authMiddleware, logout);
router.get("/me", authMiddleware, me);
router.put("/profile", authMiddleware, validate(profileSchema), profileUpdate);

export default router;
