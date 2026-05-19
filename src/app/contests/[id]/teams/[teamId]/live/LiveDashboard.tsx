"use client";

import React, { useEffect, useState, useRef } from "react";
import { useUserTeams } from "@/context/userTeams/UserTeamProvider";
import { getUserTeamActivation } from "@/lib/api/userTeamsService";
import { colors } from "@/lib/styleConfig";

export default function LiveDashboard({ userTeamId }: { userTeamId: string }) {
  const [activation, setActivation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<number | null>(null);

  async function loadOnce() {
    setLoading(true);
    setError(null);
    try {
      const data = await getUserTeamActivation(userTeamId);
      setActivation(data);
    } catch (err) {
      setError((err as Error).message ?? "Failed to load activation");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    loadOnce();

    function schedule() {
      pollingRef.current = window.setTimeout(async () => {
        if (!mounted) return;
        await loadOnce();
        schedule();
      }, 3000);
    }

    schedule();

    return () => {
      mounted = false;
      if (pollingRef.current) window.clearTimeout(pollingRef.current);
    };
  }, [userTeamId]);

  if (loading) return <div className={`p-6 ${colors.text.primary}`}>Loading...</div>;
  if (error) return <div className={`p-6 ${colors.alert.error.text}`}>{error}</div>;

  return (
    <div className="p-6">
      <h2 className={`text-xl font-semibold ${colors.text.primary}`}>Live dashboard — {activation?.teamName}</h2>
      <div className={`mt-4 ${colors.text.primary}`}>
        <div>Score: {activation?.score}</div>
        <div>FinalScore: {activation?.finalScore}</div>
        <div>Start: {activation?.startDT ?? "—"}</div>
        <div>Finish: {activation?.finishDT ?? "—"}</div>
      </div>

      <div className="mt-4">
        <h3 className={`font-medium ${colors.text.primary}`}>Recent markings</h3>
        <ul className="mt-2 space-y-2">
          {activation?.markings?.map((m: any) => (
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
