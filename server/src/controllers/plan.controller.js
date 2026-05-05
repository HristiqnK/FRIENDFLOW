import {
  createSection,
  deleteSection,
  listSections,
  reorderSections,
  updateSection,
} from "../services/plan.service.js";

export const getSections = async (req, res, next) => {
  try {
    const sections = await listSections(req.params.id, req.user.sub);
    return res.json({ sections });
  } catch (error) {
    return next(error);
  }
};

export const createSectionHandler = async (req, res, next) => {
  try {
    const section = await createSection(req.params.id, req.user.sub, req.validated.body);
    return res.status(201).json({ section });
  } catch (error) {
    return next(error);
  }
};

export const updateSectionHandler = async (req, res, next) => {
  try {
    const section = await updateSection(req.params.id, req.params.sid, req.user.sub, req.validated.body);
    return res.json({ section });
  } catch (error) {
    return next(error);
  }
};

export const deleteSectionHandler = async (req, res, next) => {
  try {
    await deleteSection(req.params.id, req.params.sid, req.user.sub);
    return res.json({ message: "Секцията е изтрита." });
  } catch (error) {
    return next(error);
  }
};

export const reorderSectionsHandler = async (req, res, next) => {
  try {
    const sections = await reorderSections(req.params.id, req.user.sub, req.validated.body.sectionIds);
    return res.json({ sections });
  } catch (error) {
    return next(error);
  }
};
