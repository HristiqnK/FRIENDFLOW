import api from "./api";

const uploadService = {
  listEventImages: async (eventId) => {
    const response = await api.get(`/events/${eventId}/images`);
    return response.data;
  },
  uploadEventImage: async (eventId, file, caption = "") => {
    const formData = new FormData();
    formData.append("image", file);
    if (caption) formData.append("caption", caption);
    const response = await api.post(`/events/${eventId}/images`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  uploadSectionImage: async (eventId, sectionId, file, caption = "") => {
    const formData = new FormData();
    formData.append("image", file);
    if (caption) formData.append("caption", caption);
    const response = await api.post(`/events/${eventId}/sections/${sectionId}/images`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  deleteImage: async (imageId) => {
    const response = await api.delete(`/events/images/${imageId}`);
    return response.data;
  },
};

export default uploadService;
