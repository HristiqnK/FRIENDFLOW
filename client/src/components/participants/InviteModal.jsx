import { useState } from "react";

export default function InviteModal({ isOpen, onClose, onSubmit, isLoading, inviteUrl, error }) {
  const [email, setEmail] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit(email);
  };

  const copyInvite = async () => {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5">
        <h3 className="text-lg font-semibold">Покани участник</h3>
        <p className="mt-1 text-sm text-text-secondary">Въведи имейл за изпращане на покана.</p>

        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <input
            className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2"
            type="email"
            placeholder="Имейл на поканения"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <button
            className="w-full rounded-lg bg-primary px-4 py-2 font-semibold disabled:opacity-60"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Изчаквай..." : "Изпрати покана"}
          </button>
        </form>

        {inviteUrl ? (
          <div className="mt-4 rounded-lg border border-border bg-surface-alt p-3">
            <p className="mb-2 text-xs text-text-secondary">Линк за покана:</p>
            <p className="break-all text-sm">{inviteUrl}</p>
            <button className="mt-2 rounded-lg border border-border px-3 py-1 text-sm" onClick={copyInvite} type="button">
              Копирай линка
            </button>
          </div>
        ) : null}

        {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}

        <div className="mt-5 text-right">
          <button className="rounded-lg border border-border px-3 py-2" onClick={onClose} type="button">
            Затвори
          </button>
        </div>
      </div>
    </div>
  );
}
