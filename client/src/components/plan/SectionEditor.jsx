import { useState, useEffect } from "react";

export default function SectionEditor({ title, content, onSave, onCancel, isLoading }) {
  const [formTitle, setFormTitle] = useState(title);
  const [formContent, setFormContent] = useState(content || "");

  useEffect(() => {
    setFormTitle(title);
    setFormContent(content || "");
  }, [title, content]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = formTitle.trim();
    const trimmedContent = formContent.trim();
    if (!trimmedTitle) return;
    onSave({ title: trimmedTitle, content: trimmedContent });
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <input
        className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2 text-sm text-text placeholder:text-text-secondary/50 outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
        value={formTitle}
        onChange={(e) => setFormTitle(e.target.value)}
        placeholder="Заглавие на секцията"
        required
      />
      <textarea
        className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2 text-sm text-text placeholder:text-text-secondary/50 outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
        value={formContent}
        onChange={(e) => setFormContent(e.target.value)}
        placeholder="Съдържание"
        rows={4}
      />
      <div className="flex gap-2">
        <button
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? "Запазва се..." : "Запази"}
        </button>
        <button
          className="rounded-lg border border-border px-4 py-2 text-sm text-text-secondary transition-colors hover:bg-surface-alt hover:text-text"
          onClick={onCancel}
          type="button"
        >
          Отказ
        </button>
      </div>
    </form>
  );
}
