import assert from "node:assert/strict";
import { test } from "node:test";
import {
  hasErrors,
  isValidIsoDate,
  validateCategoryForm,
  validateCategoryName,
  validateCategoryType,
  validateTransactionAmount,
  validateTransactionDate,
  validateTransactionDescription,
  validateTransactionForm,
} from "../lib/finance/validation.ts";

test("category validation accepts valid names and types", () => {
  assert.equal(validateCategoryName("Makan Harian"), undefined);
  assert.equal(validateCategoryName("  Gaji  "), undefined);
  assert.equal(validateCategoryName("ab"), undefined);
  assert.equal(validateCategoryName("a".repeat(50)), undefined);
  assert.equal(validateCategoryType("income"), undefined);
  assert.equal(validateCategoryType("expense"), undefined);
  assert.deepEqual(validateCategoryForm({ name: "Makan", type: "expense" }), {});
});

test("category validation rejects empty, too short, too long, and unknown types", () => {
  assert.match(validateCategoryName("   ") ?? "", /wajib diisi/);
  assert.match(validateCategoryName("a") ?? "", /minimal/);
  assert.match(validateCategoryName("a".repeat(51)) ?? "", /maksimal/);
  assert.match(validateCategoryType("transfer") ?? "", /dipilih/);
  assert.equal(hasErrors(validateCategoryForm({ name: "", type: "transfer" })), true);
});

test("isValidIsoDate checks calendar dates including leap years", () => {
  assert.equal(isValidIsoDate("2026-12-19"), true);
  assert.equal(isValidIsoDate("2024-02-29"), true);
  assert.equal(isValidIsoDate("2026-02-29"), false);
  assert.equal(isValidIsoDate("2026-02-30"), false);
  assert.equal(isValidIsoDate("2026-13-01"), false);
  assert.equal(isValidIsoDate("19-12-2026"), false);
  assert.equal(isValidIsoDate(""), false);
});

test("transaction amount validation enforces positive decimal up to 2 places", () => {
  assert.equal(validateTransactionAmount("0.01"), undefined);
  assert.equal(validateTransactionAmount("25000"), undefined);
  assert.equal(validateTransactionAmount("25000.5"), undefined);
  assert.equal(validateTransactionAmount("25000.50"), undefined);
  assert.equal(validateTransactionAmount(" 125000.50 "), undefined);
  assert.equal(validateTransactionAmount("9999999999999.99"), undefined);

  assert.match(validateTransactionAmount("") ?? "", /wajib diisi/);
  assert.match(validateTransactionAmount("0") ?? "", /lebih besar/);
  assert.match(validateTransactionAmount("0.00") ?? "", /lebih besar/);
  assert.match(validateTransactionAmount("-5000") ?? "", /positif/);
  assert.match(validateTransactionAmount("12.345") ?? "", /dua angka desimal/);
  assert.match(validateTransactionAmount("1,5") ?? "", /positif/);
  assert.match(validateTransactionAmount("abc") ?? "", /positif/);
  assert.match(validateTransactionAmount("12345678901234") ?? "", /positif/);
});

test("transaction validation checks category, description, and date", () => {
  assert.equal(
    validateTransactionDescription("Makan siang"),
    undefined,
  );
  assert.equal(validateTransactionDescription("   "), undefined);
  assert.match(
    validateTransactionDescription("a".repeat(256)) ?? "",
    /maksimal 255/,
  );
  assert.equal(validateTransactionDescription("a".repeat(255)), undefined);

  assert.equal(validateTransactionDate("2026-12-19"), undefined);
  assert.match(validateTransactionDate("") ?? "", /wajib diisi/);
  assert.match(validateTransactionDate("2026-02-30") ?? "", /tidak valid/);

  assert.deepEqual(
    validateTransactionForm({
      categoryId: "12",
      amount: "25000",
      description: "",
      date: "2026-12-19",
    }),
    {},
  );

  const errors = validateTransactionForm({
    categoryId: "",
    amount: "-1",
    description: "a".repeat(256),
    date: "2026-02-30",
  });

  assert.deepEqual(Object.keys(errors).sort(), [
    "amount",
    "category_id",
    "date",
    "description",
  ]);
  assert.equal(hasErrors(errors), true);
  assert.equal(hasErrors({}), false);
});
