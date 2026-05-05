import { useCallback, useState } from "react";
import taskService from "../services/taskService";

export default function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [isTasksLoading, setIsTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState("");

  const loadTasks = useCallback(async (eventId) => {
    setIsTasksLoading(true);
    setTasksError("");
    try {
      const response = await taskService.list(eventId);
      setTasks(response.tasks);
      return response.tasks;
    } catch (error) {
      const message = error.response?.data?.message || "Неуспешно зареждане на задачи.";
      setTasksError(message);
      return [];
    } finally {
      setIsTasksLoading(false);
    }
  }, []);

  const createTask = async (eventId, payload) => {
    const response = await taskService.create(eventId, payload);
    setTasks((prev) => [response.task, ...prev]);
    return response.task;
  };

  const updateTaskStatus = async (eventId, taskId, status) => {
    const response = await taskService.updateStatus(eventId, taskId, status);
    setTasks((prev) => prev.map((task) => (task.id === taskId ? response.task : task)));
    return response.task;
  };

  const deleteTask = async (eventId, taskId) => {
    await taskService.remove(eventId, taskId);
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  const mergeTaskFromSocket = (incomingTask) => {
    setTasks((prev) => prev.map((task) => (task.id === incomingTask.id ? incomingTask : task)));
  };

  return {
    tasks,
    isTasksLoading,
    tasksError,
    loadTasks,
    createTask,
    updateTaskStatus,
    deleteTask,
    mergeTaskFromSocket,
  };
}
