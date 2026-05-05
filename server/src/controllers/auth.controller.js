import {
  getCurrentUser,
  loginUser,
  registerUser,
  updateProfile,
} from "../services/auth.service.js";

export const register = async (req, res, next) => {
  try {
    const result = await registerUser(req.validated.body);
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.validated.body);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
};

export const logout = async (_req, res) => {
  return res.json({ message: "Успешно излизане." });
};

export const me = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.sub);
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
};

export const profileUpdate = async (req, res, next) => {
  try {
    const user = await updateProfile(req.user.sub, req.validated.body);
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
};
