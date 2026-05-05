import {
  createEventForUser,
  deleteEventForOrganizer,
  getEventByIdForUser,
  listEventsForUser,
  listOrganizedEvents,
  listParticipatingEvents,
  updateEventForOrganizer,
  updateEventStatusForOrganizer,
} from "../services/event.service.js";

export const listEvents = async (req, res, next) => {
  try {
    const events = await listEventsForUser(req.user.sub);
    return res.json({ events });
  } catch (error) {
    return next(error);
  }
};

export const createEvent = async (req, res, next) => {
  try {
    const event = await createEventForUser(req.user.sub, req.validated.body);
    return res.status(201).json({ event });
  } catch (error) {
    return next(error);
  }
};

export const getEvent = async (req, res, next) => {
  try {
    const event = await getEventByIdForUser(req.params.id, req.user.sub);
    return res.json({ event });
  } catch (error) {
    return next(error);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const event = await updateEventForOrganizer(req.params.id, req.user.sub, req.validated.body);
    return res.json({ event });
  } catch (error) {
    return next(error);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    await deleteEventForOrganizer(req.params.id, req.user.sub);
    return res.json({ message: "Срещата е изтрита успешно." });
  } catch (error) {
    return next(error);
  }
};

export const updateEventStatus = async (req, res, next) => {
  try {
    const event = await updateEventStatusForOrganizer(req.params.id, req.user.sub, req.validated.body.status);
    return res.json({ event });
  } catch (error) {
    return next(error);
  }
};

export const listOrganized = async (req, res, next) => {
  try {
    const events = await listOrganizedEvents(req.user.sub);
    return res.json({ events });
  } catch (error) {
    return next(error);
  }
};

export const listParticipating = async (req, res, next) => {
  try {
    const events = await listParticipatingEvents(req.user.sub);
    return res.json({ events });
  } catch (error) {
    return next(error);
  }
};
