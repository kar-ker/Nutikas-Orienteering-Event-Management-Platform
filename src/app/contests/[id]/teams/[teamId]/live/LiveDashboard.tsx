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
      {/* Team name at top */}
      <div className="mb-6">
        <h2 className={`text-3xl font-semibold ${colors.text.primary}`}>{activation?.teamName ?? "Team"}</h2>
      </div>

      {/* Two-column layout on desktop: scores/markings on left, camera on right */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(350px,500px)]">
        {/* Left column: scores and markings (desktop only) */}
        <div className="space-y-6 hidden lg:block">
          {/* Scores */}
          <div>
            <h3 className={`font-semibold ${colors.text.primary} mb-3`}>Status</h3>
            {initialLoading ? (
              <div className={`text-sm ${colors.text.primary}`}>Loading live data...</div>
            ) : (
              <div className={`rounded-lg border border-gray-200 bg-white p-4 grid grid-cols-2 gap-3 text-sm`}>
                <div>
                  <div className="text-gray-500 text-xs">Start</div>
                  <div className="font-medium text-gray-900">{activation?.startDT ? new Date(activation.startDT).toLocaleString() : "—"}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs">Score</div>
                  <div className="font-semibold text-gray-900 text-lg">{activation?.score ?? 0}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs">Bonus</div>
                  <div className="font-semibold text-green-700">{activation?.bonus ?? 0}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs">Penalty</div>
                  <div className="font-semibold text-red-700">{activation?.penalty ?? 0}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-gray-500 text-xs">Final score</div>
                  <div className="font-bold text-gray-900 text-2xl">{activation?.finalScore ?? 0}</div>
                </div>
              </div>
            )}
          </div>

          {/* Recent markings (desktop only) */}
          <div>
            <h3 className={`font-semibold ${colors.text.primary} mb-3`}>Recent markings</h3>
            <ul className="space-y-2 max-h-96 overflow-y-auto">
              {activation?.markings && activation.markings.length > 0 ? (
                activation.markings.map((m) => (
                  <li key={m.id} className={`rounded-md border ${colors.card.border} ${colors.card.background} p-3 text-sm ${colors.text.primary}`}>
                    <div className="font-medium">{m.checkPointCPCode}</div>
                    <div className="text-xs text-gray-500 mt-1">{new Date(m.dt).toLocaleString()}</div>
                    <div className="text-xs font-semibold mt-1">Score: {m.score}</div>
                  </li>
                ))
              ) : (
                <p className="text-sm text-gray-500">No markings yet</p>
              )}
            </ul>
          </div>
        </div>

        {/* Right column: camera and scanner */}
        <div className="lg:col-span-1 col-span-full">
          <CheckpointScanner
            userTeamId={userTeamId}
            onSubmitted={async () => {
              await getActivation(userTeamId);
            }}
          />
        </div>
      </div>

      {/* Mobile: Scores and Markings below camera */}
      <div className="mt-6 space-y-6 lg:hidden">
        {/* Scores on mobile */}
        <div>
          <h3 className={`font-semibold ${colors.text.primary} mb-3`}>Status</h3>
          {initialLoading ? (
            <div className={`text-sm ${colors.text.primary}`}>Loading live data...</div>
          ) : (
            <div className={`rounded-lg border border-gray-200 bg-white p-4 grid grid-cols-2 gap-3 text-sm`}>
              <div>
                <div className="text-gray-500 text-xs">Start</div>
                <div className="font-medium text-gray-900">{activation?.startDT ? new Date(activation.startDT).toLocaleString() : "—"}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Score</div>
                <div className="font-semibold text-gray-900 text-lg">{activation?.score ?? 0}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Bonus</div>
                <div className="font-semibold text-green-700">{activation?.bonus ?? 0}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Penalty</div>
                <div className="font-semibold text-red-700">{activation?.penalty ?? 0}</div>
              </div>
              <div className="col-span-2">
                <div className="text-gray-500 text-xs">Final score</div>
                <div className="font-bold text-gray-900 text-2xl">{activation?.finalScore ?? 0}</div>
              </div>
            </div>
          )}
        </div>

        {/* Recent markings on mobile */}
        <div>
          <h3 className={`font-semibold ${colors.text.primary} mb-3`}>Recent markings</h3>
          <ul className="space-y-2">
            {activation?.markings && activation.markings.length > 0 ? (
              activation.markings.map((m) => (
                <li key={m.id} className={`rounded-md border ${colors.card.border} ${colors.card.background} p-3 text-sm ${colors.text.primary}`}>
                  <div className="font-medium">{m.checkPointCPCode}</div>
                  <div className="text-xs text-gray-500 mt-1">{new Date(m.dt).toLocaleString()}</div>
                  <div className="text-xs font-semibold mt-1">Score: {m.score}</div>
                </li>
              ))
            ) : (
              <p className="text-sm text-gray-500">No markings yet</p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
