import api from "./api";

const eventService = {
  list: async () => {
    const response = await api.get("/events");
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/events/${id}`);
    return response.data;
  },
  create: async (payload) => {
    const response = await api.post("/events", payload);
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await api.put(`/events/${id}/status`, { status });
    return response.data;
  },
  uploadCover: async (eventId, file) => {
    const formData = new FormData();
    formData.append("image", file);
    const response = await api.post(`/events/${eventId}/images?cover=true`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  listOrganized: async () => {
    const response = await api.get("/events/organized");
    return response.data;
  },
  listParticipating: async () => {
    const response = await api.get("/events/participating");
    return response.data;
  },
  updateCover: async (id, coverImage) => {
    const response = await api.put(`/events/${id}`, { coverImage });
    return response.data;
  },
};

export default eventService;
