import {
  closePoll,
  createPoll,
  deletePoll,
  deleteVote,
  getPollById,
  listPolls,
  votePoll,
} from "../services/poll.service.js";

export const getPolls = async (req, res, next) => {
  try {
    const polls = await listPolls(req.params.id, req.user.sub);
    return res.json({ polls });
  } catch (error) {
    return next(error);
  }
};

export const createPollHandler = async (req, res, next) => {
  try {
    const poll = await createPoll(req.params.id, req.user.sub, req.validated.body);
    return res.status(201).json({ poll });
  } catch (error) {
    return next(error);
  }
};

export const votePollHandler = async (req, res, next) => {
  try {
    const poll = await votePoll(
      req.params.id,
      req.params.pid,
      req.user.sub,
      req.validated.body.optionIds,
      req.validated.body.customAnswer
    );
    return res.json({ poll });
  } catch (error) {
    return next(error);
  }
};

export const closePollHandler = async (req, res, next) => {
  try {
    const poll = await closePoll(req.params.id, req.params.pid, req.user.sub);
    return res.json({ poll });
  } catch (error) {
    return next(error);
  }
};

export const deletePollHandler = async (req, res, next) => {
  try {
    await deletePoll(req.params.id, req.params.pid, req.user.sub);
    return res.json({ message: "Анкетата е изтрита." });
  } catch (error) {
    return next(error);
  }
};

export const getPollDetails = async (req, res, next) => {
  try {
    const poll = await getPollById(req.params.id, req.params.pid, req.user.sub);
    return res.json({ poll });
  } catch (error) {
    return next(error);
  }
};

export const deleteVoteHandler = async (req, res, next) => {
  try {
    const poll = await deleteVote(req.params.id, req.params.pid, req.user.sub);
    return res.json({ poll });
  } catch (error) {
    return next(error);
  }
};

export const updatePollHandler = async (req, res, next) => {
  try {
    const poll = await getPollById(req.params.id, req.params.pid, req.user.sub);
    return res.json({ poll });
  } catch (error) {
    return next(error);
  }
};
