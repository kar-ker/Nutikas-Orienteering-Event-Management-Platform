"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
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
  const router = useRouter();
  const pathname = usePathname();
  const [authExpiredModalOpen, setAuthExpiredModalOpen] = useState(false);
  const nextPathRef = useRef<string | null>(null);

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

  useEffect(() => {
    function handleAuthExpired(e: Event) {
      const detail = (e as CustomEvent)?.detail as { next?: string } | undefined;
      nextPathRef.current = detail?.next ?? pathname ?? "/";
      setAuthExpiredModalOpen(true);
    }

    window.addEventListener("taltech-auth-expired", handleAuthExpired as EventListener);
    return () => window.removeEventListener("taltech-auth-expired", handleAuthExpired as EventListener);
  }, [pathname]);

  // If session is restored after a refresh, close modal and restore route.
  useEffect(() => {
    if (state.status === "authenticated" && authExpiredModalOpen) {
      setAuthExpiredModalOpen(false);
      const next = nextPathRef.current;
      nextPathRef.current = null;

      if (next) {
        try {
          router.replace(next);
        } catch {
          try {
            window.location.replace(next);
          } catch {}
        }
      }
    }

    if (state.status === "unauthenticated" && authExpiredModalOpen) {
      // Grace period expired or session cleared — navigate to login now.
      const next = nextPathRef.current ?? pathname ?? "/";
      setAuthExpiredModalOpen(false);
      try {
        router.replace(`/login?next=${encodeURIComponent(next)}&reason=expired`);
      } catch {
        try {
          window.location.replace(`/login?next=${encodeURIComponent(next)}&reason=expired`);
        } catch {}
      }
    }
  }, [state.status, authExpiredModalOpen, pathname, router]);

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

  return (
    <AuthContext.Provider value={value}>
      <>
        {children}
        {authExpiredModalOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="max-w-md rounded-xl bg-white p-6 shadow-lg">
              <h3 className="mb-2 text-lg font-semibold">Session expired</h3>
              <p className="mb-4 text-sm">Your session appears to have expired. We will try to restore it automatically; if that fails you will be redirected to login.</p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthExpiredModalOpen(false);
                  }}
                  className="rounded-md border px-3 py-1 text-sm"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = nextPathRef.current ?? pathname ?? "/";
                    try {
                      router.replace(`/login?next=${encodeURIComponent(next)}&reason=expired`);
                    } catch {
                      try {
                        window.location.replace(`/login?next=${encodeURIComponent(next)}&reason=expired`);
                      } catch {}
                    }
                  }}
                  className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white"
                >
                  Login now
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
