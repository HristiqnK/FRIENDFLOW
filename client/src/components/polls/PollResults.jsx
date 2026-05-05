export default function PollResults({ poll }) {
  return (
    <div className="mt-3 text-sm text-text-secondary">
      <p>Гласували: {poll.totalVotes}</p>
      <p>Статус: {poll.status === "open" ? "Отворена" : "Затворена"}</p>
    </div>
  );
}
