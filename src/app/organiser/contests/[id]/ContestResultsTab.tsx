"use client";

import React, { useEffect } from "react";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";

export function ContestResultsTab({ contestId }: { contestId: string }) {
  const { results, resultsLoading, resultsError, loadResults } = useOrganiserWorkspace();

  useEffect(() => {
    void loadResults(contestId);
  }, [contestId, loadResults]);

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
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{results.contest.name}</h2>
        <p className="text-gray-600 mb-4">
          {results.teams.length} team{results.teams.length === 1 ? "" : "s"} participated
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Rank</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Team</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Members</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Class</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-900">Start</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-900">Finish</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-900">Score</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-900">Bonus</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-900">Penalty</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-900">Final</th>
              </tr>
            </thead>
            <tbody>
              {results.teams.map((team, index) => (
                <tr key={team.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                        index === 0
                          ? "bg-yellow-200 text-yellow-900"
                          : index === 1
                            ? "bg-gray-300 text-gray-900"
                            : index === 2
                              ? "bg-orange-200 text-orange-900"
                              : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {index + 1}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-semibold text-gray-900">{team.name}</p>
                      <p className="text-xs text-gray-500 font-mono">{team.id.slice(0, 8)}...</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700">{team.memberNames}</td>
                  <td className="py-3 px-4 text-sm text-gray-700">{team.contestClassName}</td>
                  <td className="py-3 px-4 text-right text-sm">
                    {team.startDT ? new Date(team.startDT).toLocaleTimeString() : "—"}
                  </td>
                  <td className="py-3 px-4 text-right text-sm">
                    {team.finishDT ? new Date(team.finishDT).toLocaleTimeString() : "—"}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-gray-900">{team.score}</td>
                  <td className="py-3 px-4 text-right font-medium text-green-600">+{team.bonus}</td>
                  <td className="py-3 px-4 text-right font-medium text-red-600">-{team.penalty}</td>
                  <td className="py-3 px-4 text-right font-bold text-lg text-blue-600">{team.finalScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
