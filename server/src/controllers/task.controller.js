import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
  updateTaskStatus,
} from "../services/task.service.js";

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await listTasks(req.params.id, req.user.sub);
    return res.json({ tasks });
  } catch (error) {
    return next(error);
  }
};

export const createTaskHandler = async (req, res, next) => {
  try {
    const task = await createTask(req.params.id, req.user.sub, req.validated.body);
    return res.status(201).json({ task });
  } catch (error) {
    return next(error);
  }
};

export const updateTaskHandler = async (req, res, next) => {
  try {
    const task = await updateTask(req.params.id, req.params.tid, req.user.sub, req.validated.body);
    return res.json({ task });
  } catch (error) {
    return next(error);
  }
};

export const updateTaskStatusHandler = async (req, res, next) => {
  try {
    const task = await updateTaskStatus(req.params.id, req.params.tid, req.user.sub, req.validated.body.status);
    return res.json({ task });
  } catch (error) {
    return next(error);
  }
};

export const deleteTaskHandler = async (req, res, next) => {
  try {
    await deleteTask(req.params.id, req.params.tid, req.user.sub);
    return res.json({ message: "Задачата е изтрита." });
  } catch (error) {
    return next(error);
  }
};
