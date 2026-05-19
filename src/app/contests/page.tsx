"use client";

import React from "react";
import { useContests } from "@/context/contests/ContestProvider";
import Link from "next/link";

export default function ContestsPage() {
  const { contests, loading, error } = useContests();

  if (loading) return <div className="p-6">Loading contests…</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Contests</h1>
      <div className="space-y-3">
        {contests && contests.length > 0 ? (
          contests.map((c) => (
            <div key={c.id} className="rounded-xl border bg-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium">{c.name}</h2>
                  <p className="text-sm text-slate-600">Opens: {new Date(c.openFrom).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <Link href={`/contests/${c.id}`} className="text-sm font-semibold text-slate-950 underline">View</Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div>No contests available.</div>
        )}
      </div>
    </div>
  );
}
