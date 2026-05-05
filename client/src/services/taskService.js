import api from "./api";

const taskService = {
  list: async (eventId) => {
    const response = await api.get(`/events/${eventId}/tasks`);
    return response.data;
  },
  create: async (eventId, payload) => {
    const response = await api.post(`/events/${eventId}/tasks`, payload);
    return response.data;
  },
  update: async (eventId, taskId, payload) => {
    const response = await api.put(`/events/${eventId}/tasks/${taskId}`, payload);
    return response.data;
  },
  updateStatus: async (eventId, taskId, status) => {
    const response = await api.put(`/events/${eventId}/tasks/${taskId}/status`, { status });
    return response.data;
  },
  remove: async (eventId, taskId) => {
    const response = await api.delete(`/events/${eventId}/tasks/${taskId}`);
    return response.data;
  },
};

export default taskService;
