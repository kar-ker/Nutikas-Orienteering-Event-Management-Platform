"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { colors, patterns } from "@/lib/styleConfig";
import type { ContestDetails, ContestResults, ContestResultTeam } from "@/types/api";

type Props = {
  contest: ContestDetails;
  results: ContestResults;
};

function formatDuration(startDT: string | null, finishDT: string | null) {
  if (!startDT || !finishDT) {
    return "—";
  }

  const durationMs = new Date(finishDT).getTime() - new Date(startDT).getTime();
  const totalMinutes = Math.max(0, Math.round(durationMs / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export default function ContestResultsClient({ contest, results }: Props) {
  const [classFilter, setClassFilter] = useState("all");

  const classOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string; orderNr: number }>();

    for (const team of results.teams) {
      if (!map.has(team.contestClassId)) {
        map.set(team.contestClassId, {
          id: team.contestClassId,
          name: team.contestClassName,
          orderNr: team.contestClassOrderNr,
        });
      }
    }

    return Array.from(map.values()).sort((left, right) => left.orderNr - right.orderNr || left.name.localeCompare(right.name));
  }, [results.teams]);

  const filteredTeams = useMemo(() => {
    if (classFilter === "all") {
      return results.teams;
    }

    return results.teams.filter((team) => team.contestClassId === classFilter);
  }, [classFilter, results.teams]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className={`text-sm font-semibold uppercase tracking-[0.22em] ${colors.text.muted}`}>Results</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{contest.name}</h1>
            <p className={`mt-2 text-sm ${colors.text.secondary}`}>Ranking is ordered by contest class, score, and elapsed time.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href={`/contests/${contest.id}`} className={patterns.buttonSecondary}>
              Back to event
            </Link>
          </div>
        </div>

        <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-5 lg:px-8">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setClassFilter("all")} className={classFilter === "all" ? patterns.buttonPrimary : patterns.buttonSecondary}>
              All classes
            </button>
            {classOptions.map((contestClass) => (
              <button
                key={contestClass.id}
                type="button"
                onClick={() => setClassFilter(contestClass.id)}
                className={classFilter === contestClass.id ? patterns.buttonPrimary : patterns.buttonSecondary}
              >
                {contestClass.name}
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 py-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-white">
                <tr className="text-left text-sm font-semibold text-slate-700">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Elapsed</th>
                  <th className="px-4 py-3 text-right">Final score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredTeams.length > 0 ? (
                  filteredTeams.map((team, index) => (
                    <ResultsRow key={team.id} team={team} rank={index + 1} />
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-sm text-slate-600">
                      No teams match the current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResultsRow({ team, rank }: { team: ContestResultTeam; rank: number }) {
  return (
    <tr>
      <td className="px-4 py-4 text-sm font-semibold text-slate-700">{rank}</td>
      <td className="px-4 py-4">
        <div className="font-medium text-slate-950">{team.name}</div>
        <div className="text-sm text-slate-600">{team.memberNames}</div>
      </td>
      <td className="px-4 py-4 text-sm text-slate-700">{team.contestClassName}</td>
      <td className="px-4 py-4 text-sm text-slate-700">{formatDuration(team.startDT, team.finishDT)}</td>
      <td className="px-4 py-4 text-right text-sm font-semibold text-slate-950">{team.finalScore}</td>
    </tr>
  );
}