import assert from "node:assert/strict";
import { test } from "node:test";
import {
  firstFieldError,
  normalizeApiError,
  parseApiErrorPayload,
} from "../lib/utils/errors.ts";

test("normalizeApiError maps a Laravel validation response", () => {
  const error = {
    isAxiosError: true,
    response: {
      status: 422,
      data: {
        message: "The email field is required.",
        code: "VALIDATION_ERROR",
        errors: {
          email: ["Email wajib diisi."],
          name: ["Nama lengkap wajib diisi.", "Pesan kedua"],
        },
      },
    },
  };

  const normalized = normalizeApiError(error);

  assert.equal(normalized.status, 422);
  assert.equal(normalized.code, "VALIDATION_ERROR");
  assert.equal(normalized.message, "The email field is required.");
  assert.deepEqual(normalized.fieldErrors.email, ["Email wajib diisi."]);
  assert.equal(firstFieldError(normalized.fieldErrors, "name"), "Nama lengkap wajib diisi.");
  assert.equal(firstFieldError(normalized.fieldErrors, "password"), undefined);
});

test("normalizeApiError uses a fallback message for a bare 401 response", () => {
  const normalized = normalizeApiError({
    response: { status: 401, data: {} },
  });

  assert.equal(normalized.status, 401);
  assert.equal(normalized.message, "Terjadi kesalahan. Silakan coba lagi.");
  assert.deepEqual(normalized.fieldErrors, {});
});

test("normalizeApiError maps rate limit responses without a message", () => {
  const normalized = normalizeApiError({
    response: { status: 429, data: null },
  });

  assert.equal(normalized.status, 429);
  assert.equal(normalized.message, "Terlalu banyak percobaan. Silakan coba lagi nanti.");
});

test("normalizeApiError detects network failures", () => {
  const normalized = normalizeApiError({
    isAxiosError: true,
    code: "ERR_NETWORK",
    request: {},
  });

  assert.equal(normalized.status, null);
  assert.equal(normalized.code, "NETWORK_ERROR");
  assert.match(normalized.message, /tidak dapat terhubung/i);
});

test("normalizeApiError detects timeout failures", () => {
  const normalized = normalizeApiError({
    isAxiosError: true,
    code: "ECONNABORTED",
  });

  assert.equal(normalized.code, "TIMEOUT");
  assert.match(normalized.message, /terlalu lama/i);
});

test("normalizeApiError handles unknown error shapes", () => {
  const normalized = normalizeApiError(new Error("boom"));

  assert.equal(normalized.status, null);
  assert.equal(normalized.message, "Terjadi kesalahan. Silakan coba lagi.");
});

test("parseApiErrorPayload ignores malformed field errors", () => {
  const payload = parseApiErrorPayload({
    message: "Gagal",
    errors: { email: "bukan array", password: ["Terlalu pendek", 42, ""] },
  });

  assert.equal(payload.message, "Gagal");
  assert.deepEqual(payload.errors, { password: ["Terlalu pendek"] });
});
