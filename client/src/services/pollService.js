import api from "./api";

const pollService = {
  list: async (eventId) => {
    const response = await api.get(`/events/${eventId}/polls`);
    return response.data;
  },
  create: async (eventId, payload) => {
    const response = await api.post(`/events/${eventId}/polls`, payload);
    return response.data;
  },
  vote: async (eventId, pollId, optionIds, customAnswer) => {
    const response = await api.post(`/events/${eventId}/polls/${pollId}/vote`, { optionIds, customAnswer });
    return response.data;
  },
  deleteVote: async (eventId, pollId) => {
    const response = await api.delete(`/events/${eventId}/polls/${pollId}/vote`);
    return response.data;
  },
  close: async (eventId, pollId) => {
    const response = await api.post(`/events/${eventId}/polls/${pollId}/close`);
    return response.data;
  },
  remove: async (eventId, pollId) => {
    const response = await api.delete(`/events/${eventId}/polls/${pollId}`);
    return response.data;
  },
};

export default pollService;
