import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createTaskHandler,
  deleteTaskHandler,
  getTasks,
  updateTaskHandler,
  updateTaskStatusHandler,
} from "../controllers/task.controller.js";

const router = Router({ mergeParams: true });

const eventSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const taskSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().uuid(), tid: z.string().uuid() }),
  query: z.object({}),
});

const createSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(300),
    description: z.string().trim().max(5000).optional(),
    sectionId: z.string().uuid().optional(),
    assignedTo: z.string().uuid().optional(),
    status: z.enum(["pending", "in_progress", "done"]).optional(),
    dueDate: z.string().datetime().optional(),
  }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const updateSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(2).max(300).optional(),
      description: z.string().trim().max(5000).optional(),
      sectionId: z.string().uuid().nullable().optional(),
      assignedTo: z.string().uuid().nullable().optional(),
      status: z.enum(["pending", "in_progress", "done"]).optional(),
      dueDate: z.string().datetime().nullable().optional(),
    })
    .refine((value) => Object.keys(value).length > 0, { message: "Няма данни за промяна." }),
  params: z.object({ id: z.string().uuid(), tid: z.string().uuid() }),
  query: z.object({}),
});

const statusSchema = z.object({
  body: z.object({
    status: z.enum(["pending", "in_progress", "done"]),
  }),
  params: z.object({ id: z.string().uuid(), tid: z.string().uuid() }),
  query: z.object({}),
});

router.use(authMiddleware);
router.get("/:id/tasks", validate(eventSchema), getTasks);
router.post("/:id/tasks", validate(createSchema), createTaskHandler);
router.put("/:id/tasks/:tid", validate(updateSchema), updateTaskHandler);
router.put("/:id/tasks/:tid/status", validate(statusSchema), updateTaskStatusHandler);
router.delete("/:id/tasks/:tid", validate(taskSchema), deleteTaskHandler);

export default router;
