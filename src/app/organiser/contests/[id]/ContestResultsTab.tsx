"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";
import { sortContestResultTeams } from "@/lib/results";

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

export function ContestResultsTab({ contestId }: { contestId: string }) {
  const { results, resultsLoading, resultsError, loadResults } = useOrganiserWorkspace();
  const [expandedTeams, setExpandedTeams] = useState<Record<string, boolean>>({});

  useEffect(() => {
    void loadResults(contestId);
  }, [contestId, loadResults]);

  const orderedTeams = useMemo(() => {
    return [...(results?.teams ?? [])].sort(sortContestResultTeams);
  }, [results?.teams]);

  const toggleTeam = (teamId: string) => {
    setExpandedTeams((prev) => ({
      ...prev,
      [teamId]: !prev[teamId],
    }));
  };

  if (resultsLoading) {
    return <div className="text-center py-8 text-gray-500">Loading results...</div>;
  }

  if (resultsError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {resultsError}
      </div>
    );
  }

  if (!results || !results.teams || results.teams.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
        No results available yet. Contest may not be closed or no markings recorded.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">Results</p>
        <h2 className="mt-1 text-2xl font-bold text-gray-900">{results.contest.name}</h2>
        <p className="mt-2 text-sm text-gray-600">
          Ranked by final score, with expandable team details below.
        </p>
        <p className="mt-3 text-sm text-gray-500">
          {orderedTeams.length} team{orderedTeams.length === 1 ? "" : "s"} in the standings.
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr className="text-left text-sm font-semibold text-gray-700">
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Team</th>
              <th className="px-4 py-3 text-right">Time</th>
              <th className="px-4 py-3 text-right">Score</th>
              <th className="px-4 py-3 text-right">Bonus</th>
              <th className="px-4 py-3 text-right">Penalty</th>
              <th className="px-4 py-3 text-right">Final</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {orderedTeams.map((team, index) => {
              const isExpanded = expandedTeams[team.id] ?? false;

              return (
                <React.Fragment key={team.id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-4 py-4 text-sm font-semibold text-gray-700">{index + 1}</td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => toggleTeam(team.id)}
                        className="text-left font-medium text-gray-900 hover:text-blue-700"
                        aria-expanded={isExpanded}
                        aria-controls={`team-details-${team.id}`}
                      >
                        {team.name}
                      </button>
                      <div className="text-sm text-gray-500">{team.contestClassName}</div>
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-gray-700">{formatElapsedTime(team.startDT, team.finishDT)}</td>
                    <td className="px-4 py-4 text-right text-sm text-gray-700">{team.score}</td>
                    <td className="px-4 py-4 text-right text-sm text-green-700">{team.bonus}</td>
                    <td className="px-4 py-4 text-right text-sm text-red-700">{team.penalty}</td>
                    <td className="px-4 py-4 text-right text-base font-bold text-gray-900">{team.finalScore}</td>
                  </tr>
                  <tr id={`team-details-${team.id}`} className={isExpanded ? "bg-gray-50" : "hidden"}>
                    <td colSpan={7} className="px-4 py-4 text-sm text-gray-700">
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <div className="font-semibold text-gray-900">Members</div>
                          <div>{team.memberNames}</div>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">Class</div>
                          <div>{team.contestClassName}</div>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">Starting time</div>
                          <div>{formatClock(team.startDT)}</div>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">Finish time</div>
                          <div>{formatClock(team.finishDT)}</div>
                        </div>
                      </div>
                      <div className="mt-3 text-gray-600">Elapsed: {formatElapsedTime(team.startDT, team.finishDT)}</div>
                    </td>
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
