import api from "./api";

const userService = {
  updateProfile: async (payload) => {
    const response = await api.put("/auth/profile", payload);
    return response.data;
  },
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append("avatar", file);
    const response = await api.post("/users/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
};

export default userService;
