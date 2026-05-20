"use client";

import React, { useCallback, useEffect, useState, useRef } from "react";
import { useUserTeams } from "@/context/userTeams/UserTeamProvider";
import { colors } from "@/lib/styleConfig";

export default function LiveDashboard({ userTeamId }: { userTeamId: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<number | null>(null);
  const [checkPointId, setCheckPointId] = useState("");
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const { activation, getActivation, submitMarking, submittingMarking, markingResponse } = useUserTeams();

  const loadOnce = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await getActivation(userTeamId);
    } catch (err) {
      setError((err as Error).message ?? "Failed to load activation");
    } finally {
      setLoading(false);
    }
  }, [getActivation, userTeamId]);

  useEffect(() => {
    let mounted = true;
    const initialTimeout = window.setTimeout(() => {
      if (mounted) {
        void loadOnce();
      }
    }, 0);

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
      window.clearTimeout(initialTimeout);
      if (pollingRef.current) window.clearTimeout(pollingRef.current);
    };
  }, [loadOnce]);

  async function handleSubmitMarking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await submitMarking({
        checkPointId: checkPointId.trim(),
        userTeamId,
        lat: lat.trim() || null,
        lon: lon.trim() || null,
        dt: new Date().toISOString(),
      });
      setCheckPointId("");
      setLat("");
      setLon("");
      await getActivation(userTeamId);
    } catch (err) {
      setError((err as Error).message ?? "Failed to submit marking");
    }
  }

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

      <form className="mt-6 grid gap-3 rounded-xl border p-4" onSubmit={handleSubmitMarking}>
        <div className="text-sm font-medium">Manual checkpoint entry</div>
        <input
          value={checkPointId}
          onChange={(event) => setCheckPointId(event.target.value)}
          placeholder="Checkpoint QR payload"
          className="rounded-md border px-3 py-2 text-sm"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={lat}
            onChange={(event) => setLat(event.target.value)}
            placeholder="Latitude"
            className="rounded-md border px-3 py-2 text-sm"
          />
          <input
            value={lon}
            onChange={(event) => setLon(event.target.value)}
            placeholder="Longitude"
            className="rounded-md border px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submittingMarking || !checkPointId.trim()}
          className="rounded-md border px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {submittingMarking ? "Submitting..." : "Submit scan"}
        </button>
        {markingResponse ? (
          <div className="text-sm">
            {markingResponse.message ?? (markingResponse.statusOk ? "Checkpoint recorded" : "Checkpoint rejected")}
          </div>
        ) : null}
      </form>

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
