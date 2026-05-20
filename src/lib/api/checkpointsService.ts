import type { OrganizerCheckPointDetails } from "@/types/api";
import { requestJson } from "@/lib/api/transport";

export async function getContestCheckPoints(contestId: string, jwt?: string): Promise<OrganizerCheckPointDetails[]> {
  return requestJson<OrganizerCheckPointDetails[]>(`/organiser/contests/${contestId}/check-points`, {
    headers: jwt ? { Authorization: `Bearer ${jwt}` } : undefined,
  });
}

const checkpointsService = { getContestCheckPoints };

export default checkpointsService;