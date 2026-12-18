import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { backendRequest } from "@/lib/api/server";
import { forbiddenOriginResponse } from "@/lib/auth/bff";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { isTrustedOrigin } from "@/lib/auth/origin";
import { clearSessionCookie } from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  if (!isTrustedOrigin(request)) {
    return forbiddenOriginResponse();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    await backendRequest("/logout", { method: "POST", token });
  }

  const response = NextResponse.json({ message: "Logout berhasil." });
  clearSessionCookie(response);

  return response;
}
