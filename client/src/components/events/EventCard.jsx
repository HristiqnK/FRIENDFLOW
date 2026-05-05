import { Link } from "react-router-dom";
import EventStatusBadge from "./EventStatusBadge";
import { formatDate } from "../../utils/formatDate";

export default function EventCard({ event }) {
  return (
    <article className="overflow-hidden rounded-xl border border-border bg-surface shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
      <div className="h-36 w-full bg-surface-alt">
        {event.coverImage ? (
          <img className="h-full w-full object-cover" src={event.coverImage} alt={`Корица за ${event.title}`} />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-text-secondary">
            Няма качена корица
          </div>
        )}
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold">{event.title}</h3>
          <EventStatusBadge status={event.status} />
        </div>
        <p className="text-sm text-text-secondary">{formatDate(event.dateTime)}</p>
        <p className="text-sm text-text-secondary">{event.location || "Локацията не е зададена"}</p>
        <p className="text-sm text-text-secondary">Участници: {event.participantsCount}</p>
        <Link className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-semibold" to={`/events/${event.id}`}>
          Отвори срещата
        </Link>
      </div>
    </article>
  );
}
