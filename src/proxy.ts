import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const AUTH_PRESENCE_COOKIE = "taltech_auth_present";

export function proxy(request: NextRequest) {
  const isAuthenticated = request.cookies.get(AUTH_PRESENCE_COOKIE)?.value === "1";

  if (isAuthenticated) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [], // No routing protection needed
};
