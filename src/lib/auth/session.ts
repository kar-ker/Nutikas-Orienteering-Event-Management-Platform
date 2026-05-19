import type { JwtResponse } from "@/types/api";

export type AuthSession = JwtResponse;

const STORAGE_KEY = "taltech.auth.session";
const SIGNAL_KEY = "taltech.auth.session.signal";
export const AUTH_PRESENCE_COOKIE = "taltech_auth_present";
const SESSION_CHANGE_EVENT = "taltech-auth-session-change";

function isBrowser() {
  return typeof window !== "undefined";
}

function notifySessionChange() {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.setItem(SIGNAL_KEY, String(Date.now()));
  } catch {
    // Ignore disabled storage and quota errors.
  }

  window.dispatchEvent(new Event(SESSION_CHANGE_EVENT));
}

function setAuthPresenceCookie() {
  if (!isBrowser()) {
    return;
  }

  document.cookie = `${AUTH_PRESENCE_COOKIE}=1; Path=/; Max-Age=604800; SameSite=Lax; Secure`;
}

function clearAuthPresenceCookie() {
  if (!isBrowser()) {
    return;
  }

  document.cookie = `${AUTH_PRESENCE_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax; Secure`;
}

export function getStoredSession(): AuthSession | null {
  if (!isBrowser()) {
    return null;
  }

  const rawSession = window.sessionStorage.getItem(STORAGE_KEY);

  if (!rawSession) {
    return null;
  }

  try {
    return JSON.parse(rawSession) as AuthSession;
  } catch {
    window.sessionStorage.removeItem(STORAGE_KEY);
    clearAuthPresenceCookie();
    return null;
  }
}

export function setStoredSession(session: AuthSession): void {
  if (!isBrowser()) {
    return;
  }

  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  setAuthPresenceCookie();
  notifySessionChange();
}

export function clearStoredSession(): void {
  if (!isBrowser()) {
    return;
  }

  window.sessionStorage.removeItem(STORAGE_KEY);
  clearAuthPresenceCookie();
  notifySessionChange();
}

export function subscribeToSessionChanges(listener: () => void): () => void {
  if (!isBrowser()) {
    return () => undefined;
  }

  const storageListener = (event: StorageEvent) => {
    if (event.key === SIGNAL_KEY) {
      listener();
    }
  };

  window.addEventListener("storage", storageListener);
  window.addEventListener(SESSION_CHANGE_EVENT, listener);

  return () => {
    window.removeEventListener("storage", storageListener);
    window.removeEventListener(SESSION_CHANGE_EVENT, listener);
  };
}
