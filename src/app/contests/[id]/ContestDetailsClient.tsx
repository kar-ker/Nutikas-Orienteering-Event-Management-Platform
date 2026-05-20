"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useUserTeams } from "@/context/userTeams/UserTeamProvider";
import { colors, patterns } from "@/lib/styleConfig";
import type { ContestDetails, UserTeamListItem } from "@/types/api";
import RegisterForm from "./register/RegisterForm";

type Props = {
  contest: ContestDetails;
};

function formatDateTime(value: string) {
  return new Date(value).toLocaleString();
}

function getTeamStatus(team: UserTeamListItem) {
  if (team.finishDT) {
    return { label: "Finished", className: colors.status.past.badge };
  }

  if (team.startDT) {
    return { label: "In progress", className: colors.status.ongoing.badge };
  }

  return { label: "Registered", className: colors.status.upcoming.badge };
}

export default function ContestDetailsClient({ contest }: Props) {
  const { status: authStatus } = useAuth();
  const { teams, loading, error, loadTeams } = useUserTeams();
  const [showRegistration, setShowRegistration] = useState(false);
  const [resumeUserTeamId, setResumeUserTeamId] = useState<string | null>(null);
  const canViewResults = new Date(contest.openFrom) <= new Date();

  useEffect(() => {
    if (authStatus === "authenticated") {
      void loadTeams(contest.id);
    }
  }, [authStatus, contest.id, loadTeams]);

  useEffect(() => {
    try {
      const storedUserTeamId = window.localStorage.getItem(`userteam:${contest.id}`);
      setResumeUserTeamId(storedUserTeamId && storedUserTeamId.length > 0 ? storedUserTeamId : null);
    } catch {
      setResumeUserTeamId(null);
    }
  }, [contest.id]);

  const resumeTeam = teams?.find((team) => team.id === resumeUserTeamId) ?? null;

  const isAuthenticated = authStatus === "authenticated";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-6 border-b border-slate-200 px-6 py-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
          <div className="space-y-3">
            <p className={`text-sm font-semibold uppercase tracking-[0.22em] ${colors.text.muted}`}>Event</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{contest.name}</h1>
            <div className="flex flex-wrap gap-3 text-sm text-slate-600">
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
                Open from {formatDateTime(contest.openFrom)}
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
                Open until {formatDateTime(contest.openTo)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {resumeUserTeamId ? (
              <Link href={`/contests/${contest.id}/teams/${resumeUserTeamId}`} className={patterns.buttonPrimary}>
                Resume live dashboard
              </Link>
            ) : null}
            <button
              type="button"
              aria-expanded={showRegistration}
              aria-controls="contest-registration-panel"
              onClick={() => setShowRegistration((current) => !current)}
              className={patterns.buttonSecondary}
            >
              Register...
            </button>
            {canViewResults ? (
              <Link href={`/contests/${contest.id}/results`} className={patterns.buttonSecondary}>
                Results
              </Link>
            ) : null}
            <Link href={`/contests/${contest.id}/map`} className={patterns.buttonSecondary}>
              Map
            </Link>
            <Link href={`/contests/${contest.id}/my-teams`} className={patterns.buttonSecondary}>
              My teams
            </Link>
          </div>
        </div>

        <div
          id="contest-registration-panel"
          className={`border-b border-slate-200 bg-slate-50/80 px-6 py-6 transition-all duration-200 ${showRegistration ? "block" : "hidden"}`}
        >
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-slate-950">Enter event</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Register a team for this contest and keep the entry available from the same page.
                </p>
              </div>

              {resumeTeam ? (
                <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  Continue where you left off with {resumeTeam.teamName}.
                </div>
              ) : null}

              {isAuthenticated ? (
                <RegisterForm contest={contest} />
              ) : (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  Sign in to register a team for this event.
                  <div className="mt-3">
                    <Link href={`/login?next=${encodeURIComponent(`/contests/${contest.id}`)}`} className="font-semibold underline underline-offset-4">
                      Go to login
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-slate-950">Contest classes</h3>
              <div className="mt-4 space-y-3">
                {contest.contestClasses.map((contestClass) => (
                  <div key={contestClass.id} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-medium text-slate-950">{contestClass.name}</div>
                        <div className="text-sm text-slate-600">Duration: {Math.floor(contestClass.duration / 60)} min</div>
                      </div>
                      {contestClass.maxDuration ? (
                        <div className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                          Max {Math.floor(contestClass.maxDuration / 60)} min
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}
                {contest.contestClasses.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                    No classes are available for this contest.
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
              Your teams
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-white">
                  <tr className="text-left text-sm font-semibold text-slate-700">
                    <th className="px-4 py-3">Team</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {!isAuthenticated ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-sm text-slate-600">
                        Sign in to load your teams for this contest.
                      </td>
                    </tr>
                  ) : loading ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-sm text-slate-600">
                        Loading teams...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={3} className={`px-4 py-6 text-sm ${colors.alert.error.text}`}>
                        {error}
                      </td>
                    </tr>
                  ) : teams && teams.length > 0 ? (
                    teams.map((team) => {
                      const status = getTeamStatus(team);

                      return (
                        <tr key={team.id} className="align-top">
                          <td className="px-4 py-4">
                            <div className="font-medium text-slate-950">{team.teamName}</div>
                            <div className="mt-1 text-sm text-slate-600">{team.memberNames}</div>
                            <div className="mt-1 text-xs text-slate-500">Class: {team.contestClassName}</div>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <Link href={`/contests/${contest.id}/teams/${team.id}`} className="text-sm font-semibold text-slate-950 underline underline-offset-4">
                              Open
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-sm text-slate-600">
                        No teams registered yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}