import { create } from "zustand";

const useEventStore = create((set) => ({
  events: [],
  selectedEvent: null,
  isEventsLoading: false,
  eventsError: null,
  setEventsLoading: (isEventsLoading) => set({ isEventsLoading }),
  setEventsError: (eventsError) => set({ eventsError }),
  setEvents: (events) => set({ events }),
  addEvent: (event) => set((state) => ({ events: [event, ...state.events] })),
  setSelectedEvent: (selectedEvent) => set({ selectedEvent }),
}));

export default useEventStore;
