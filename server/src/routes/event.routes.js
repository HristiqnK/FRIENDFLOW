import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate.middleware.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createEvent,
  deleteEvent,
  getEvent,
  listEvents,
  listOrganized,
  listParticipating,
  updateEvent,
  updateEventStatus,
} from "../controllers/event.controller.js";

const router = Router();

const createSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(200),
    description: z.string().trim().max(4000).optional(),
    dateTime: z.string().datetime().optional(),
    location: z.string().trim().max(300).optional(),
    coverImage: z.string().url().max(500).optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

const updateSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(2).max(200).optional(),
      description: z.string().trim().max(4000).optional(),
      dateTime: z.string().datetime().nullable().optional(),
      location: z.string().trim().max(300).optional(),
      coverImage: z.string().url().max(500).nullable().optional(),
    })
    .refine((value) => Object.keys(value).length > 0, {
      message: "Трябва да избереш поне едно поле за промяна.",
    }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const idSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const statusSchema = z.object({
  body: z.object({
    status: z.enum(["draft", "active", "completed", "cancelled"]),
  }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

router.use(authMiddleware);
router.get("/", listEvents);
router.get("/organized", listOrganized);
router.get("/participating", listParticipating);
router.post("/", validate(createSchema), createEvent);
router.get("/:id", validate(idSchema), getEvent);
router.put("/:id", validate(updateSchema), updateEvent);
router.delete("/:id", validate(idSchema), deleteEvent);
router.put("/:id/status", validate(statusSchema), updateEventStatus);

export default router;
