import { createInvite, acceptInvite, removeParticipant, listParticipants } from "../services/event.service.js";

export const getParticipants = async (req, res, next) => {
  try {
    const participants = await listParticipants(req.params.id, req.user.sub);
    return res.json({ participants });
  } catch (error) {
    return next(error);
  }
};

export const inviteParticipant = async (req, res, next) => {
  try {
    const result = await createInvite({
      eventId: req.params.id,
      organizerId: req.user.sub,
      email: req.validated.body.email,
      clientUrl: process.env.CLIENT_URL,
    });
    return res.json({ invite: result.invite, inviteUrl: result.inviteUrl });
  } catch (error) {
    return next(error);
  }
};

export const joinByInviteToken = async (req, res, next) => {
  try {
    await acceptInvite({
      token: req.params.inviteToken,
      userId: req.user.sub,
      userEmail: req.user.email,
    });
    return res.json({ message: "Успешно се присъединихте към срещата." });
  } catch (error) {
    return next(error);
  }
};

export const removeParticipantById = async (req, res, next) => {
  try {
    await removeParticipant(req.params.id, req.user.sub, req.params.uid);
    return res.json({ message: "Участникът е премахнат." });
  } catch (error) {
    return next(error);
  }
};
