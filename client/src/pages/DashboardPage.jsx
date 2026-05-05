import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import useEvent from "../hooks/useEvent";
import PageWrapper from "../components/layout/PageWrapper";
import EventCard from "../components/events/EventCard";

export default function DashboardPage() {
  const { events, isEventsLoading, eventsError, loadEvents } = useEvent();

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const upcomingEvents = useMemo(
    () => events.filter((event) => !event.dateTime || new Date(event.dateTime) >= new Date()),
    [events]
  );

  const pastEvents = useMemo(
    () => events.filter((event) => event.dateTime && new Date(event.dateTime) < new Date()),
    [events]
  );

  return (
    <PageWrapper>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Моите срещи</h1>
          <p className="mt-1 text-text-secondary">Организирай предстоящи събирания с приятели.</p>
        </div>
        <Link className="rounded-full bg-primary px-4 py-2 font-bold" to="/events/new">
          + Нова среща
        </Link>
      </header>

      {isEventsLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((key) => (
            <div key={key} className="h-56 animate-pulse rounded-xl border border-border bg-surface-alt" />
          ))}
        </div>
      ) : null}

      {eventsError ? <p className="rounded-lg bg-red-500/10 p-3 text-red-300">{eventsError}</p> : null}

      {!isEventsLoading && !eventsError && events.length === 0 ? (
        <section className="rounded-xl border border-border bg-surface p-8 text-center">
          <h2 className="text-xl font-semibold">Все още няма срещи</h2>
          <p className="mt-2 text-text-secondary">Създай първата си среща и покани приятели.</p>
          <Link className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 font-semibold" to="/events/new">
            Създай среща
          </Link>
        </section>
      ) : null}

      {upcomingEvents.length > 0 ? (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Предстоящи</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {upcomingEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      ) : null}

      {pastEvents.length > 0 ? (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">Минали</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pastEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      ) : null}
    </PageWrapper>
  );
}
