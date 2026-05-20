"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import CheckpointScanner from "./CheckpointScanner";
import { useUserTeamLive } from "@/context/userTeams/UserTeamLiveProvider";
import { colors } from "@/lib/styleConfig";

export default function LiveDashboard({ userTeamId }: { userTeamId: string }) {
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<number | null>(null);
  const { activation, getActivation } = useUserTeamLive();

  const loadOnce = useCallback(async (isInitialLoad = false) => {
    if (isInitialLoad) {
      setInitialLoading(true);
    }

    setError(null);

    try {
      await getActivation(userTeamId);
    } catch (err) {
      setError((err as Error).message ?? "Failed to load activation");
    } finally {
      if (isInitialLoad) {
        setInitialLoading(false);
      }
    }
  }, [getActivation, userTeamId]);

  useEffect(() => {
    let mounted = true;
    const initialTimeout = window.setTimeout(() => {
      if (mounted) {
        void loadOnce(true);
      }
    }, 0);

    function schedule() {
      pollingRef.current = window.setTimeout(async () => {
        if (!mounted) return;
        await loadOnce(false);
        schedule();
      }, 3000);
    }

    schedule();

    return () => {
      mounted = false;
      window.clearTimeout(initialTimeout);
      if (pollingRef.current) window.clearTimeout(pollingRef.current);
    };
  }, [loadOnce]);

  if (error) return <div className={`p-6 ${colors.alert.error.text}`}>{error}</div>;

  return (
    <div className="p-6">
      <h2 className={`text-xl font-semibold ${colors.text.primary}`}>Live dashboard — {activation?.teamName}</h2>
      {initialLoading ? <div className={`mt-4 ${colors.text.primary}`}>Loading live data...</div> : null}
      <div className={`mt-4 ${colors.text.primary}`}>
        <div>Score: {activation?.score}</div>
        <div>FinalScore: {activation?.finalScore}</div>
        <div>Start: {activation?.startDT ?? "—"}</div>
        <div>Finish: {activation?.finishDT ?? "—"}</div>
      </div>

      <CheckpointScanner
        userTeamId={userTeamId}
        onSubmitted={async () => {
          await getActivation(userTeamId);
        }}
      />

      <div className="mt-4">
        <h3 className={`font-medium ${colors.text.primary}`}>Recent markings</h3>
        <ul className="mt-2 space-y-2">
          {activation?.markings?.map((m) => (
            <li key={m.id} className={`rounded-md border ${colors.card.border} ${colors.card.background} p-2 ${colors.text.primary}`}>
              <div className="text-sm">{m.checkPointCPCode} — {new Date(m.dt).toLocaleString()}</div>
              <div className="text-xs">Score: {m.score}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
