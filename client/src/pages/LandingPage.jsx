import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import PageWrapper from "../components/layout/PageWrapper";

export default function LandingPage() {
  const { token } = useAuth();

  return (
    <PageWrapper>
      <section className="mx-auto mt-16 max-w-3xl text-center">
        <h1 className="text-4xl font-bold">FriendFlow</h1>
        <p className="mt-4 text-text-secondary">
          Организирай срещи с приятели, планирай детайлно, гласувай и координирай всичко на едно място.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link className="rounded-lg bg-primary px-5 py-2 font-semibold" to={token ? "/dashboard" : "/register"}>
            Създай среща
          </Link>
          <Link className="rounded-lg border border-border px-5 py-2 font-semibold" to={token ? "/dashboard" : "/login"}>
            {token ? "Моето табло" : "Влез"}
          </Link>
        </div>
      </section>
    </PageWrapper>
  );
}
