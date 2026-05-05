import { useCallback, useState } from "react";
import pollService from "../services/pollService";

export default function usePoll() {
  const [polls, setPolls] = useState([]);
  const [isPollsLoading, setIsPollsLoading] = useState(false);
  const [pollsError, setPollsError] = useState("");

  const loadPolls = useCallback(async (eventId) => {
    setIsPollsLoading(true);
    setPollsError("");
    try {
      const response = await pollService.list(eventId);
      setPolls(response.polls);
      return response.polls;
    } catch (error) {
      const message = error.response?.data?.message || "Неуспешно зареждане на анкети.";
      setPollsError(message);
      return [];
    } finally {
      setIsPollsLoading(false);
    }
  }, []);

  const createPoll = async (eventId, payload) => {
    const response = await pollService.create(eventId, payload);
    setPolls((prev) => [response.poll, ...prev]);
    return response.poll;
  };

  const votePoll = async (eventId, pollId, optionIds, customAnswer) => {
    const response = await pollService.vote(eventId, pollId, optionIds, customAnswer);
    setPolls((prev) => prev.map((poll) => (poll.id === pollId ? response.poll : poll)));
    return response.poll;
  };

  const closePoll = async (eventId, pollId) => {
    const response = await pollService.close(eventId, pollId);
    setPolls((prev) => prev.map((poll) => (poll.id === pollId ? response.poll : poll)));
    return response.poll;
  };

  const deletePoll = async (eventId, pollId) => {
    await pollService.remove(eventId, pollId);
    setPolls((prev) => prev.filter((poll) => poll.id !== pollId));
  };

  const withdrawVote = async (eventId, pollId) => {
    const response = await pollService.deleteVote(eventId, pollId);
    setPolls((prev) => prev.map((poll) => (poll.id === pollId ? response.poll : poll)));
    return response.poll;
  };

  const mergePollFromSocket = (incoming) => {
    setPolls((prev) => prev.map((poll) => (poll.id === incoming.id ? incoming : poll)));
  };

  return {
    polls,
    isPollsLoading,
    pollsError,
    loadPolls,
    createPoll,
    votePoll,
    withdrawVote,
    closePoll,
    deletePoll,
    mergePollFromSocket,
  };
}
