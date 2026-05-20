"use client";

import React, { createContext, useCallback, useContext, useMemo, useReducer } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { listUserTeams, registerTeam } from "@/lib/api/userTeamsService";
import type { TeamRegistrationRequest, UserTeamListItem } from "@/types/api";

type UserTeamState = {
  teams: UserTeamListItem[] | null;
  loading: boolean;
  error: string | null;
};

type UserTeamAction =
  | { type: "teams/loading"; contestId: string }
  | { type: "teams/success"; contestId: string; teams: UserTeamListItem[] }
  | { type: "teams/error"; message: string }
  | { type: "clear/error" };

const initialState: UserTeamState = {
  teams: null,
  loading: false,
  error: null,
};

function userTeamReducer(state: UserTeamState, action: UserTeamAction): UserTeamState {
  switch (action.type) {
    case "teams/loading":
      return {
        ...state,
        loading: true,
        error: null,
      };
    case "teams/success":
      return {
        ...state,
        teams: action.teams,
        loading: false,
        error: null,
      };
    case "teams/error":
      return {
        ...state,
        loading: false,
        error: action.message,
      };
    case "clear/error":
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
}

type UserTeamContextValue = {
  teams: UserTeamListItem[] | null;
  loading: boolean;
  error: string | null;
  loadTeams: (contestId: string) => Promise<void>;
  registerTeam: (contestId: string, body: TeamRegistrationRequest) => Promise<UserTeamListItem>;
  clearError: () => void;
};

const UserTeamContext = createContext<UserTeamContextValue | null>(null);

export function UserTeamProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const [state, dispatch] = useReducer(userTeamReducer, initialState);
  const jwt = session?.token;

  const loadTeams = useCallback(async (contestId: string) => {
    dispatch({ type: "teams/loading", contestId });

    try {
      const data = await listUserTeams(contestId, jwt);
      dispatch({ type: "teams/success", contestId, teams: data });
    } catch (err) {
      dispatch({ type: "teams/error", message: (err as Error).message ?? "Failed to load user teams" });
    }
  }, [jwt]);

  const handleRegisterTeam = useCallback(async (contestId: string, body: TeamRegistrationRequest) => {
    const result = await registerTeam(contestId, body, jwt);

    void loadTeams(contestId);

    return result;
  }, [jwt, loadTeams]);

  const clearError = useCallback(() => {
    dispatch({ type: "clear/error" });
  }, []);

  const value = useMemo<UserTeamContextValue>(
    () => ({
      teams: state.teams,
      loading: state.loading,
      error: state.error,
      loadTeams,
      registerTeam: handleRegisterTeam,
      clearError,
    }),
    [clearError, handleRegisterTeam, loadTeams, state.error, state.loading, state.teams],
  );

  return <UserTeamContext.Provider value={value}>{children}</UserTeamContext.Provider>;
}

export function useUserTeams() {
  const ctx = useContext(UserTeamContext);
  if (!ctx) throw new Error("useUserTeams must be used within UserTeamProvider");
  return ctx;
}

export default UserTeamProvider;
