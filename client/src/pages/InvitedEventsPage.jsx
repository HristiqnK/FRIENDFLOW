import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EventCard from "../components/events/EventCard";
import PageWrapper from "../components/layout/PageWrapper";
import eventService from "../services/eventService";

export default function InvitedEventsPage() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await eventService.listParticipating();
        setEvents(data.events || []);
      } catch (err) {
        setError(err.message || "Грешка при зареждане на срещите.");
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  return (
    <PageWrapper>
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-6 text-2xl font-bold">Поканени срещи</h1>

        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-surface" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-400">
            {error}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-12 text-center">
            <p className="text-lg text-text-secondary">
              Нямаш поканени срещи.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
