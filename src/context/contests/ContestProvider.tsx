"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { ContestListItem } from "@/types/api";
import { getContests } from "@/lib/api/contestsService";

type ContestContextValue = {
  contests: ContestListItem[] | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const ContestContext = createContext<ContestContextValue | null>(null);

export function ContestProvider({ children }: { children: React.ReactNode }) {
  const [contests, setContests] = useState<ContestListItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);

    try {
      const data = await getContests();
      setContests(data);
    } catch (err) {
      setError((err as Error).message ?? "Failed to load contests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const value: ContestContextValue = {
    contests,
    loading,
    error,
    refresh: load,
  };

  return <ContestContext.Provider value={value}>{children}</ContestContext.Provider>;
}

export function useContests() {
  const ctx = useContext(ContestContext);
  if (!ctx) throw new Error("useContests must be used within ContestProvider");
  return ctx;
}

export default ContestProvider;
