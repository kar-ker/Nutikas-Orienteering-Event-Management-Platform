"use client";

import React, { createContext, useCallback, useContext, useMemo, useReducer } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { postMarking } from "@/lib/api/markingsService";
import { getUserTeamActivation } from "@/lib/api/userTeamsService";
import type { MarkingRequest, MarkingResponse, UserTeamActivation } from "@/types/api";

type UserTeamLiveState = {
  activation: UserTeamActivation | null;
  activeUserTeamId: string | null;
  activationLoading: boolean;
  submittingMarking: boolean;
  error: string | null;
  markingResponse: MarkingResponse | null;
};

type UserTeamLiveAction =
  | { type: "activation/loading"; userTeamId: string }
  | { type: "activation/success"; userTeamId: string; activation: UserTeamActivation }
  | { type: "activation/error"; message: string }
  | { type: "marking/loading" }
  | { type: "marking/success"; response: MarkingResponse; activation?: UserTeamActivation | null }
  | { type: "marking/error"; message: string }
  | { type: "clear/error" };

const initialState: UserTeamLiveState = {
  activation: null,
  activeUserTeamId: null,
  activationLoading: false,
  submittingMarking: false,
  error: null,
  markingResponse: null,
};

function userTeamLiveReducer(state: UserTeamLiveState, action: UserTeamLiveAction): UserTeamLiveState {
  switch (action.type) {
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

type UserTeamLiveContextValue = {
  activation: UserTeamActivation | null;
  activeUserTeamId: string | null;
  activationLoading: boolean;
  submittingMarking: boolean;
  error: string | null;
  markingResponse: MarkingResponse | null;
  getActivation: (userTeamId: string) => Promise<UserTeamActivation>;
  submitMarking: (body: MarkingRequest) => Promise<MarkingResponse>;
  clearError: () => void;
};

const UserTeamLiveContext = createContext<UserTeamLiveContextValue | null>(null);

export function UserTeamLiveProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const [state, dispatch] = useReducer(userTeamLiveReducer, initialState);
  const jwt = session?.token;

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

  const value = useMemo<UserTeamLiveContextValue>(
    () => ({
      activation: state.activation,
      activeUserTeamId: state.activeUserTeamId,
      activationLoading: state.activationLoading,
      submittingMarking: state.submittingMarking,
      error: state.error,
      markingResponse: state.markingResponse,
      getActivation,
      submitMarking,
      clearError,
    }),
    [clearError, getActivation, state.activation, state.activationLoading, state.activeUserTeamId, state.error, state.markingResponse, state.submittingMarking, submitMarking],
  );

  return <UserTeamLiveContext.Provider value={value}>{children}</UserTeamLiveContext.Provider>;
}

export function useUserTeamLive() {
  const ctx = useContext(UserTeamLiveContext);

  if (!ctx) {
    throw new Error("useUserTeamLive must be used within UserTeamLiveProvider");
  }

  return ctx;
}

export default UserTeamLiveProvider;