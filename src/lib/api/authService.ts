import type { AuthSession } from "@/lib/auth/session";
import type { LoginInput, LogoutInput, RefreshTokenInput, RegisterInput } from "@/types/api";
import { parseResponseError, requestJson, requestRaw } from "@/lib/api/transport";

type JwtApiResponse = {
  Jwt: string;
  RefreshToken: string;
};

const ACCOUNT_BASE = "/identity/Account";

function toSession(response: JwtApiResponse): AuthSession {
  return {
    token: response.Jwt,
    refreshToken: response.RefreshToken,
  };
}

export async function login(input: LoginInput): Promise<AuthSession> {
  const response = await requestJson<JwtApiResponse>(`${ACCOUNT_BASE}/Login`, {
    method: "POST",
    body: JSON.stringify(input),
  });

  return toSession(response);
}

export async function register(input: RegisterInput): Promise<AuthSession> {
  const response = await requestJson<JwtApiResponse>(`${ACCOUNT_BASE}/Register`, {
    method: "POST",
    body: JSON.stringify(input),
  });

  return toSession(response);
}

export async function refreshToken(input: RefreshTokenInput): Promise<AuthSession> {
  const response = await requestJson<JwtApiResponse>(`${ACCOUNT_BASE}/RefreshTokenData`, {
    method: "POST",
    body: JSON.stringify(input),
  });

  return toSession(response);
}

export async function logout(input: LogoutInput, jwt: string, deleteAllRefreshTokens = false): Promise<void> {
  const response = await requestRaw(
    `${ACCOUNT_BASE}/Logout?deleteAllRefreshTokens=${deleteAllRefreshTokens ? "true" : "false"}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify(input),
    },
  );

  if (!response.ok) {
    throw await parseResponseError(response);
  }
}
