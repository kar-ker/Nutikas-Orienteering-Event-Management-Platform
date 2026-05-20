import type { MarkingRequest, MarkingResponse } from "@/types/api";
import { requestJson } from "@/lib/api/transport";

// In-flight dedupe map to avoid issuing duplicate POSTs for the same
// userTeamId+checkPointId while a request is already running.
const inFlightSubmissions = new Map<string, Promise<MarkingResponse>>();

export async function postMarking(body: MarkingRequest, jwt?: string): Promise<MarkingResponse> {
  const key = `${body.userTeamId}:${body.checkPointId}`;

  if (inFlightSubmissions.has(key)) {
    return inFlightSubmissions.get(key)!;
  }

  const promise = requestJson<MarkingResponse>(`/Markings`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: jwt ? { Authorization: `Bearer ${jwt}` } : undefined,
  }).finally(() => {
    inFlightSubmissions.delete(key);
  });

  inFlightSubmissions.set(key, promise);
  return promise;
}

export default { postMarking };
