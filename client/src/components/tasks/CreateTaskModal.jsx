import { useState } from "react";

export default function CreateTaskModal({
  isOpen,
  onClose,
  onSubmit,
  participants,
  sections,
}) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    sectionId: "",
    dueDate: "",
  });
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Заглавието е задължително.");
      return;
    }
    if (form.title.trim().length < 2) {
      setError("Заглавието трябва да е поне 2 символа.");
      return;
    }

    await onSubmit({
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      assignedTo: form.assignedTo || undefined,
      sectionId: form.sectionId || undefined,
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
    });
    setForm({ title: "", description: "", assignedTo: "", sectionId: "", dueDate: "" });
    setError("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-5">
        <h3 className="text-lg font-semibold">Нова задача</h3>
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <input
            className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2"
            placeholder="Заглавие"
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            minLength={2}
            required
          />
          <textarea
            className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2"
            placeholder="Описание"
            rows={3}
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          />
          <select
            className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2"
            value={form.assignedTo}
            onChange={(event) => setForm((prev) => ({ ...prev, assignedTo: event.target.value }))}
          >
            <option value="">Без отговорник</option>
            {participants.map((participant) => (
              <option key={participant.user.id} value={participant.user.id}>{participant.user.name}</option>
            ))}
          </select>
          <select
            className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2"
            value={form.sectionId}
            onChange={(event) => setForm((prev) => ({ ...prev, sectionId: event.target.value }))}
          >
            <option value="">Обща задача</option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>{section.title}</option>
            ))}
          </select>
          <input
            className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2"
            type="datetime-local"
            value={form.dueDate}
            onChange={(event) => setForm((prev) => ({ ...prev, dueDate: event.target.value }))}
          />
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
          <div className="flex gap-2">
            <button className="rounded-lg bg-primary px-4 py-2 font-semibold" type="submit">
              Създай задача
            </button>
            <button className="rounded-lg border border-border px-4 py-2" onClick={onClose} type="button">
              Отказ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
