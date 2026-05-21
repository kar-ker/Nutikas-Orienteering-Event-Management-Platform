"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { colors, patterns } from "@/lib/styleConfig";
import type { ContestDetails, ContestResults, ContestResultTeam } from "@/types/api";
import { sortContestResultTeams } from "@/lib/results";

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
  const [expandedTeams, setExpandedTeams] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setExpandedTeams({});
  }, [results.teams]);

  const orderedTeams = useMemo(() => [...results.teams].sort(sortContestResultTeams), [results.teams]);

  const toggleTeam = (teamId: string) => {
    setExpandedTeams((prev) => ({
      ...prev,
      [teamId]: !prev[teamId],
    }));
  };

  function formatElapsedTime(startDT: string | null, finishDT: string | null) {
    if (!startDT || !finishDT) {
      return "—";
    }

    const elapsedMs = Math.max(0, new Date(finishDT).getTime() - new Date(startDT).getTime());
    const totalSeconds = elapsedMs / 1000;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const tenths = Math.floor((elapsedMs % 1000) / 100);

    const timePart = [minutes.toString().padStart(2, "0"), seconds.toString().padStart(2, "0")].join(":");
    const prefix = hours > 0 ? `${hours.toString().padStart(2, "0")}:` : "";

    return `${prefix}${timePart}.${tenths}`;
  }

  function formatClock(value: string | null) {
    if (!value) {
      return "—";
    }

    return new Date(value).toLocaleString();
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className={`text-sm font-semibold uppercase tracking-[0.22em] ${colors.text.muted}`}>Results</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{contest.name}</h1>
            <p className={`mt-2 text-sm ${colors.text.secondary}`}>
              Ranking is ordered by final score, then elapsed time when results are tied.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href={`/contests/${contest.id}`} className={patterns.buttonSecondary}>
              Back to event
            </Link>
          </div>
        </div>

        <div className="px-6 py-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-100">
                <tr className="text-left text-sm font-semibold text-slate-700">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3 text-right">Time</th>
                  <th className="px-4 py-3 text-right">Score</th>
                  <th className="px-4 py-3 text-right">Bonus</th>
                  <th className="px-4 py-3 text-right">Penalty</th>
                  <th className="px-4 py-3 text-right">Final</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {orderedTeams.length > 0 ? (
                  orderedTeams.map((team, index) => {
                    const isExpanded = expandedTeams[team.id] ?? false;

                    return (
                      <React.Fragment key={team.id}>
                        <tr className="hover:bg-slate-50">
                          <td className="px-4 py-4 text-sm font-semibold text-slate-700">{index + 1}</td>
                          <td className="px-4 py-4">
                            <button
                              type="button"
                              onClick={() => toggleTeam(team.id)}
                              className="text-left font-medium text-slate-950 hover:text-blue-700"
                              aria-expanded={isExpanded}
                              aria-controls={`contest-team-details-${team.id}`}
                            >
                              {team.name}
                            </button>
                            <div className="text-sm text-slate-600">{team.memberNames}</div>
                            <div className="text-xs text-slate-500">{team.contestClassName}</div>
                          </td>
                          <td className="px-4 py-4 text-right text-sm text-slate-700">{formatElapsedTime(team.startDT, team.finishDT)}</td>
                          <td className="px-4 py-4 text-right text-sm text-slate-700">{team.score}</td>
                          <td className="px-4 py-4 text-right text-sm text-emerald-700">{team.bonus}</td>
                          <td className="px-4 py-4 text-right text-sm text-rose-700">{team.penalty}</td>
                          <td className="px-4 py-4 text-right text-base font-bold text-slate-950">{team.finalScore}</td>
                        </tr>
                        <tr id={`contest-team-details-${team.id}`} className={isExpanded ? "bg-slate-50" : "hidden"}>
                          <td colSpan={7} className="px-4 py-4 text-sm text-slate-700">
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                              <div>
                                <div className="font-semibold text-slate-950">Members</div>
                                <div>{team.memberNames}</div>
                              </div>
                              <div>
                                <div className="font-semibold text-slate-950">Class</div>
                                <div>{team.contestClassName}</div>
                              </div>
                              <div>
                                <div className="font-semibold text-slate-950">Starting time</div>
                                <div>{formatClock(team.startDT)}</div>
                              </div>
                              <div>
                                <div className="font-semibold text-slate-950">Finish time</div>
                                <div>{formatClock(team.finishDT)}</div>
                              </div>
                            </div>
                            <div className="mt-3 text-slate-600">Elapsed: {formatElapsedTime(team.startDT, team.finishDT)}</div>
                          </td>
                        </tr>
                      </React.Fragment>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-sm text-slate-600">
                      No teams have results yet.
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