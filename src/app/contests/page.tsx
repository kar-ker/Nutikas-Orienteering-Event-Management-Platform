"use client";

import React, { useState } from "react";
import { useContests } from "@/context/contests/ContestProvider";
import Link from "next/link";

export default function ContestsPage() {
  const { contests, loading, error } = useContests();
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "open" | "closed">("all");

  // Filter contests based on search and open/closed status
  const now = new Date();
  const filteredContests = (contests || []).filter((contest) => {
    const matchesSearch = contest.name.toLowerCase().includes(searchQuery.toLowerCase());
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

  if (loading) return <div className="p-6">Loading contests…</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold mb-2">Contests</h1>
        <p className="text-slate-600">Browse and join available contests</p>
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
        {filteredContests && filteredContests.length > 0 ? (
          filteredContests.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-300 bg-white p-4 hover:border-slate-400 transition">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-slate-950">{c.name}</h2>
                  <p className="text-sm text-slate-600 mt-1">Opens: {new Date(c.openFrom).toLocaleString()}</p>
                  <p className="text-sm text-slate-600">Closes: {new Date(c.openTo).toLocaleString()}</p>
                </div>
                <div className="text-right ml-4">
                  <Link href={`/contests/${c.id}`} className="text-sm font-semibold px-3 py-1 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors inline-block">View</Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
            No contests found{searchQuery ? " matching your search" : ""}.
          </div>
        )}
      </div>
    </div>
  );
}
