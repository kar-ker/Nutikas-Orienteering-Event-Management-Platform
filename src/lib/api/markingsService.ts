import type { MarkingResponse } from "@/types/api";
import { requestJson } from "@/lib/api/transport";

export async function postMarking(body: unknown): Promise<MarkingResponse> {
  return requestJson<MarkingResponse>(`/Markings`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export default { postMarking };
