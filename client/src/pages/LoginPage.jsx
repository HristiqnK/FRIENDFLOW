import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import useAuth from "../hooks/useAuth";
import PageWrapper from "../components/layout/PageWrapper";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthLoading, authError, token } = useAuth();
  const [form, setForm] = useState({ email: "", password: "", remember: true });
  const [validationError, setValidationError] = useState("");

  if (token) return <PageWrapper><p>Пренасочване...</p></PageWrapper>;

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.email.includes("@")) {
      setValidationError("Моля, въведете валиден имейл.");
      return;
    }
    if (form.password.length < 6) {
      setValidationError("Паролата трябва да е поне 6 символа.");
      return;
    }

    setValidationError("");
    const result = await login({ email: form.email, password: form.password });
    if (result.success) navigate("/dashboard");
  };

  return (
    <PageWrapper>
      <section className="mx-auto mt-10 max-w-md rounded-xl border border-border bg-surface p-6">
        <h1 className="text-2xl font-semibold">Вход</h1>
        <p className="mt-2 text-text-secondary">Влез в своя акаунт за FriendFlow.</p>

        {validationError ? <p className="mt-4 rounded-md bg-amber-500/10 p-3 text-amber-300">{validationError}</p> : null}
        {authError ? <p className="mt-4 rounded-md bg-red-500/10 p-3 text-red-300">{authError}</p> : null}

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-1 block text-sm">Имейл</span>
            <input className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" type="email" placeholder="tvoiat@email.com" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} required />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm">Парола</span>
            <input className="w-full rounded-lg border border-border bg-surface-alt px-3 py-2" type="password" placeholder="Въведи парола" value={form.password} onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))} required />
          </label>
          <label className="flex items-center gap-2 text-sm text-text-secondary">
            <input type="checkbox" checked={form.remember} onChange={(event) => setForm((prev) => ({ ...prev, remember: event.target.checked }))} />
            Запомни ме
          </label>
          <button className="w-full rounded-lg bg-primary px-4 py-2 font-semibold disabled:opacity-60" type="submit" disabled={isAuthLoading}>
            {isAuthLoading ? "Изчаквай..." : "Влез"}
          </button>
        </form>

        <p className="mt-4 text-sm text-text-secondary">Нямаш акаунт? <Link className="text-accent" to="/register">Регистрирай се</Link></p>
      </section>
    </PageWrapper>
  );
}
