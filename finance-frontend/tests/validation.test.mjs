import assert from "node:assert/strict";
import { test } from "node:test";
import {
  validateEmail,
  validateLogin,
  validateName,
  validateNewPassword,
  validateRegister,
} from "../lib/auth/validation.ts";

test("validateLogin rejects an empty email and password", () => {
  const errors = validateLogin({ email: "", password: "" });

  assert.equal(errors.email, "Email wajib diisi.");
  assert.equal(errors.password, "Kata sandi wajib diisi.");
});

test("validateLogin rejects an invalid email format", () => {
  const errors = validateLogin({ email: "bukan-email", password: "rahasia123" });

  assert.equal(errors.email, "Format email tidak valid.");
  assert.equal(errors.password, undefined);
});

test("validateLogin accepts a valid email and non-empty password", () => {
  const errors = validateLogin({ email: "budi@example.com", password: "rahasia123" });

  assert.deepEqual(errors, {});
});

test("validateEmail trims surrounding whitespace", () => {
  assert.equal(validateEmail("  budi@example.com  "), undefined);
});

test("validateName enforces required and minimum length", () => {
  assert.equal(validateName("   "), "Nama lengkap wajib diisi.");
  assert.equal(validateName("A"), "Nama lengkap minimal 2 karakter.");
  assert.equal(validateName("Budi"), undefined);
});

test("validateNewPassword enforces length and character classes", () => {
  assert.equal(validateNewPassword(""), "Kata sandi wajib diisi.");
  assert.equal(validateNewPassword("pendek1"), "Kata sandi minimal 8 karakter.");
  assert.equal(
    validateNewPassword("hanyahuruf"),
    "Kata sandi harus mengandung setidaknya satu huruf dan satu angka.",
  );
  assert.equal(
    validateNewPassword("12345678"),
    "Kata sandi harus mengandung setidaknya satu huruf dan satu angka.",
  );
  assert.equal(validateNewPassword("rahasia123"), undefined);
});

test("validateRegister reports mismatched password confirmation", () => {
  const errors = validateRegister({
    name: "Budi Santoso",
    email: "budi@example.com",
    password: "rahasia123",
    passwordConfirmation: "rahasia321",
  });

  assert.equal(errors.passwordConfirmation, "Konfirmasi kata sandi tidak cocok.");
  assert.equal(errors.name, undefined);
  assert.equal(errors.email, undefined);
  assert.equal(errors.password, undefined);
});

test("validateRegister requires password confirmation", () => {
  const errors = validateRegister({
    name: "Budi Santoso",
    email: "budi@example.com",
    password: "rahasia123",
    passwordConfirmation: "",
  });

  assert.equal(errors.passwordConfirmation, "Konfirmasi kata sandi wajib diisi.");
});

test("validateRegister accepts valid registration values", () => {
  const errors = validateRegister({
    name: "Budi Santoso",
    email: "budi@example.com",
    password: "rahasia123",
    passwordConfirmation: "rahasia123",
  });

  assert.deepEqual(errors, {});
});
