import api from "./api";

const planService = {
  list: async (eventId) => {
    const response = await api.get(`/events/${eventId}/sections`);
    return response.data;
  },
  create: async (eventId, payload) => {
    const response = await api.post(`/events/${eventId}/sections`, payload);
    return response.data;
  },
  update: async (eventId, sectionId, payload) => {
    const response = await api.put(`/events/${eventId}/sections/${sectionId}`, payload);
    return response.data;
  },
  remove: async (eventId, sectionId) => {
    const response = await api.delete(`/events/${eventId}/sections/${sectionId}`);
    return response.data;
  },
  reorder: async (eventId, sectionIds) => {
    const response = await api.put(`/events/${eventId}/sections/reorder`, { sectionIds });
    return response.data;
  },
};

export default planService;
