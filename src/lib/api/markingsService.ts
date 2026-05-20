import type { MarkingRequest, MarkingResponse } from "@/types/api";
import { requestJson } from "@/lib/api/transport";

export async function postMarking(body: MarkingRequest, jwt?: string): Promise<MarkingResponse> {
  return requestJson<MarkingResponse>(`/Markings`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: jwt ? { Authorization: `Bearer ${jwt}` } : undefined,
  });
}

export default { postMarking };
