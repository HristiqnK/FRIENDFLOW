export default function PollOption({ option, canVote, isSelected, onToggle }) {
  return (
    <div className="rounded-lg border border-border bg-surface-alt p-3">
      <div className="flex items-center justify-between gap-3">
        <span>{option.text}</span>
        {canVote ? (
          <button
            className={`rounded-lg px-3 py-1 text-sm ${isSelected ? "bg-accent text-black" : "border border-border"}`}
            onClick={() => onToggle(option.id)}
            type="button"
          >
            {isSelected ? "Избрано" : "Избери"}
          </button>
        ) : null}
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
        <div className="h-full bg-accent transition-all" style={{ width: `${option.percent}%` }} />
      </div>
      <p className="mt-1 text-xs text-text-secondary">{option.percent}% ({option.votes} гласа)</p>
    </div>
  );
}
