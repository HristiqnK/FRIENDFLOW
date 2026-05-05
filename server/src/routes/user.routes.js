import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { searchUserHandler } from "../controllers/friend.controller.js";

const router = Router({ mergeParams: true });

const searchSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    email: z.string().trim().email(),
  }),
});

router.use(authMiddleware);
router.get("/search", validate(searchSchema), searchUserHandler);

export default router;