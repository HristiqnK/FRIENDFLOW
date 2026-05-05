import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import PageWrapper from "../components/layout/PageWrapper";
import useEvent from "../hooks/useEvent";

export default function CreateEventPage() {
  const navigate = useNavigate();
  const { createEvent, uploadCoverImage, isEventsLoading } = useEvent();
  const [coverFile, setCoverFile] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", dateTime: "", location: "", template: "blank" });
  const [submitError, setSubmitError] = useState("");

  const validateForm = () => {
    if (form.title.trim().length < 2) return "Заглавието трябва да е поне 2 символа.";
    if (form.description.length > 4000) return "Описанието е твърде дълго.";
    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationMessage = validateForm();
    if (validationMessage) {
      setSubmitError(validationMessage);
      return;
    }

    setSubmitError("");
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      dateTime: form.dateTime ? new Date(form.dateTime).toISOString() : undefined,
      location: form.location.trim() || undefined,
    };

    const created = await createEvent(payload);
    if (!created.success) {
      setSubmitError(created.message);
      return;
    }

    if (coverFile) {
      const upload = await uploadCoverImage(created.event.id, coverFile);
      if (!upload.success) toast.error(upload.message);
    }

    toast.success("Срещата е създадена успешно.");
    navigate("/dashboard");
  };

  return (
    <PageWrapper>
      <section className="mx-auto max-w-2xl rounded-xl border border-border bg-surface p-6">
        <h1 className="text-2xl font-semibold">Нова среща</h1>
        <p className="mt-2 text-text-secondary">Попълни детайлите за новата среща.</p>

        {submitError ? <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-red-300">{submitError}</p> : null}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1 block text-sm">Заглавие</span>
            <input className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} placeholder="Например: Парти за рожден ден" required />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm">Описание</span>
            <textarea className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" rows={4} value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} placeholder="Опиши каква ще е срещата" />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm">Дата и час</span>
              <input className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" type="datetime-local" value={form.dateTime} onChange={(e) => setForm((prev) => ({ ...prev, dateTime: e.target.value }))} />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm">Локация</span>
              <input className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" value={form.location} onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))} placeholder="Например: Борисова градина" />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-sm">Качи снимка</span>
            <input className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm">Начален план</span>
            <select className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" value={form.template} onChange={(e) => setForm((prev) => ({ ...prev, template: e.target.value }))}>
              <option value="blank">Празен план</option>
              <option value="template">Темплейт (празен план с примерни секции)</option>
            </select>
          </label>

          <button className="w-full rounded-lg bg-primary px-4 py-2 font-semibold disabled:opacity-60" type="submit" disabled={isEventsLoading}>
            {isEventsLoading ? "Изчаквай..." : "Създай среща"}
          </button>
        </form>
      </section>
    </PageWrapper>
  );
}
