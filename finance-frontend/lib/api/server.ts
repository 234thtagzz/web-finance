const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000/api";
const BACKEND_TIMEOUT_MS = 10000;

export interface BackendResult {
  ok: boolean;
  status: number;
  data: unknown;
  retryAfter: string | null;
}

export interface BackendRequestOptions {
  method?: string;
  body?: unknown;
  token?: string | null;
}

export function getApiBaseUrl(): string {
  const configured = process.env.API_BASE_URL?.trim();
  const baseUrl = configured && configured.length > 0 ? configured : DEFAULT_API_BASE_URL;
  return baseUrl.replace(/\/+$/, "");
}

export async function backendRequest(
  path: string,
  options: BackendRequestOptions = {},
): Promise<BackendResult | null> {
  const headers: Record<string, string> = { Accept: "application/json" };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(BACKEND_TIMEOUT_MS),
    });

    const text = await response.text();
    let data: unknown = null;

    if (text.length > 0) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }

    return {
      ok: response.ok,
      status: response.status,
      data,
      retryAfter: response.headers.get("retry-after"),
    };
  } catch {
    return null;
  }
}
