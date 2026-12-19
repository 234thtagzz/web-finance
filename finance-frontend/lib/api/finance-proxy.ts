import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readJsonObject, readOptionalJsonObject } from "@/lib/api/request";
import { backendRequest } from "@/lib/api/server";
import {
  forbiddenOriginResponse,
  invalidRequestBodyResponse,
  relayBackendFailure,
} from "@/lib/auth/bff";
import { isTrustedOrigin } from "@/lib/auth/origin";
import { clearSessionCookie, getSessionToken } from "@/lib/auth/session";
import {
  isValidResourceId,
  sanitizeFinancePayload,
} from "@/lib/finance/payload";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function unauthenticatedResponse(): NextResponse {
  return NextResponse.json(
    { message: "Sesi tidak ditemukan.", code: "UNAUTHENTICATED" },
    { status: 401 },
  );
}

function invalidServiceResponse(): NextResponse {
  return NextResponse.json(
    { message: "Respons layanan keuangan tidak valid.", code: "BAD_GATEWAY" },
    { status: 502 },
  );
}

function serviceUnavailableResponse(): NextResponse {
  return NextResponse.json(
    {
      message: "Layanan keuangan tidak dapat dihubungi. Silakan coba lagi.",
      code: "SERVICE_UNAVAILABLE",
    },
    { status: 503 },
  );
}

export { isValidResourceId };

export function notFoundResourceResponse(): NextResponse {
  return NextResponse.json(
    { message: "Data tidak ditemukan.", code: "NOT_FOUND" },
    { status: 404 },
  );
}

export interface FinanceProxyOptions {
  allowEmptyBody?: boolean;
}

export async function proxyFinanceRequest(
  request: NextRequest,
  backendPath: string,
  method: "GET" | "POST" | "PUT" | "DELETE",
  options: FinanceProxyOptions = {},
): Promise<NextResponse> {
  if (MUTATING_METHODS.has(method) && !isTrustedOrigin(request)) {
    return forbiddenOriginResponse();
  }

  const token = await getSessionToken();

  if (!token) {
    return unauthenticatedResponse();
  }

  let body: unknown;

  if ((method === "POST" || method === "PUT") && options.allowEmptyBody) {
    const parsedBody = await readOptionalJsonObject(request);

    if (parsedBody === null) {
      return invalidRequestBodyResponse();
    }

    body = parsedBody === undefined ? undefined : sanitizeFinancePayload(parsedBody);
  } else if (method === "POST" || method === "PUT") {
    const parsedBody = await readJsonObject(request);

    if (!parsedBody) {
      return invalidRequestBodyResponse();
    }

    body = sanitizeFinancePayload(parsedBody);
  }

  const result = await backendRequest(
    `${backendPath}${method === "GET" ? request.nextUrl.search : ""}`,
    { method, token, body },
  );

  if (!result) {
    return serviceUnavailableResponse();
  }

  if (result.status === 401) {
    const response = relayBackendFailure(result);
    clearSessionCookie(response);
    return response;
  }

  if (!result.ok) {
    return relayBackendFailure(result);
  }

  if (result.status === 204) {
    return new NextResponse(null, { status: 204 });
  }

  if (result.data === null) {
    return invalidServiceResponse();
  }

  return NextResponse.json(sanitizeFinancePayload(result.data), {
    status: result.status,
  });
}
