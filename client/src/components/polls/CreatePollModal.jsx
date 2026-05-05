import { useState } from "react";

export default function CreatePollModal({ isOpen, onClose, onSubmit, sections, isLoading }) {
  const [question, setQuestion] = useState("");
  const [pollType, setPollType] = useState("single_choice");
  const [sectionId, setSectionId] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [allowOther, setAllowOther] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) {
      setError("Въпросът е задължителен.");
      return;
    }
    if (trimmedQuestion.length < 5) {
      setError("Въпросът трябва да е поне 5 символа.");
      return;
    }

    const trimmedOptions = options.map((item) => item.trim()).filter(Boolean);
    if (trimmedOptions.length < 2) {
      setError("Трябва да добавите поне 2 опции.");
      return;
    }
    if (trimmedOptions.some((opt) => opt.length < 1)) {
      setError("Всяка опция трябва да съдържа текст.");
      return;
    }

    await onSubmit({
      question: trimmedQuestion,
      pollType,
      sectionId: sectionId || undefined,
      options: trimmedOptions,
      allowOther,
    });
    setQuestion("");
    setPollType("single_choice");
    setSectionId("");
    setOptions(["", ""]);
    setAllowOther(false);
    setError("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-5">
        <h3 className="text-lg font-semibold">Нова анкета</h3>
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <input
            className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2"
            placeholder="Въпрос"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            minLength={5}
            required
          />
          <select
            className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2"
            value={pollType}
            onChange={(event) => setPollType(event.target.value)}
          >
            <option value="single_choice">Един избор</option>
            <option value="multiple_choice">Няколко избора</option>
          </select>
          <select
            className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2 text-sm"
            value={sectionId}
            onChange={(event) => setSectionId(event.target.value)}
          >
            <option value="">Обща анкета (без секция)</option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>{section.title}</option>
            ))}
          </select>
          {sections.length === 0 && (
            <p className="text-xs text-text-secondary">
              За да прикажиш анкетата към секция, първо добави секция в таб "План".
            </p>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={allowOther}
              onChange={(e) => setAllowOther(e.target.checked)}
              className="rounded border-border bg-surface-alt text-primary focus:ring-primary/30"
            />
            Добави опция "Друго" (потребителите пишат отговор)
          </label>
          {options.map((option, index) => (
            <div key={`option-${index}`} className="flex gap-2">
              <input
                className="flex-1 rounded-lg border border-border bg-surface-alt px-3 py-2"
                placeholder={`Опция ${index + 1}`}
                value={option}
                onChange={(event) =>
                  setOptions((prev) => prev.map((item, i) => (i === index ? event.target.value : item)))
                }
                required={index < 2}
              />
              {options.length > 2 ? (
                <button
                  className="rounded-lg border border-red-400 px-2 text-sm text-red-300"
                  onClick={() => setOptions((prev) => prev.filter((_, i) => i !== index))}
                  type="button"
                >
                  ✕
                </button>
              ) : null}
            </div>
          ))}
          <button
            className="rounded-lg border border-border px-3 py-1 text-sm"
            onClick={() => setOptions((prev) => [...prev, ""])}
            type="button"
          >
            Добави опция
          </button>
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
          <div className="flex gap-2">
            <button className="rounded-lg bg-primary px-4 py-2 font-semibold disabled:opacity-60" disabled={isLoading} type="submit">
              {isLoading ? "Изпращане..." : "Създай анкета"}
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
