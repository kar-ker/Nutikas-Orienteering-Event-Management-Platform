const DEFAULT_BASE_URL = "https://nutikas.akaver.com/api/v1";

export class ApiRequestError extends Error {
  status: number;
  messages: string[];

  constructor(message: string, status: number, messages: string[] = []) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.messages = messages;
  }
}

function getBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_BASE_URL;
  return baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
}

export function buildApiUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getBaseUrl()}${normalizedPath}`;
}

function mergeHeaders(init: RequestInit) {
  const headers = new Headers(init.headers);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const hasBody = typeof init.body !== "undefined" && init.body !== null;

  if (hasBody && !headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  return headers;
}

export async function requestRaw(path: string, init: RequestInit = {}) {
  const url = buildApiUrl(path);
  try {
    // Lightweight request debug to help trace duplicate POSTs during development.
    // This outputs method, url and body (if present).
    // Remove or gate this in production if noise is a concern.
    // eslint-disable-next-line no-console
    console.debug("API request ->", init.method ?? "GET", url, init.body ?? null);
  } catch (e) {
    // ignore debug failures
  }

  return fetch(url, {
    ...init,
    cache: "no-store",
    headers: mergeHeaders(init),
  });
}

function collectErrorMessages(payload: unknown): string[] {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const candidate = payload as {
    messages?: unknown;
    title?: unknown;
    detail?: unknown;
    errors?: unknown;
    error?: unknown;
  };

  if (Array.isArray(candidate.messages)) {
    return candidate.messages.filter((msg): msg is string => typeof msg === "string");
  }

  const messages: string[] = [];

  if (typeof candidate.title === "string") {
    messages.push(candidate.title);
  }

  if (typeof candidate.detail === "string") {
    messages.push(candidate.detail);
  }

  if (typeof candidate.error === "string") {
    messages.push(candidate.error);
  }

  if (candidate.errors && typeof candidate.errors === "object") {
    for (const value of Object.values(candidate.errors as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        messages.push(...value.filter((item): item is string => typeof item === "string"));
      }
    }
  }

  return messages;
}

async function readErrorMessages(response: Response): Promise<string[]> {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    const text = await response.text();
    return text ? [text] : [];
  }

  try {
    const payload = (await response.json()) as unknown;
    const messages = collectErrorMessages(payload);
    return messages.length > 0 ? messages : [`Request failed with status ${response.status}`];
  } catch {
    return [`Request failed with status ${response.status}`];
  }
}

export async function readJson<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();

  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await requestRaw(path, init);

  if (!response.ok) {
    const messages = await readErrorMessages(response);
    throw new ApiRequestError(`Request failed with status ${response.status}`, response.status, messages);
  }

  return readJson<T>(response);
}

export async function parseResponseError(response: Response): Promise<ApiRequestError> {
  const messages = await readErrorMessages(response);
  return new ApiRequestError(`Request failed with status ${response.status}`, response.status, messages);
}
