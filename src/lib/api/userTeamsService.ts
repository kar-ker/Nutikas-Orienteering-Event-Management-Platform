import type { TeamRegistrationRequest, UserTeamActivation, UserTeamListItem } from "@/types/api";
import { requestJson } from "@/lib/api/transport";

function withBearer(jwt?: string): RequestInit["headers"] {
  return jwt ? { Authorization: `Bearer ${jwt}` } : undefined;
}

export async function registerTeam(
  contestId: string,
  body: TeamRegistrationRequest,
  jwt?: string,
): Promise<UserTeamListItem> {
  const init: RequestInit = {
    method: "POST",
    body: JSON.stringify(body),
    headers: withBearer(jwt),
  };

  return requestJson<UserTeamListItem>(`/Contests/${contestId}/teams`, init);
}

export async function listUserTeams(contestId: string, jwt?: string): Promise<UserTeamListItem[]> {
  return requestJson<UserTeamListItem[]>(`/Contests/${contestId}/userteams`, {
    headers: withBearer(jwt),
  });
}

export async function getUserTeamActivation(id: string, jwt?: string): Promise<UserTeamActivation> {
  return requestJson<UserTeamActivation>(`/UserTeams/${id}`, {
    headers: withBearer(jwt),
  });
}

export default { registerTeam, listUserTeams, getUserTeamActivation };
