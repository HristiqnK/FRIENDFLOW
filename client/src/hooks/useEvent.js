import { useCallback } from "react";
import eventService from "../services/eventService";
import useEventStore from "../store/eventStore";

export default function useEvent() {
  const {
    events,
    selectedEvent,
    isEventsLoading,
    eventsError,
    setEvents,
    addEvent,
    setSelectedEvent,
    setEventsLoading,
    setEventsError,
  } = useEventStore();

  const loadEvents = useCallback(async () => {
    setEventsLoading(true);
    setEventsError(null);
    try {
      const data = await eventService.list();
      setEvents(data.events);
      return { success: true, events: data.events };
    } catch (error) {
      const message = error.response?.data?.message || "Неуспешно зареждане на срещи.";
      setEventsError(message);
      return { success: false, message };
    } finally {
      setEventsLoading(false);
    }
  }, [setEvents, setEventsError, setEventsLoading]);

  const createEvent = async (payload) => {
    setEventsLoading(true);
    setEventsError(null);
    try {
      const data = await eventService.create(payload);
      addEvent(data.event);
      return { success: true, event: data.event };
    } catch (error) {
      const message = error.response?.data?.message || "Неуспешно създаване на среща.";
      setEventsError(message);
      return { success: false, message };
    } finally {
      setEventsLoading(false);
    }
  };

  const uploadCoverImage = async (eventId, file) => {
    try {
      const data = await eventService.uploadCover(eventId, file);
      return { success: true, imageUrl: data.imageUrl, event: data.event };
    } catch (error) {
      const message = error.response?.data?.message || "Неуспешно качване на снимка.";
      return { success: false, message };
    }
  };

  return {
    events,
    selectedEvent,
    isEventsLoading,
    eventsError,
    setSelectedEvent,
    loadEvents,
    createEvent,
    uploadCoverImage,
  };
}
