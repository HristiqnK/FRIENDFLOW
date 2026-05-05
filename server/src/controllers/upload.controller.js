import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { createEventImage, deleteImageById, listImages, ensureOrganizer } from "../services/image.service.js";
import { setEventCoverImage } from "../services/event.service.js";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const getBaseUrl = (req) => {
  const proto = req.headers["x-forwarded-proto"] || req.protocol;
  return `${proto}://${req.get("host")}`;
};

const saveFile = (req, file) => {
  const ext = path.extname(file.originalname) || ".jpg";
  const filename = `${randomUUID()}${ext}`;
  const filePath = path.join(UPLOAD_DIR, filename);
  fs.writeFileSync(filePath, file.buffer);
  const url = `${getBaseUrl(req)}/uploads/${filename}`;
  return { filename, url };
};

export const uploadEventImage = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const userId = req.user.sub;
    const isCover = req.query.cover === "true";

    if (!req.file) {
      return res.status(400).json({ message: "Няма качен файл." });
    }

    const { filename, url } = saveFile(req, req.file);

    if (isCover) {
      const event = await setEventCoverImage(eventId, userId, url);
      return res.status(201).json({ imageUrl: url, event });
    }

    const image = await createEventImage({
      eventId,
      sectionId: null,
      imageUrl: url,
      caption: req.body.caption || null,
      uploadedBy: userId,
    });

    return res.status(201).json({ image });
  } catch (error) {
    return next(error);
  }
};

export const uploadSectionImage = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const sectionId = req.params.sid;
    const userId = req.user.sub;

    if (!req.file) {
      return res.status(400).json({ message: "Няма качен файл." });
    }

    const { filename, url } = saveFile(req, req.file);

    const image = await createEventImage({
      eventId,
      sectionId,
      imageUrl: url,
      caption: req.body.caption || null,
      uploadedBy: userId,
    });

    return res.status(201).json({ image });
  } catch (error) {
    return next(error);
  }
};

export const getEventImages = async (req, res, next) => {
  try {
    const images = await listImages(req.params.id, req.user.sub);
    return res.json({ images });
  } catch (error) {
    return next(error);
  }
};

export const deleteImage = async (req, res, next) => {
  try {
    const image = await deleteImageById(req.params.imageId, req.user.sub);

    if (image.imageUrl && image.imageUrl.startsWith("/uploads/")) {
      const filename = image.imageUrl.split("/").pop();
      const filePath = path.join(UPLOAD_DIR, filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    return res.json({ message: "Изображението е изтрито." });
  } catch (error) {
    return next(error);
  }
};
