import api from "./api";

export const listFriends = () => api.get("/friends").then((r) => r.data.friends);

export const addFriend = (friendId) =>
  api.post("/friends", { friendId }).then((r) => r.data.friend);

export const removeFriend = (userId) =>
  api.delete(`/friends/${userId}`).then((r) => r.data.message);

export const searchUserByEmail = (email) =>
  api.get(`/users/search`, { params: { email } }).then((r) => r.data.user);
