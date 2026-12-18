import { NextResponse } from "next/server";
import type { BackendResult } from "@/lib/api/server";
import { parseApiErrorPayload } from "@/lib/utils/errors";

export function forbiddenOriginResponse(): NextResponse {
  return NextResponse.json(
    { message: "Permintaan ditolak.", code: "FORBIDDEN" },
    { status: 403 },
  );
}

export function invalidRequestBodyResponse(): NextResponse {
  return NextResponse.json(
    { message: "Permintaan tidak valid.", code: "INVALID_REQUEST" },
    { status: 400 },
  );
}

export function backendUnavailableResponse(): NextResponse {
  return NextResponse.json(
    {
      message: "Layanan autentikasi tidak dapat dihubungi. Silakan coba lagi.",
      code: "SERVICE_UNAVAILABLE",
    },
    { status: 503 },
  );
}

export function invalidBackendResponse(): NextResponse {
  return NextResponse.json(
    { message: "Respons layanan autentikasi tidak valid.", code: "BAD_GATEWAY" },
    { status: 502 },
  );
}

export function relayBackendFailure(result: BackendResult): NextResponse {
  const payload = parseApiErrorPayload(result.data);
  const status = result.status >= 400 && result.status <= 599 ? result.status : 502;
  const body: Record<string, unknown> = {
    message: payload.message ?? "Permintaan gagal diproses.",
  };

  if (payload.code) {
    body.code = payload.code;
  }

  if (payload.errors && Object.keys(payload.errors).length > 0) {
    body.errors = payload.errors;
  }

  const headers = result.retryAfter ? { "Retry-After": result.retryAfter } : undefined;

  return NextResponse.json(body, { status, headers });
}
