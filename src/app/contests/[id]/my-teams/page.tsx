"use client";

import React, { useEffect } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { useUserTeams } from "@/context/userTeams/UserTeamProvider";
import { useRouter, usePathname } from "next/navigation";
import { colors } from "@/lib/styleConfig";

function MyTeamsPageClient({ contestId }: { contestId: string }) {
  const { teams, loading, error, loadTeams } = useUserTeams();

  useEffect(() => {
    loadTeams(contestId);
  }, [contestId, loadTeams]);

  return (
    <div className="p-6">
      <h1 className={`text-2xl font-semibold mb-4 ${colors.text.primary}`}>My teams</h1>
      {loading ? (
        <div className={colors.text.primary}>Loading…</div>
      ) : error ? (
        <div className={colors.alert.error.text}>{error}</div>
      ) : teams && teams.length > 0 ? (
        <ul className="space-y-3">
          {teams.map((t) => (
            <li key={t.id} className={`rounded-md border ${colors.card.border} ${colors.card.background} p-4 ${colors.text.primary}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{t.teamName}</div>
                  <div className="text-sm">{t.memberNames}</div>
                </div>
                <div>
                  <a href={`/contests/${contestId}/teams/${t.id}`} className="text-sm font-semibold underline">Open</a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className={colors.text.primary}>No teams registered yet.</div>
      )}
    </div>
  );
}

export default async function MyTeamsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireAuth>
      <MyTeamsPageClient contestId={id} />
    </RequireAuth>
  );
}
