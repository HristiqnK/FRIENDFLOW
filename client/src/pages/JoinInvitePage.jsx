import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import participantService from "../services/participantService";
import PageWrapper from "../components/layout/PageWrapper";

export default function JoinInvitePage() {
  const { inviteToken } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ isLoading: true, error: "", success: "" });

  useEffect(() => {
    const join = async () => {
      try {
        const response = await participantService.joinByToken(inviteToken);
        setState({ isLoading: false, error: "", success: response.message });
        setTimeout(() => navigate("/dashboard"), 1200);
      } catch (error) {
        setState({
          isLoading: false,
          error: error.response?.data?.message || "Невалидна или изтекла покана.",
          success: "",
        });
      }
    };

    join();
  }, [inviteToken, navigate]);

  return (
    <PageWrapper>
      <section className="mx-auto mt-16 max-w-lg rounded-xl border border-border bg-surface p-6 text-center">
        {state.isLoading ? <p>Проверява се поканата...</p> : null}
        {state.success ? <p className="text-emerald-300">{state.success}</p> : null}
        {state.error ? <p className="text-red-300">{state.error}</p> : null}

        <Link className="mt-4 inline-block rounded-lg border border-border px-4 py-2" to="/dashboard">
          Към таблото
        </Link>
      </section>
    </PageWrapper>
  );
}
