import type { AuthSession } from "@/lib/auth/session";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export type AuthState = {
  status: AuthStatus;
  session: AuthSession | null;
  error: string | null;
};

type AuthAction =
  | { type: "session/restored"; session: AuthSession | null }
  | { type: "session/cleared"; session: null }
  | { type: "session/error"; message: string };

export function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "session/restored":
      return {
        status: action.session ? "authenticated" : "unauthenticated",
        session: action.session,
        error: null,
      };
    case "session/cleared":
      return {
        status: "unauthenticated",
        session: null,
        error: null,
      };
    case "session/error":
      return {
        ...state,
        error: action.message,
      };
    default:
      return state;
  }
}
