import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSessionCookieOptions, sessionMaxAge } from "../lib/auth/cookie-options.ts";
import { isTrustedOrigin } from "../lib/auth/origin.ts";
import { parseAuthResponse, parseUserResponse } from "../lib/auth/response.ts";

const user = {
  id: 7,
  name: "Budi Santoso",
  email: "budi@example.com",
  email_verified_at: null,
  created_at: "2026-12-18T10:00:00.000000Z",
  updated_at: "2026-12-18T10:00:00.000000Z",
};

test("parseAuthResponse extracts user, token, and expiry from backend payload", () => {
  const parsed = parseAuthResponse({
    message: "Login berhasil.",
    data: {
      user,
      token: "7|plain-token",
      token_type: "Bearer",
      expires_in: 86400,
      expires_at: "2026-12-19T10:00:00.000000Z",
    },
  });

  assert.ok(parsed);
  assert.equal(parsed.user.id, 7);
  assert.equal(parsed.token, "7|plain-token");
  assert.equal(parsed.expiresIn, 86400);
  assert.equal(parsed.message, "Login berhasil.");
});

test("parseAuthResponse rejects payloads without a token or valid user", () => {
  assert.equal(parseAuthResponse({ data: { user, token: "" } }), null);
  assert.equal(parseAuthResponse({ data: { token: "abc", user: { id: "7" } } }), null);
  assert.equal(parseAuthResponse({ data: null }), null);
  assert.equal(parseAuthResponse(null), null);
});

test("parseUserResponse extracts a valid user and rejects invalid payloads", () => {
  assert.deepEqual(parseUserResponse({ data: user }), user);
  assert.equal(parseUserResponse({ data: { ...user, email: null } }), null);
  assert.equal(parseUserResponse({}), null);
});

test("session cookie options are HttpOnly and SameSite=Lax", () => {
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";

  try {
    const options = buildSessionCookieOptions(3600);

    assert.deepEqual(options, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 3600,
    });
  } finally {
    process.env.NODE_ENV = previousNodeEnv;
  }

  const devOptions = buildSessionCookieOptions(-5);
  assert.equal(devOptions.httpOnly, true);
  assert.equal(devOptions.maxAge, 0);
  assert.equal(devOptions.sameSite, "lax");
});

test("sessionMaxAge falls back when expires_in is missing or invalid", () => {
  assert.equal(sessionMaxAge(86400), 86400);
  assert.equal(sessionMaxAge(null), 86400);
  assert.equal(sessionMaxAge(0), 86400);
  assert.equal(sessionMaxAge(-1), 86400);
});

test("isTrustedOrigin accepts same-host requests and rejects cross-origin requests", () => {
  const sameOrigin = new Request("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: { host: "localhost:3000", origin: "http://localhost:3000" },
  });
  const crossOrigin = new Request("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: { host: "localhost:3000", origin: "http://evil.example" },
  });
  const noOrigin = new Request("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: { host: "localhost:3000" },
  });

  assert.equal(isTrustedOrigin(sameOrigin), true);
  assert.equal(isTrustedOrigin(crossOrigin), false);
  assert.equal(isTrustedOrigin(noOrigin), true);
});
