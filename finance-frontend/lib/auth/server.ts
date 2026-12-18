import { backendRequest } from "@/lib/api/server";
import type { User } from "@/types/auth";
import { parseUserResponse } from "./response";
import { getSessionToken } from "./session";

export type SessionResult =
  | { user: User; reason: null }
  | { user: null; reason: "unauthenticated" | "unavailable" };

export async function getCurrentUser(): Promise<SessionResult> {
  const token = await getSessionToken();

  if (!token) {
    return { user: null, reason: "unauthenticated" };
  }

  const result = await backendRequest("/user", { token });

  if (!result) {
    return { user: null, reason: "unavailable" };
  }

  if (result.status === 401 || result.status === 403) {
    return { user: null, reason: "unauthenticated" };
  }

  if (!result.ok) {
    return { user: null, reason: "unavailable" };
  }

  const user = parseUserResponse(result.data);

  if (!user) {
    return { user: null, reason: "unavailable" };
  }

  return { user, reason: null };
}
