import { listFriends, addFriend, removeFriend } from "../services/friend.service.js";
import { searchUserByEmail } from "../services/user.service.js";

export const getFriends = async (req, res, next) => {
  try {
    const friends = await listFriends(req.user.sub);
    return res.json({ friends });
  } catch (error) {
    return next(error);
  }
};

export const addFriendHandler = async (req, res, next) => {
  try {
    const friend = await addFriend(req.user.sub, req.validated.body.friendId);
    return res.status(201).json({ friend });
  } catch (error) {
    return next(error);
  }
};

export const removeFriendHandler = async (req, res, next) => {
  try {
    await removeFriend(req.user.sub, req.params.userId);
    return res.json({ message: "Приятелят е премахнат." });
  } catch (error) {
    return next(error);
  }
};

export const searchUserHandler = async (req, res, next) => {
  try {
    const user = await searchUserByEmail(req.query.email);
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
};