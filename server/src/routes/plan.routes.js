import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createSectionHandler,
  deleteSectionHandler,
  getSections,
  reorderSectionsHandler,
  updateSectionHandler,
} from "../controllers/plan.controller.js";

const router = Router({ mergeParams: true });

const eventIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const createSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(200),
    content: z.string().trim().max(10000).optional(),
  }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const updateSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(2).max(200).optional(),
      content: z.string().trim().max(10000).optional(),
    })
    .refine((value) => Object.keys(value).length > 0, {
      message: "Трябва да избереш поне едно поле за промяна.",
    }),
  params: z.object({ id: z.string().uuid(), sid: z.string().uuid() }),
  query: z.object({}),
});

const sectionIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().uuid(), sid: z.string().uuid() }),
  query: z.object({}),
});

const reorderSchema = z.object({
  body: z.object({
    sectionIds: z.array(z.string().uuid()).min(1),
  }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

router.use(authMiddleware);
router.get("/:id/sections", validate(eventIdSchema), getSections);
router.post("/:id/sections", validate(createSchema), createSectionHandler);
router.put("/:id/sections/:sid", validate(updateSchema), updateSectionHandler);
router.delete("/:id/sections/:sid", validate(sectionIdSchema), deleteSectionHandler);
router.put("/:id/sections/reorder", validate(reorderSchema), reorderSectionsHandler);

export default router;
