"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { registerTeam } from "@/lib/api/userTeamsService";
import { colors, patterns } from "@/lib/styleConfig";
import type { ContestDetails } from "@/types/api";

export default function RegisterForm({ contest }: { contest: ContestDetails }) {
  const router = useRouter();
  const { session } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const teamName = String(fd.get("teamName") ?? "").trim();
    const teamMembers = String(fd.get("teamMembers") ?? "").trim();
    const contestClassId = String(fd.get("contestClassId") ?? "").trim();

    if (!teamName || !teamMembers || !contestClassId) {
      setError("All fields are required.");
      return;
    }

    try {
      setIsSubmitting(true);
      const body = { teamName, teamMembers, contestClassId };
      const result = await registerTeam(contest.id, body, session?.token);

      // Persist userTeamId for client resume
      try {
        window.localStorage.setItem(`userteam:${contest.id}`, result.id);
      } catch {}

      router.replace(`/contests/${contest.id}`);
    } catch (err) {
      setError((err as Error).message ?? "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4 max-w-lg" onSubmit={handleSubmit}>
      <div>
        <label className={patterns.label}>Team name</label>
        <input name="teamName" className={patterns.input} />
      </div>

      <div>
        <label className={patterns.label}>Team members (semicolon separated)</label>
        <input name="teamMembers" className={patterns.input} />
      </div>

      <div>
        <label className={patterns.label}>Class</label>
        <select name="contestClassId" className={patterns.input}>
          <option value="">Select class</option>
          {contest.contestClasses.map((c) => (
            <option key={c.id} value={c.id}> {c.name} </option>
          ))}
        </select>
      </div>

      {error ? <div className={`text-sm ${colors.alert.error.text}`}>{error}</div> : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className={patterns.buttonPrimary}
      >
        {isSubmitting ? "Registering…" : "Register team"}
      </button>
    </form>
  );
}
