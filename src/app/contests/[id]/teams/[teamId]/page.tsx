import { RequireAuth } from "@/components/auth/RequireAuth";
import LiveDashboard from "./live/LiveDashboard";
import { colors } from "@/lib/styleConfig";
import { getUserTeamActivation } from "@/lib/api/userTeamsService";

export default async function TeamLivePage({ params }: { params: Promise<{ id: string; teamId: string }> }) {
  const { teamId } = await params;

  let teamName = teamId;

  try {
    const activation = await getUserTeamActivation(teamId);
    if (activation?.teamName) {
      teamName = activation.teamName;
    }
  } catch (e) {
    // ignore and fall back to id
  }

  return (
    <RequireAuth>
      <div className="p-6">
        <LiveDashboard userTeamId={teamId} />
      </div>
    </RequireAuth>
  );
}
