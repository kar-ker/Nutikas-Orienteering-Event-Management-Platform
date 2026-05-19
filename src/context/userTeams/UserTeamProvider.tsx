"use client";

import React, { createContext, useContext, useState } from "react";
import type { UserTeamListItem, UserTeamActivation } from "@/types/api";
import { listUserTeams, getUserTeamActivation } from "@/lib/api/userTeamsService";

type UserTeamContextValue = {
  teams: UserTeamListItem[] | null;
  loading: boolean;
  error: string | null;
  loadTeams: (contestId: string) => Promise<void>;
  getActivation: (userTeamId: string) => Promise<UserTeamActivation>;
};

const UserTeamContext = createContext<UserTeamContextValue | null>(null);

export function UserTeamProvider({ children }: { children: React.ReactNode }) {
  const [teams, setTeams] = useState<UserTeamListItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadTeams(contestId: string) {
    setLoading(true);
    setError(null);
    try {
      const data = await listUserTeams(contestId);
      setTeams(data);
    } catch (err) {
      setError((err as Error).message ?? "Failed to load user teams");
    } finally {
      setLoading(false);
    }
  }

  async function getActivation(userTeamId: string) {
    return getUserTeamActivation(userTeamId);
  }

  const value: UserTeamContextValue = {
    teams,
    loading,
    error,
    loadTeams,
    getActivation,
  };

  return <UserTeamContext.Provider value={value}>{children}</UserTeamContext.Provider>;
}

export function useUserTeams() {
  const ctx = useContext(UserTeamContext);
  if (!ctx) throw new Error("useUserTeams must be used within UserTeamProvider");
  return ctx;
}

export default UserTeamProvider;
