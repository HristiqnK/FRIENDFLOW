export default function ParticipantsList({ participants }) {
  if (!participants.length) {
    return <p className="text-text-secondary">Все още няма участници.</p>;
  }

  return (
    <ul className="space-y-2">
      {participants.map((participant) => (
        <li
          className="flex items-center justify-between rounded-lg border border-border bg-surface-alt px-3 py-2"
          key={participant.id}
        >
          <div>
            <p className="font-medium">{participant.user.name}</p>
            <p className="text-sm text-text-secondary">{participant.user.email}</p>
          </div>
          <span className="rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-accent">
            {participant.role === "organizer" ? "Организатор" : "Участник"}
          </span>
        </li>
      ))}
    </ul>
  );
}
