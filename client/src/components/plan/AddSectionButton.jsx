import { useState } from "react";

export default function AddSectionButton({ onAdd, isLoading }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <button className="rounded-lg bg-primary px-4 py-2 font-semibold" onClick={() => setIsOpen(true)} type="button">
        + Добави секция
      </button>
    );
  }

  return (
    <form
      className="rounded-xl border border-border bg-surface p-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        await onAdd({
          title: String(formData.get("title") || "").trim(),
          content: String(formData.get("content") || "").trim(),
        });
        event.currentTarget.reset();
        setIsOpen(false);
      }}
    >
      <input
        className="mb-2 w-full rounded-lg border border-border bg-surface-alt px-3 py-2"
        name="title"
        placeholder="Заглавие на секция"
        required
      />
      <textarea
        className="mb-3 w-full rounded-lg border border-border bg-surface-alt px-3 py-2"
        name="content"
        placeholder="Съдържание"
        rows={3}
      />
      <div className="flex gap-2">
        <button className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold" disabled={isLoading} type="submit">
          {isLoading ? "Изчаквай..." : "Добави секция"}
        </button>
        <button className="rounded-lg border border-border px-3 py-2 text-sm" onClick={() => setIsOpen(false)} type="button">
          Отказ
        </button>
      </div>
    </form>
  );
}
