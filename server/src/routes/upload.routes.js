import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { upload } from "../middleware/upload.middleware.js";
import {
  deleteImage,
  getEventImages,
  uploadEventImage,
  uploadSectionImage,
} from "../controllers/upload.controller.js";

const router = Router({ mergeParams: true });

const eventIdSchema = z.object({
  body: z.object({}).passthrough(),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

const sectionImageSchema = z.object({
  body: z.object({}).passthrough(),
  params: z.object({ id: z.string().uuid(), sid: z.string().uuid() }),
  query: z.object({}),
});

const imageIdSchema = z.object({
  body: z.object({}),
  params: z.object({ imageId: z.string().uuid() }),
  query: z.object({}),
});

router.use(authMiddleware);
router.post("/:id/images", validate(eventIdSchema), upload.single("image"), uploadEventImage);
router.post(
  "/:id/sections/:sid/images",
  validate(sectionImageSchema),
  upload.single("image"),
  uploadSectionImage
);
router.get("/:id/images", validate(eventIdSchema), getEventImages);
router.delete("/images/:imageId", validate(imageIdSchema), deleteImage);

export default router;
