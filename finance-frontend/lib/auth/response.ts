import type { User } from "@/types/auth";

export interface ParsedAuthResponse {
  user: User;
  token: string;
  expiresIn: number | null;
  expiresAt: string | null;
  message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isUser(value: unknown): value is User {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "number" &&
    typeof value.name === "string" &&
    typeof value.email === "string" &&
    isNullableString(value.email_verified_at) &&
    isNullableString(value.created_at) &&
    isNullableString(value.updated_at)
  );
}

export function parseAuthResponse(payload: unknown): ParsedAuthResponse | null {
  if (!isRecord(payload) || !isRecord(payload.data)) {
    return null;
  }

  const data = payload.data;

  if (!isUser(data.user) || typeof data.token !== "string" || data.token.length === 0) {
    return null;
  }

  return {
    user: data.user,
    token: data.token,
    expiresIn:
      typeof data.expires_in === "number" && Number.isFinite(data.expires_in)
        ? data.expires_in
        : null,
    expiresAt: typeof data.expires_at === "string" ? data.expires_at : null,
    message: typeof payload.message === "string" ? payload.message : "",
  };
}

export function parseUserResponse(payload: unknown): User | null {
  if (!isRecord(payload) || !isUser(payload.data)) {
    return null;
  }

  return payload.data;
}
