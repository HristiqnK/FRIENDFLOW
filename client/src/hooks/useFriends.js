import { useState, useCallback } from "react";
import toast from "react-hot-toast";
import { listFriends, addFriend, removeFriend, searchUserByEmail } from "../services/friendService";

export default function useFriends() {
  const [friends, setFriends] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchResult, setSearchResult] = useState(null);

  const loadFriends = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await listFriends();
      setFriends(data);
    } catch (err) {
      setError(err.message || "Грешка при зареждане на приятели.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addFriendFn = useCallback(async (friendId) => {
    try {
      const friend = await addFriend(friendId);
      setFriends((prev) => [...prev, friend]);
      toast.success("Приятелят е добавен.");
      return friend;
    } catch (err) {
      toast.error(err.message || "Грешка при добавяне на приятел.");
      throw err;
    }
  }, []);

  const removeFriendFn = useCallback(async (userId) => {
    try {
      await removeFriend(userId);
      setFriends((prev) => prev.filter((f) => f.id !== userId));
      toast.success("Приятелят е премахнат.");
    } catch (err) {
      toast.error(err.message || "Грешка при премахване на приятел.");
      throw err;
    }
  }, []);

  const searchUser = useCallback(async (email) => {
    setIsLoading(true);
    setError(null);
    setSearchResult(null);
    try {
      const user = await searchUserByEmail(email);
      setSearchResult(user);
    } catch (err) {
      setSearchResult(null);
      if (err.response?.status !== 404) {
        setError(err.message || "Грешка при търсене.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    friends,
    isLoading,
    error,
    searchResult,
    loadFriends,
    addFriend: addFriendFn,
    removeFriend: removeFriendFn,
    searchUser,
  };
}
