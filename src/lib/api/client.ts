import { clearStoredSession, getStoredSession, setStoredSession } from "@/lib/auth/session";
import { refreshToken } from "@/lib/api/authService";
import { parseResponseError, requestRaw, readJson } from "@/lib/api/transport";

let refreshInFlight: Promise<void> | null = null;

async function refreshCurrentSession() {
  const currentSession = getStoredSession();

  if (!currentSession?.token || !currentSession.refreshToken) {
    clearStoredSession();
    return;
  }

  if (!refreshInFlight) {
    refreshInFlight = refreshToken({ jwt: currentSession.token, refreshToken: currentSession.refreshToken })
      .then((nextSession) => {
        setStoredSession(nextSession);
      })
      .catch(() => {
        clearStoredSession();
        throw new Error("Refresh token expired");
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }

  await refreshInFlight;
}

let authExpiredHandlerInstalled = false;

function notifyAuthExpiredAndHandleGrace() {
  if (typeof window === "undefined") return;

  // Notify UI that auth expired so components can show a login prompt.
  try {
    window.dispatchEvent(new CustomEvent("taltech-auth-expired", { detail: { next: window.location?.pathname ?? "/" } }));
  } catch {}


  // Only install one handler per page load.
  if (authExpiredHandlerInstalled) return;
  authExpiredHandlerInstalled = true;

  let logoutTimer: number | null = null;
  const CLEAR_TIMEOUT = 60_000; // 60s grace period before clearing session

  async function attemptRefreshOnce() {
    try {
      await refreshCurrentSession();
      // If refresh succeeded, cancel pending logout
      if (logoutTimer !== null) {
        window.clearTimeout(logoutTimer);
        logoutTimer = null;
      }
    } catch {
      // refresh failed — let logout timer expire
    } finally {
      removeActivityListeners();
    }
  }

  function onActivity() {
    // On first user activity, attempt one refresh.
    removeActivityListeners();
    void attemptRefreshOnce();
  }

  function removeActivityListeners() {
    window.removeEventListener("mousemove", onActivity);
    window.removeEventListener("keydown", onActivity);
    window.removeEventListener("visibilitychange", onActivity);
  }

  window.addEventListener("mousemove", onActivity);
  window.addEventListener("keydown", onActivity);
  window.addEventListener("visibilitychange", onActivity);

  // Attempt one immediate refresh before waiting for user activity.
  void attemptRefreshOnce();

  // After grace period, if still unauthenticated, clear stored session to force redirect.
  logoutTimer = window.setTimeout(() => {
    removeActivityListeners();
    clearStoredSession();
  }, CLEAR_TIMEOUT);
}

function withBearer(headers: HeadersInit | undefined, token: string) {
  return {
    ...(headers ?? {}),
    Authorization: `Bearer ${token}`,
  };
}

export async function authenticatedRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = getStoredSession();

  if (!session?.token) {
    throw new Error("No authenticated session found.");
  }

  const initialResponse = await requestRaw(path, {
    ...init,
    headers: withBearer(init.headers, session.token),
  });

  if (initialResponse.ok) {
    return readJson<T>(initialResponse);
  }

  if (initialResponse.status !== 401) {
    throw await parseResponseError(initialResponse);
  }

  await refreshCurrentSession();

  const refreshedSession = getStoredSession();

  if (!refreshedSession?.token) {
    throw new Error("Authentication expired.");
  }

  const retryResponse = await requestRaw(path, {
    ...init,
    headers: withBearer(init.headers, refreshedSession.token),
  });

  if (!retryResponse.ok) {
    if (retryResponse.status === 401) {
      // Notify UI and give the user a short grace period to stay active and allow
      // a refresh attempt before we clear the stored session.
      notifyAuthExpiredAndHandleGrace();
    }

    throw await parseResponseError(retryResponse);
  }

  return readJson<T>(retryResponse);
}
