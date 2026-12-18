import { NextResponse } from "next/server";
import { readJsonObject } from "@/lib/api/request";
import { backendRequest } from "@/lib/api/server";
import {
  backendUnavailableResponse,
  forbiddenOriginResponse,
  invalidBackendResponse,
  invalidRequestBodyResponse,
  relayBackendFailure,
} from "@/lib/auth/bff";
import { sessionMaxAge } from "@/lib/auth/cookie-options";
import { isTrustedOrigin } from "@/lib/auth/origin";
import { parseAuthResponse } from "@/lib/auth/response";
import { attachSessionCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return forbiddenOriginResponse();
  }

  const body = await readJsonObject(request);

  if (!body) {
    return invalidRequestBodyResponse();
  }

  const result = await backendRequest("/register", {
    method: "POST",
    body: {
      name: body.name,
      email: body.email,
      password: body.password,
      password_confirmation: body.password_confirmation,
    },
  });

  if (!result) {
    return backendUnavailableResponse();
  }

  if (!result.ok) {
    return relayBackendFailure(result);
  }

  const auth = parseAuthResponse(result.data);

  if (!auth) {
    return invalidBackendResponse();
  }

  const response = NextResponse.json(
    {
      message: auth.message || "Registrasi berhasil.",
      data: auth.user,
    },
    { status: 201 },
  );

  attachSessionCookie(response, auth.token, sessionMaxAge(auth.expiresIn));

  return response;
}
