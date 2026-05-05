import api from "./api";

const participantService = {
  list: async (eventId) => {
    const response = await api.get(`/events/${eventId}/participants`);
    return response.data;
  },
  invite: async (eventId, email) => {
    const response = await api.post(`/events/${eventId}/invite`, { email });
    return response.data;
  },
  joinByToken: async (inviteToken) => {
    const response = await api.post(`/events/join/${inviteToken}`);
    return response.data;
  },
  remove: async (eventId, userId) => {
    const response = await api.delete(`/events/${eventId}/participants/${userId}`);
    return response.data;
  },
};

export default participantService;
