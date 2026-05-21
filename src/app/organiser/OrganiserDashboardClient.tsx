"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";
import { colors, patterns } from "@/lib/styleConfig";

function formatDateTime(value: string) {
  return new Date(value).toLocaleString();
}

export default function OrganiserDashboardClient() {
  const { status } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "open" | "closed">("all");
  const {
    organisations,
    contests,
    selectedOrganisationId,
    selectedContestId,
    loading,
    error,
    refresh,
    selectOrganisation,
    selectContest,
  } = useOrganiserWorkspace();

  if (status !== "authenticated") {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className={`rounded-3xl border ${colors.alert.warning.border} ${colors.alert.warning.background} p-6 ${colors.alert.warning.text}`}>
          <h1 className="text-2xl font-semibold text-slate-950">Organiser workspace</h1>
          <p className="mt-2 text-sm">
            Sign in with an organiser account to manage contests, classes, checkpoints, teams, and results.
          </p>
          <div className="mt-4">
            <Link href="/login?next=/organiser" className={patterns.buttonPrimary}>
              Go to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const selectedOrganisation = organisations.find((organisation) => organisation.id === selectedOrganisationId) ?? organisations[0] ?? null;
  const contestsForOrganisation = selectedOrganisation
    ? contests.filter((contest) => contest.organisationId === selectedOrganisation.id)
    : contests;
  
  // Filter contests based on search and open/closed status
  const now = new Date();
  const filteredContests = contestsForOrganisation.filter((contest) => {
    const matchesSearch = (contest.name ?? "").toLowerCase().includes(searchQuery.toLowerCase());
    const openTo = new Date(contest.openTo);
    const openFrom = new Date(contest.openFrom);
    
    let matchesFilter = true;
    if (filter === "open") {
      matchesFilter = openFrom <= now && now < openTo;
    } else if (filter === "closed") {
      matchesFilter = now >= openTo;
    }
    
    return matchesSearch && matchesFilter;
  });
  
  const selectedContest = contests.find((contest) => contest.id === selectedContestId) ?? contestsForOrganisation[0] ?? null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-slate-300 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4 border-b border-slate-300 px-6 py-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
          <div className="space-y-3">
            <p className={`text-sm font-semibold uppercase tracking-[0.22em] ${colors.text.muted}`}>Organiser</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Event workspace</h1>
            <p className={`max-w-2xl text-sm ${colors.text.secondary}`}>
              Create contests, define classes and checkpoints, print QR codes, manage teams, and review results from one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => void refresh()} className={patterns.buttonSecondary} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        <div className="grid gap-0 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="border-b border-slate-300 bg-slate-50/80 p-6 lg:border-b-0 lg:border-r lg:border-slate-300">
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Organisations</h2>
            <div className="mt-4 space-y-2">
              {organisations.length > 0 ? (
                organisations.map((organisation) => {
                  const active = organisation.id === selectedOrganisation?.id;

                  return (
                    <button
                      key={organisation.id}
                      type="button"
                      onClick={() => selectOrganisation(organisation.id)}
                      className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                        active
                          ? "border-slate-950 bg-slate-950 text-white"
                          : "border-slate-300 bg-white text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      <div className="font-medium">{organisation.organisationName ?? "Unnamed organisation"}</div>
                      <div className={`mt-1 text-xs ${active ? "text-slate-200" : "text-slate-500"}`}>{organisation.id}</div>
                    </button>
                  );
                })
              ) : loading ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-6 text-sm text-slate-500">
                  Loading organisations...
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-6 text-sm text-slate-500">
                  No organiser organisations found.
                </div>
              )}
            </div>
          </aside>

          <section className="p-6 lg:p-8">
            {error ? (
              <div className={`mb-6 rounded-2xl border ${colors.alert.error.border} ${colors.alert.error.background} p-4 ${colors.alert.error.text}`}>
                {error}
              </div>
            ) : null}

            <div className="flex flex-col gap-4 border-b border-slate-300 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-950">
                  {selectedOrganisation?.organisationName ?? "Choose an organisation"}
                </h2>
                <p className={`mt-1 text-sm ${colors.text.secondary}`}>
                  {filteredContests.length} of {contestsForOrganisation.length} contest{contestsForOrganisation.length === 1 ? "" : "s"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Contests" value={contestsForOrganisation.length} />
                <StatCard label="Visible orgs" value={organisations.length} />
                <StatCard label="Selected contest" value={selectedContest ? 1 : 0} />
                <StatCard label="Ready" value={organisations.length > 0 ? 1 : 0} />
              </div>
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
              <div>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold text-slate-950">Contests</h3>
                  <Link
                    href="/organiser/contests/new"
                    className="text-sm font-semibold px-3 py-1 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  >
                    + New Contest
                  </Link>
                </div>

                {/* Search and Filter Controls */}
                <div className="mb-6 space-y-3">
                  <div>
                    <input
                      type="text"
                      placeholder="Search contests by name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm placeholder-slate-500 focus:border-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-950/20"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setFilter("all")}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        filter === "all"
                          ? "bg-slate-950 text-white"
                          : "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilter("open")}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        filter === "open"
                          ? "bg-green-600 text-white"
                          : "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilter("closed")}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        filter === "closed"
                          ? "bg-red-600 text-white"
                          : "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      Closed
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredContests.length > 0 ? (
                    filteredContests
                      .slice()
                      .sort((left, right) => new Date(right.openTo).getTime() - new Date(left.openTo).getTime())
                      .map((contest) => {
                        const active = contest.id === selectedContest?.id;

                        return (
                          <div
                            key={contest.id}
                            className={`w-full rounded-3xl border p-5 text-left transition ${
                              active
                                ? "border-slate-950 bg-slate-950 text-white"
                                : "border-slate-300 bg-white text-slate-900 hover:border-slate-400 hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                              <button
                                type="button"
                                onClick={() => selectContest(contest.id)}
                                className="flex-1 text-left"
                              >
                                <h4 className="text-xl font-semibold">{contest.name}</h4>
                                <div className={`mt-2 text-sm ${active ? "text-slate-200" : "text-slate-600"}`}>
                                  Open from {formatDateTime(contest.openFrom)} to {formatDateTime(contest.openTo)}
                                </div>
                              </button>

                              <div className="flex flex-col gap-2 sm:items-end">
                                <div className={`rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-white/10 text-white" : "bg-slate-100 text-slate-700"}`}>
                                  Bonus {contest.bonusPerMarking}
                                </div>
                                <Link
                                  href={`/organiser/contests/${contest.id}`}
                                  className={`text-xs font-semibold px-3 py-1 rounded-full transition ${
                                    active
                                      ? "bg-white/20 text-white hover:bg-white/30"
                                      : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                  }`}
                                >
                                  Manage
                                </Link>
                              </div>
                            </div>

                            <div className={`mt-4 grid gap-3 text-sm sm:grid-cols-2 ${active ? "text-slate-200" : "text-slate-700"}`}>
                              <span>Visible from {formatDateTime(contest.visibleFrom)}</span>
                              <span>Organisation: {contest.organisationName ?? "—"}</span>
                            </div>
                          </div>
                        );
                      })
                  ) : loading ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                      Loading contests...
                    </div>
                  ) : (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                      No contests found{searchQuery ? " matching your search" : ""}.
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-3xl border border-slate-300 bg-slate-50/80 p-5">
                  <h3 className="text-lg font-semibold text-slate-950">Selected contest</h3>
                  {selectedContest ? (
                    <div className="mt-4 space-y-3 text-sm text-slate-700">
                      <div className="text-xl font-semibold text-slate-950">{selectedContest.name}</div>
                      <div>Contest id: {selectedContest.id}</div>
                      <div>Organisation: {selectedContest.organisationName ?? "—"}</div>
                      <div>Visible from: {formatDateTime(selectedContest.visibleFrom)}</div>
                      <div>Open from: {formatDateTime(selectedContest.openFrom)}</div>
                      <div>Open to: {formatDateTime(selectedContest.openTo)}</div>
                      <div>Bonus per marking: {selectedContest.bonusPerMarking}</div>
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-slate-600">Select a contest to inspect it.</p>
                  )}
                </div>


              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-center">
      <div className="text-lg font-semibold text-slate-950">{value}</div>
      <div className="text-xs uppercase tracking-[0.16em] text-slate-500">{label}</div>
    </div>
  );
}