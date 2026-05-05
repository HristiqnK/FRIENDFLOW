import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  closePollHandler,
  createPollHandler,
  deletePollHandler,
  deleteVoteHandler,
  getPollDetails,
  getPolls,
  updatePollHandler,
  votePollHandler,
} from "../controllers/poll.controller.js";

const router = Router({ mergeParams: true });

const idSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const pollIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().uuid(), pid: z.string().uuid() }),
  query: z.object({}),
});

const createSchema = z.object({
  body: z.object({
    question: z.string().trim().min(5).max(500),
    pollType: z.enum(["single_choice", "multiple_choice"]),
    sectionId: z.string().uuid().optional(),
    closesAt: z.string().datetime().optional(),
    options: z.array(z.string().trim().min(1).max(300)).min(2).max(10),
    allowOther: z.boolean().optional(),
  }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const voteSchema = z.object({
  body: z.object({
    optionIds: z.array(z.string().uuid()).min(1),
    customAnswer: z.string().trim().max(300).optional(),
  }),
  params: z.object({ id: z.string().uuid(), pid: z.string().uuid() }),
  query: z.object({}),
});

const updateSchema = z.object({
  body: z
    .object({
      question: z.string().trim().min(5).max(500).optional(),
      closesAt: z.string().datetime().nullable().optional(),
    })
    .refine((value) => Object.keys(value).length > 0, { message: "Няма данни за промяна." }),
  params: z.object({ id: z.string().uuid(), pid: z.string().uuid() }),
  query: z.object({}),
});

router.use(authMiddleware);
router.get("/:id/polls", validate(idSchema), getPolls);
router.post("/:id/polls", validate(createSchema), createPollHandler);
router.get("/:id/polls/:pid", validate(pollIdSchema), getPollDetails);
router.post("/:id/polls/:pid/vote", validate(voteSchema), votePollHandler);
router.delete("/:id/polls/:pid/vote", validate(pollIdSchema), deleteVoteHandler);
router.put("/:id/polls/:pid", validate(updateSchema), updatePollHandler);
router.delete("/:id/polls/:pid", validate(pollIdSchema), deletePollHandler);
router.post("/:id/polls/:pid/close", validate(pollIdSchema), closePollHandler);

export default router;
