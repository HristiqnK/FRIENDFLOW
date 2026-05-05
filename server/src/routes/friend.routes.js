import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  addFriendHandler,
  getFriends,
  removeFriendHandler,
} from "../controllers/friend.controller.js";

const router = Router({ mergeParams: true });

const addSchema = z.object({
  body: z.object({
    friendId: z.string().uuid(),
  }),
  params: z.object({}),
  query: z.object({}),
});

const removeSchema = z.object({
  body: z.object({}),
  params: z.object({ userId: z.string().uuid() }),
  query: z.object({}),
});

router.use(authMiddleware);
router.get("/", getFriends);
router.post("/", validate(addSchema), addFriendHandler);
router.delete("/:userId", validate(removeSchema), removeFriendHandler);

export default router;