const SENSITIVE_KEYS = new Set([
  "token",
  "access_token",
  "plain_text_token",
  "refresh_token",
  "remember_token",
  "password",
  "password_confirmation",
]);

export function sanitizeFinancePayload(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sanitizeFinancePayload);
  }

  if (typeof value === "object" && value !== null) {
    const result: Record<string, unknown> = {};

    for (const [key, nested] of Object.entries(value)) {
      if (!SENSITIVE_KEYS.has(key)) {
        result[key] = sanitizeFinancePayload(nested);
      }
    }

    return result;
  }

  return value;
}

export function isValidResourceId(value: string): boolean {
  return /^[1-9]\d{0,18}$/.test(value);
}
