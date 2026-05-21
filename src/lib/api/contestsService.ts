import type { ContestListItem, ContestDetails, ContestResults } from "@/types/api";
import { requestJson } from "@/lib/api/transport";

const BASE = "/contests";

export async function getContests(): Promise<ContestListItem[]> {
  return requestJson<ContestListItem[]>(`${BASE}`);
}

export async function getContest(contestId: string): Promise<ContestDetails> {
  return requestJson<ContestDetails>(`${BASE}/${contestId}`);
}

export async function getContestResults(contestId: string): Promise<ContestResults> {
  return requestJson<ContestResults>(`${BASE}/${contestId}/results`);
}

export default { getContests, getContest, getContestResults };
