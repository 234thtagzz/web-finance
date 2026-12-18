import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "./constants";
import { buildSessionCookieOptions } from "./cookie-options";

export async function getSessionToken(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;

  return token && token.length > 0 ? token : null;
}

export function attachSessionCookie(
  response: NextResponse,
  token: string,
  maxAge: number,
): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions(maxAge));
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", buildSessionCookieOptions(0));
}
