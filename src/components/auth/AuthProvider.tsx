"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import { clearStoredSession, getStoredSession, setStoredSession, subscribeToSessionChanges, type AuthSession } from "@/lib/auth/session";
import { login, logout, register } from "@/lib/api/authService";
import type { LoginInput, RegisterInput } from "@/types/api";
import { authReducer, type AuthState } from "@/context/auth/authReducer";

type AuthContextValue = AuthState & {
  login: (input: LoginInput) => Promise<AuthSession>;
  register: (input: RegisterInput) => Promise<AuthSession>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const initialState: AuthState = {
  status: "loading",
  session: null,
  error: null,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const syncFromStorage = useCallback(() => {
    const session = getStoredSession();

    if (session) {
      dispatch({ type: "session/restored", session });
      return;
    }

    dispatch({ type: "session/cleared", session: null });
  }, []);

  useEffect(() => {
    syncFromStorage();
    return subscribeToSessionChanges(syncFromStorage);
  }, [syncFromStorage]);

  const handleLogin = useCallback(async (input: LoginInput) => {
    const session = await login(input);
    setStoredSession(session);
    dispatch({ type: "session/restored", session });
    return session;
  }, []);

  const handleRegister = useCallback(async (input: RegisterInput) => {
    const session = await register(input);
    setStoredSession(session);
    dispatch({ type: "session/restored", session });
    return session;
  }, []);

  const handleLogout = useCallback(async () => {
    const currentSession = getStoredSession();

    clearStoredSession();
    dispatch({ type: "session/cleared", session: null });

    if (currentSession?.token && currentSession.refreshToken) {
      try {
        await logout({ refreshToken: currentSession.refreshToken }, currentSession.token);
      } catch {
        // Local session is already cleared; ignore remote logout failures.
      }
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      login: handleLogin,
      register: handleRegister,
      logout: handleLogout,
    }),
    [handleLogin, handleLogout, handleRegister, state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
