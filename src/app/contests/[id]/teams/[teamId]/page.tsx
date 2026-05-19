import React from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import LiveDashboard from "./live/LiveDashboard";
import { colors } from "@/lib/styleConfig";

export default async function TeamPage({ params }: { params: Promise<{ id: string; teamId: string }> }) {
  const { teamId } = await params;

  return (
    <RequireAuth>
      <div className="p-6">
        <h1 className={`text-2xl font-semibold mb-4 ${colors.text.primary}`}>Team {teamId}</h1>
        <LiveDashboard userTeamId={teamId} />
      </div>
    </RequireAuth>
  );
}
