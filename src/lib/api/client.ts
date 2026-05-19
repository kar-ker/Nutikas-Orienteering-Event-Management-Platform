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
      clearStoredSession();
    }

    throw await parseResponseError(retryResponse);
  }

  return readJson<T>(retryResponse);
}
