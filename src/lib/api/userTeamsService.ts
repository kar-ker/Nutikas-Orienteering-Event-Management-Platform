import type { UserTeamListItem, UserTeamActivation } from "@/types/api";
import { requestJson } from "@/lib/api/transport";

export async function registerTeam(contestId: string, body: unknown, jwt?: string): Promise<UserTeamListItem> {
  const init: RequestInit = {
    method: "POST",
    body: JSON.stringify(body),
  };

  if (jwt) {
    init.headers = { Authorization: `Bearer ${jwt}` };
  }

  return requestJson<UserTeamListItem>(`/Contests/${contestId}/teams`, init);
}

export async function listUserTeams(contestId: string): Promise<UserTeamListItem[]> {
  return requestJson<UserTeamListItem[]>(`/Contests/${contestId}/userteams`);
}

export async function getUserTeamActivation(id: string): Promise<UserTeamActivation> {
  return requestJson<UserTeamActivation>(`/UserTeams/${id}`);
}

export default { registerTeam, listUserTeams, getUserTeamActivation };
