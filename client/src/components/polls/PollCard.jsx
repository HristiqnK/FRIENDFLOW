import { useState } from "react";
import PollOption from "./PollOption";
import PollResults from "./PollResults";

export default function PollCard({ poll, isOrganizer, onVote, onWithdrawVote, onClose, onDelete }) {
  const [selected, setSelected] = useState([]);
  const [otherAnswer, setOtherAnswer] = useState("");
  const canVote = poll.status === "open" && !poll.hasVoted;

  const otherOption = poll.options.find((o) => o.isCustom);

  const toggle = (optionId) => {
    if (poll.pollType === "single_choice") {
      setSelected([optionId]);
      return;
    }

    setSelected((prev) =>
      prev.includes(optionId) ? prev.filter((item) => item !== optionId) : [...prev, optionId]
    );
  };

  const handleVote = () => {
    const hasOther = otherOption && selected.includes(otherOption.id);
    onVote(poll.id, selected, hasOther ? otherAnswer.trim() : undefined);
  };

  const handleWithdraw = () => {
    onWithdrawVote(poll.id);
  };

  const selectedOptionText = poll.hasVoted && poll.userVotes
    ? poll.options.filter((o) => poll.userVotes.includes(o.id)).map((o) => o.text).join(", ")
    : null;

  return (
    <article className="rounded-xl border border-border bg-surface p-4">
      <h3 className="text-lg font-semibold">{poll.question}</h3>

      {poll.hasVoted ? (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-accent/30 bg-accent/5 px-3 py-2">
          <p className="text-sm text-text-secondary">
            Гласувано: <span className="font-medium text-text">{selectedOptionText}</span>
          </p>
          {poll.status === "open" ? (
            <button
              className="shrink-0 rounded-lg border border-red-400/30 bg-red-500/5 px-2.5 py-1 text-xs text-red-300 transition-colors hover:bg-red-500/10 hover:text-red-200"
              onClick={handleWithdraw}
              type="button"
            >
              Премахни
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="mt-3 space-y-2">
        {poll.options.map((option) => (
          <PollOption
            key={option.id}
            option={option}
            canVote={canVote}
            isSelected={selected.includes(option.id)}
            onToggle={toggle}
          />
        ))}
      </div>

      {canVote && otherOption && selected.includes(otherOption.id) && (
        <div className="mt-3">
          <input
            className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2 text-sm text-text placeholder:text-text-secondary/50 outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
            placeholder="Напиши свой отговор..."
            value={otherAnswer}
            onChange={(e) => setOtherAnswer(e.target.value)}
            maxLength={300}
          />
        </div>
      )}

      {canVote ? (
        <button
          className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold disabled:opacity-50"
          onClick={handleVote}
          type="button"
          disabled={!selected.length || (otherOption && selected.includes(otherOption.id) && !otherAnswer.trim())}
        >
          Гласувай
        </button>
      ) : null}

      <PollResults poll={poll} />

      {isOrganizer ? (
        <div className="mt-3 flex gap-2">
          {poll.status === "open" ? (
            <button className="rounded-lg border border-border px-3 py-1 text-sm" onClick={() => onClose(poll.id)} type="button">
              Затвори
            </button>
          ) : null}
          <button className="rounded-lg border border-red-400 px-3 py-1 text-sm text-red-300" onClick={() => onDelete(poll.id)} type="button">
            Изтрий
          </button>
        </div>
      ) : null}
    </article>
  );
}
