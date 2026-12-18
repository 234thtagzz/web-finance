import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { backendRequest } from "@/lib/api/server";
import {
  backendUnavailableResponse,
  invalidBackendResponse,
  relayBackendFailure,
} from "@/lib/auth/bff";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { parseUserResponse } from "@/lib/auth/response";
import { clearSessionCookie } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Sesi tidak ditemukan.", code: "UNAUTHENTICATED" },
      { status: 401 },
    );
  }

  const result = await backendRequest("/user", { token });

  if (!result) {
    return backendUnavailableResponse();
  }

  if (result.status === 401 || result.status === 403) {
    const response = NextResponse.json(
      { message: "Sesi tidak valid atau telah berakhir.", code: "UNAUTHENTICATED" },
      { status: 401 },
    );
    clearSessionCookie(response);
    return response;
  }

  if (!result.ok) {
    return relayBackendFailure(result);
  }

  const user = parseUserResponse(result.data);

  if (!user) {
    return invalidBackendResponse();
  }

  return NextResponse.json({ data: user });
}
