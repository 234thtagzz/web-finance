import type { ApiErrorPayload, ApiFieldErrors } from "@/types/auth";

export interface NormalizedApiError {
  status: number | null;
  message: string;
  code: string | null;
  fieldErrors: ApiFieldErrors;
}

const NETWORK_ERROR_MESSAGE =
  "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.";
const TIMEOUT_ERROR_MESSAGE = "Permintaan terlalu lama. Silakan coba lagi.";
const DEFAULT_ERROR_MESSAGE = "Terjadi kesalahan. Silakan coba lagi.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeFieldErrors(value: Record<string, unknown>): ApiFieldErrors {
  const result: ApiFieldErrors = {};

  for (const [field, messages] of Object.entries(value)) {
    if (!Array.isArray(messages)) {
      continue;
    }

    const cleanMessages = messages.filter(
      (message): message is string => typeof message === "string" && message.length > 0,
    );

    if (cleanMessages.length > 0) {
      result[field] = cleanMessages;
    }
  }

  return result;
}

export function parseApiErrorPayload(data: unknown): ApiErrorPayload {
  if (!isRecord(data)) {
    return {};
  }

  return {
    message: typeof data.message === "string" && data.message.length > 0 ? data.message : undefined,
    code: typeof data.code === "string" && data.code.length > 0 ? data.code : undefined,
    errors: isRecord(data.errors) ? sanitizeFieldErrors(data.errors) : undefined,
  };
}

function defaultMessageForStatus(status: number | null): string {
  if (status === 429) {
    return "Terlalu banyak percobaan. Silakan coba lagi nanti.";
  }

  if (status === 503) {
    return "Layanan sedang tidak tersedia. Silakan coba lagi.";
  }

  return DEFAULT_ERROR_MESSAGE;
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (isRecord(error) && isRecord(error.response)) {
    const status =
      typeof error.response.status === "number" ? error.response.status : null;
    const payload = parseApiErrorPayload(error.response.data);

    return {
      status,
      message: payload.message ?? defaultMessageForStatus(status),
      code: payload.code ?? null,
      fieldErrors: payload.errors ?? {},
    };
  }

  if (isRecord(error) && (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT")) {
    return {
      status: null,
      message: TIMEOUT_ERROR_MESSAGE,
      code: "TIMEOUT",
      fieldErrors: {},
    };
  }

  if (isRecord(error) && (error.code === "ERR_NETWORK" || error.request)) {
    return {
      status: null,
      message: NETWORK_ERROR_MESSAGE,
      code: "NETWORK_ERROR",
      fieldErrors: {},
    };
  }

  return {
    status: null,
    message: DEFAULT_ERROR_MESSAGE,
    code: null,
    fieldErrors: {},
  };
}

export function firstFieldError(
  fieldErrors: ApiFieldErrors | undefined,
  field: string,
): string | undefined {
  return fieldErrors?.[field]?.[0];
}
