import { useEffect } from "react";
import authService from "../services/authService";
import useAuthStore from "../store/authStore";

export default function useAuth() {
  const {
    user,
    token,
    isAuthLoading,
    authError,
    setAuth,
    clearAuth,
    setAuthLoading,
    setAuthError,
  } = useAuthStore();

  const login = async (payload) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const data = await authService.login(payload);
      setAuth(data.user, data.token);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || "Неизвестна грешка.";
      setAuthError(message);
      return { success: false, message };
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async (payload) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const data = await authService.register(payload);
      setAuth(data.user, data.token);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || "Грешка при регистрация.";
      setAuthError(message);
      return { success: false, message };
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // intentionally ignore network errors and clear local session
    }
    clearAuth();
  };

  useEffect(() => {
    const bootstrap = async () => {
      if (!token || user) return;
      setAuthLoading(true);
      try {
        const data = await authService.me();
        setAuth(data.user, token);
      } catch {
        clearAuth();
      } finally {
        setAuthLoading(false);
      }
    };

    bootstrap();
  }, [token, user, setAuth, clearAuth, setAuthLoading]);

  return { user, token, isAuthLoading, authError, login, register, logout };
}
