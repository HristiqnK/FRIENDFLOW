import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  deleteNotif,
  getNotifications,
  getUnread,
  markAllAsRead,
  markAsRead,
} from "../controllers/notification.controller.js";

const router = Router({ mergeParams: true });

const notifIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

router.use(authMiddleware);
router.get("/", getNotifications);
router.get("/unread", getUnread);
router.put("/:id/read", validate(notifIdSchema), markAsRead);
router.put("/read-all", markAllAsRead);
router.delete("/:id", validate(notifIdSchema), deleteNotif);

export default router;
