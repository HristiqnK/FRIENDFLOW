import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import useAuth from "../hooks/useAuth";
import PageWrapper from "../components/layout/PageWrapper";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthLoading, authError, token } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [validationError, setValidationError] = useState("");

  if (token) return <PageWrapper><p>Пренасочване...</p></PageWrapper>;

  const onSubmit = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setValidationError("Името трябва да е поне 2 символа.");
      return;
    }
    if (!form.email.includes("@")) {
      setValidationError("Моля, въведете валиден имейл.");
      return;
    }
    if (form.password.length < 6) {
      setValidationError("Паролата трябва да е поне 6 символа.");
      return;
    }

    setValidationError("");
    const result = await register({ ...form, name: form.name.trim() });
    if (result.success) navigate("/dashboard");
  };

  return (
    <PageWrapper>
      <section className="mx-auto mt-10 max-w-md rounded-xl border border-border bg-surface p-6">
        <h1 className="text-2xl font-semibold">Регистрация</h1>
        <p className="mt-2 text-text-secondary">Създай своя акаунт за FriendFlow.</p>

        {validationError ? <p className="mt-4 rounded-md bg-amber-500/10 p-3 text-amber-300">{validationError}</p> : null}
        {authError ? <p className="mt-4 rounded-md bg-red-500/10 p-3 text-red-300">{authError}</p> : null}

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-1 block text-sm">Име</span>
            <input className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" type="text" placeholder="Твоето име" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm">Имейл</span>
            <input className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" type="email" placeholder="tvoiat@email.com" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} required />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm">Парола</span>
            <input className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" type="password" placeholder="Минимум 6 символа" value={form.password} onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))} required minLength={6} />
          </label>
          <button className="w-full rounded-lg bg-primary px-4 py-2 font-semibold disabled:opacity-60" type="submit" disabled={isAuthLoading}>
            {isAuthLoading ? "Изчаквай..." : "Регистрирай се"}
          </button>
        </form>

        <p className="mt-4 text-sm text-text-secondary">Вече имаш акаунт? <Link className="text-accent" to="/login">Влез</Link></p>
      </section>
    </PageWrapper>
  );
}
