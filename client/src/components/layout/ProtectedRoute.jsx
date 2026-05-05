import { Navigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export default function ProtectedRoute({ children }) {
  const { token, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return <p className="p-6 text-text-secondary">Зареждане...</p>;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
