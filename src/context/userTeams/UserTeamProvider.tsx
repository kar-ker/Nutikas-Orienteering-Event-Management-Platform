"use client";

import React, { createContext, useCallback, useContext, useMemo, useReducer } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { postMarking } from "@/lib/api/markingsService";
import { getUserTeamActivation, listUserTeams, registerTeam } from "@/lib/api/userTeamsService";
import type { MarkingRequest, MarkingResponse, TeamRegistrationRequest, UserTeamActivation, UserTeamListItem } from "@/types/api";

type UserTeamState = {
  teams: UserTeamListItem[] | null;
  activation: UserTeamActivation | null;
  activeContestId: string | null;
  activeUserTeamId: string | null;
  loading: boolean;
  activationLoading: boolean;
  submittingMarking: boolean;
  error: string | null;
  markingResponse: MarkingResponse | null;
};

type UserTeamAction =
  | { type: "teams/loading"; contestId: string }
  | { type: "teams/success"; contestId: string; teams: UserTeamListItem[] }
  | { type: "teams/error"; message: string }
  | { type: "activation/loading"; userTeamId: string }
  | { type: "activation/success"; userTeamId: string; activation: UserTeamActivation }
  | { type: "activation/error"; message: string }
  | { type: "marking/loading" }
  | { type: "marking/success"; response: MarkingResponse; activation?: UserTeamActivation | null }
  | { type: "marking/error"; message: string }
  | { type: "clear/error" };

const initialState: UserTeamState = {
  teams: null,
  activation: null,
  activeContestId: null,
  activeUserTeamId: null,
  loading: false,
  activationLoading: false,
  submittingMarking: false,
  error: null,
  markingResponse: null,
};

function userTeamReducer(state: UserTeamState, action: UserTeamAction): UserTeamState {
  switch (action.type) {
    case "teams/loading":
      return {
        ...state,
        activeContestId: action.contestId,
        loading: true,
        error: null,
      };
    case "teams/success":
      return {
        ...state,
        activeContestId: action.contestId,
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
    case "activation/loading":
      return {
        ...state,
        activeUserTeamId: action.userTeamId,
        activationLoading: true,
        error: null,
      };
    case "activation/success":
      return {
        ...state,
        activeUserTeamId: action.userTeamId,
        activation: action.activation,
        activationLoading: false,
        error: null,
      };
    case "activation/error":
      return {
        ...state,
        activationLoading: false,
        error: action.message,
      };
    case "marking/loading":
      return {
        ...state,
        submittingMarking: true,
        error: null,
      };
    case "marking/success":
      return {
        ...state,
        submittingMarking: false,
        markingResponse: action.response,
        activation: action.activation ?? state.activation,
        error: null,
      };
    case "marking/error":
      return {
        ...state,
        submittingMarking: false,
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
  activationLoading: boolean;
  submittingMarking: boolean;
  error: string | null;
  loadTeams: (contestId: string) => Promise<void>;
  getActivation: (userTeamId: string) => Promise<UserTeamActivation>;
  registerTeam: (contestId: string, body: TeamRegistrationRequest) => Promise<UserTeamListItem>;
  submitMarking: (body: MarkingRequest) => Promise<MarkingResponse>;
  activation: UserTeamActivation | null;
  activeContestId: string | null;
  activeUserTeamId: string | null;
  markingResponse: MarkingResponse | null;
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

  const getActivation = useCallback(async (userTeamId: string) => {
    dispatch({ type: "activation/loading", userTeamId });

    try {
      const activation = await getUserTeamActivation(userTeamId, jwt);
      dispatch({ type: "activation/success", userTeamId, activation });
      return activation;
    } catch (err) {
      const message = (err as Error).message ?? "Failed to load activation";
      dispatch({ type: "activation/error", message });
      throw err;
    }
  }, [jwt]);

  const handleRegisterTeam = useCallback(async (contestId: string, body: TeamRegistrationRequest) => {
    const result = await registerTeam(contestId, body, jwt);

    if (state.activeContestId === contestId) {
      void loadTeams(contestId);
    }

    return result;
  }, [jwt, loadTeams, state.activeContestId]);

  const submitMarking = useCallback(async (body: MarkingRequest) => {
    dispatch({ type: "marking/loading" });

    try {
      const response = await postMarking(body, jwt);
      dispatch({ type: "marking/success", response, activation: response.result ?? null });
      return response;
    } catch (err) {
      const message = (err as Error).message ?? "Failed to submit marking";
      dispatch({ type: "marking/error", message });
      throw err;
    }
  }, [jwt]);

  const clearError = useCallback(() => {
    dispatch({ type: "clear/error" });
  }, []);

  const value = useMemo<UserTeamContextValue>(
    () => ({
      teams: state.teams,
      loading: state.loading,
      activationLoading: state.activationLoading,
      submittingMarking: state.submittingMarking,
      error: state.error,
      loadTeams,
      getActivation,
      registerTeam: handleRegisterTeam,
      submitMarking,
      activation: state.activation,
      activeContestId: state.activeContestId,
      activeUserTeamId: state.activeUserTeamId,
      markingResponse: state.markingResponse,
      clearError,
    }),
    [clearError, getActivation, handleRegisterTeam, loadTeams, state, submitMarking],
  );

  return <UserTeamContext.Provider value={value}>{children}</UserTeamContext.Provider>;
}

export function useUserTeams() {
  const ctx = useContext(UserTeamContext);
  if (!ctx) throw new Error("useUserTeams must be used within UserTeamProvider");
  return ctx;
}

export default UserTeamProvider;
