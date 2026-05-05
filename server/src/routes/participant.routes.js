import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  getParticipants,
  inviteParticipant,
  joinByInviteToken,
  removeParticipantById,
} from "../controllers/participant.controller.js";

const router = Router({ mergeParams: true });

const idSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const inviteSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
  }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const removeSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().uuid(), uid: z.string().uuid() }),
  query: z.object({}),
});

const tokenSchema = z.object({
  body: z.object({}),
  params: z.object({ inviteToken: z.string().uuid() }),
  query: z.object({}),
});

router.use(authMiddleware);
router.get("/:id/participants", validate(idSchema), getParticipants);
router.post("/:id/invite", validate(inviteSchema), inviteParticipant);
router.post("/join/:inviteToken", validate(tokenSchema), joinByInviteToken);
router.delete("/:id/participants/:uid", validate(removeSchema), removeParticipantById);

export default router;
