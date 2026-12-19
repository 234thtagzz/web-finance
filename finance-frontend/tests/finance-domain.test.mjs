import assert from "node:assert/strict";
import { test } from "node:test";
import {
  groupCategoriesByType,
  sortCategoriesByName,
} from "../lib/finance/categories.ts";
import {
  isValidResourceId,
  sanitizeFinancePayload,
} from "../lib/finance/payload.ts";
import {
  formatJoinDate,
  getFirstName,
  getInitials,
} from "../lib/utils/user.ts";

const baseCategory = {
  created_at: "2026-12-19T00:00:00.000000Z",
  updated_at: "2026-12-19T00:00:00.000000Z",
};

test("groupCategoriesByType splits income and expense categories", () => {
  const categories = [
    { ...baseCategory, id: 1, name: "Gaji", type: "income" },
    { ...baseCategory, id: 2, name: "Makan", type: "expense" },
    { ...baseCategory, id: 3, name: "Bonus", type: "income" },
  ];

  const grouped = groupCategoriesByType(categories);

  assert.deepEqual(grouped.income.map((category) => category.name), ["Gaji", "Bonus"]);
  assert.deepEqual(grouped.expense.map((category) => category.name), ["Makan"]);
  assert.deepEqual(groupCategoriesByType([]), { income: [], expense: [] });
});

test("sortCategoriesByName sorts case-insensitively without mutating the source", () => {
  const categories = [
    { ...baseCategory, id: 1, name: "Makan", type: "expense" },
    { ...baseCategory, id: 2, name: "belanja", type: "expense" },
    { ...baseCategory, id: 3, name: "Gaji", type: "income" },
  ];
  const sorted = sortCategoriesByName(categories);

  assert.deepEqual(sorted.map((category) => category.name), ["belanja", "Gaji", "Makan"]);
  assert.deepEqual(categories.map((category) => category.name), ["Makan", "belanja", "Gaji"]);
});

test("sanitizeFinancePayload recursively removes sensitive keys", () => {
  const payload = {
    message: "ok",
    token: "secret",
    plain_text_token: "secret",
    data: {
      id: 1,
      access_token: "secret",
      nested: [{ password: "secret", name: "Makan", remember_token: "x" }],
    },
  };

  assert.deepEqual(sanitizeFinancePayload(payload), {
    message: "ok",
    data: {
      id: 1,
      nested: [{ name: "Makan" }],
    },
  });
  assert.equal(sanitizeFinancePayload("plain"), "plain");
  assert.equal(sanitizeFinancePayload(null), null);
});

test("isValidResourceId accepts positive decimal ids without leading zero", () => {
  assert.equal(isValidResourceId("1"), true);
  assert.equal(isValidResourceId("1234567890123456789"), true);
  assert.equal(isValidResourceId("0"), false);
  assert.equal(isValidResourceId("01"), false);
  assert.equal(isValidResourceId("-1"), false);
  assert.equal(isValidResourceId("1.5"), false);
  assert.equal(isValidResourceId("abc"), false);
  assert.equal(isValidResourceId("12345678901234567890"), false);
});

test("user helpers derive initials, first name, and formatted join date", () => {
  assert.equal(getInitials("Budi Santoso"), "BS");
  assert.equal(getInitials("  budi   santoso  "), "BS");
  assert.equal(getInitials("Budi"), "B");
  assert.equal(getInitials(""), "U");
  assert.equal(getFirstName("Budi Santoso"), "Budi");
  assert.equal(getFirstName("Budi"), "Budi");
  assert.equal(formatJoinDate("2026-12-18T10:00:00.000000Z"), "18 Desember 2026");
  assert.equal(formatJoinDate(null), "—");
  assert.equal(formatJoinDate("bukan-tanggal"), "—");
});
