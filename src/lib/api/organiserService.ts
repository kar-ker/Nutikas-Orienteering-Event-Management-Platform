import { authenticatedRequest } from "@/lib/api/client";
import type {
  OrganisationItem,
  OrganiserContestDetails,
  OrganiserContestUpsertRequest,
  OrganiserContestClass,
  OrganiserContestClassUpsertRequest,
  OrganiserCheckpoint,
  OrganiserCheckpointUpsertRequest,
  OrganiserTeamDetails,
  OrganiserTeamUpsertRequest,
  OrganiserUserTeamItem,
  OrganiserAddUserTeamRequest,
  OrganiserMarkingListItem,
  OrganiserMarkingDetails,
  OrganiserMarkingCreateRequest,
  OrganiserMarkingUpdateRequest,
  PagedResponse,
  ContestResults,
} from "@/types/api";

// Organisations
export async function getOrganiserOrganisations(): Promise<OrganisationItem[]> {
  return authenticatedRequest<OrganisationItem[]>("/organiser/organisations");
}

// Contests
export async function getOrganiserContests(): Promise<OrganiserContestDetails[]> {
  return authenticatedRequest<OrganiserContestDetails[]>("/organiser/contests");
}

export async function getOrganiserContest(contestId: string): Promise<OrganiserContestDetails> {
  return authenticatedRequest<OrganiserContestDetails>(`/organiser/contests/${contestId}`);
}

export async function createOrganiserContest(body: OrganiserContestUpsertRequest): Promise<OrganiserContestDetails> {
  return authenticatedRequest<OrganiserContestDetails>("/organiser/contests", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function updateOrganiserContest(contestId: string, body: OrganiserContestUpsertRequest): Promise<OrganiserContestDetails> {
  return authenticatedRequest<OrganiserContestDetails>(`/organiser/contests/${contestId}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function deleteOrganiserContest(contestId: string): Promise<void> {
  return authenticatedRequest<void>(`/organiser/contests/${contestId}`, {
    method: "DELETE",
  });
}

// Classes
export async function getOrganiserContestClasses(contestId: string): Promise<OrganiserContestClass[]> {
  return authenticatedRequest<OrganiserContestClass[]>(`/organiser/contests/${contestId}/contest-classes`);
}

export async function createOrganiserContestClass(
  contestId: string,
  body: OrganiserContestClassUpsertRequest,
): Promise<OrganiserContestClass> {
  return authenticatedRequest<OrganiserContestClass>(`/organiser/contests/${contestId}/contest-classes`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function updateOrganiserContestClass(
  contestId: string,
  classId: string,
  body: OrganiserContestClassUpsertRequest,
): Promise<OrganiserContestClass> {
  return authenticatedRequest<OrganiserContestClass>(`/organiser/contest-classes/${classId}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function deleteOrganiserContestClass(contestId: string, classId: string): Promise<void> {
  return authenticatedRequest<void>(`/organiser/contest-classes/${classId}`, {
    method: "DELETE",
  });
}

// Checkpoints
export async function getOrganiserCheckpoints(contestId: string): Promise<OrganiserCheckpoint[]> {
  return authenticatedRequest<OrganiserCheckpoint[]>(`/organiser/contests/${contestId}/check-points`);
}

export async function createOrganiserCheckpoint(
  contestId: string,
  body: OrganiserCheckpointUpsertRequest,
): Promise<OrganiserCheckpoint> {
  return authenticatedRequest<OrganiserCheckpoint>(`/organiser/contests/${contestId}/check-points`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function updateOrganiserCheckpoint(
  contestId: string,
  checkpointId: string,
  body: OrganiserCheckpointUpsertRequest,
): Promise<OrganiserCheckpoint> {
  return authenticatedRequest<OrganiserCheckpoint>(`/organiser/check-points/${checkpointId}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function deleteOrganiserCheckpoint(contestId: string, checkpointId: string): Promise<void> {
  return authenticatedRequest<void>(`/organiser/check-points/${checkpointId}`, {
    method: "DELETE",
  });
}

// Teams
export async function getOrganiserTeams(contestId: string): Promise<OrganiserTeamDetails[]> {
  return authenticatedRequest<OrganiserTeamDetails[]>(`/organiser/contests/${contestId}/teams`);
}

export async function getOrganiserTeam(teamId: string): Promise<OrganiserTeamDetails> {
  return authenticatedRequest<OrganiserTeamDetails>(`/organiser/teams/${teamId}`);
}

export async function createOrganiserTeam(
  contestId: string,
  body: OrganiserTeamUpsertRequest,
): Promise<OrganiserTeamDetails> {
  return authenticatedRequest<OrganiserTeamDetails>(`/organiser/contests/${contestId}/teams`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function updateOrganiserTeam(teamId: string, body: OrganiserTeamUpsertRequest): Promise<OrganiserTeamDetails> {
  return authenticatedRequest<OrganiserTeamDetails>(`/organiser/teams/${teamId}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function deleteOrganiserTeam(teamId: string): Promise<void> {
  return authenticatedRequest<void>(`/organiser/teams/${teamId}`, {
    method: "DELETE",
  });
}

// Team members (user-teams)
export async function getOrganiserTeamMembers(teamId: string): Promise<OrganiserUserTeamItem[]> {
  return authenticatedRequest<OrganiserUserTeamItem[]>(`/organiser/teams/${teamId}/user-teams`);
}

export async function addOrganiserTeamMember(
  teamId: string,
  body: OrganiserAddUserTeamRequest,
): Promise<OrganiserUserTeamItem> {
  return authenticatedRequest<OrganiserUserTeamItem>(`/organiser/teams/${teamId}/user-teams`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function removeOrganiserTeamMember(userTeamId: string): Promise<void> {
  return authenticatedRequest<void>(`/organiser/user-teams/${userTeamId}`, {
    method: "DELETE",
  });
}

// Markings
export async function getOrganiserMarkings(
  contestId: string,
  teamId?: string,
  page: number = 1,
  pageSize: number = 25,
): Promise<PagedResponse<OrganiserMarkingListItem>> {
  const params = new URLSearchParams();
  params.append("page", page.toString());
  params.append("pageSize", pageSize.toString());
  if (teamId) params.append("teamId", teamId);
  return authenticatedRequest<PagedResponse<OrganiserMarkingListItem>>(
    `/organiser/contests/${contestId}/markings?${params.toString()}`,
  );
}

export async function getOrganiserMarking(markingId: string): Promise<OrganiserMarkingDetails> {
  return authenticatedRequest<OrganiserMarkingDetails>(`/organiser/markings/${markingId}`);
}

export async function createOrganiserMarking(
  contestId: string,
  body: OrganiserMarkingCreateRequest,
): Promise<OrganiserMarkingDetails> {
  return authenticatedRequest<OrganiserMarkingDetails>(`/organiser/contests/${contestId}/markings`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function updateOrganiserMarking(
  markingId: string,
  body: OrganiserMarkingUpdateRequest,
): Promise<OrganiserMarkingDetails> {
  return authenticatedRequest<OrganiserMarkingDetails>(`/organiser/markings/${markingId}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function deleteOrganiserMarking(markingId: string): Promise<void> {
  return authenticatedRequest<void>(`/organiser/markings/${markingId}`, {
    method: "DELETE",
  });
}

// Results
export async function getOrganiserResults(contestId: string): Promise<ContestResults> {
  return authenticatedRequest<ContestResults>(`/organiser/contests/${contestId}/results`);
}

export default {
  getOrganiserOrganisations,
  getOrganiserContests,
  getOrganiserContest,
  createOrganiserContest,
  updateOrganiserContest,
  deleteOrganiserContest,
  getOrganiserContestClasses,
  createOrganiserContestClass,
  updateOrganiserContestClass,
  deleteOrganiserContestClass,
  getOrganiserCheckpoints,
  createOrganiserCheckpoint,
  updateOrganiserCheckpoint,
  deleteOrganiserCheckpoint,
  getOrganiserTeams,
  getOrganiserTeam,
  createOrganiserTeam,
  updateOrganiserTeam,
  deleteOrganiserTeam,
  getOrganiserTeamMembers,
  addOrganiserTeamMember,
  removeOrganiserTeamMember,
  getOrganiserMarkings,
  getOrganiserMarking,
  createOrganiserMarking,
  updateOrganiserMarking,
  deleteOrganiserMarking,
  getOrganiserResults,
};