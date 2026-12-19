import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatAmount,
  formatSignedAmount,
  formatTransactionDate,
  todayIsoDate,
} from "../lib/finance/format.ts";

test("formatAmount renders decimal strings as Rupiah without floating point math", () => {
  assert.equal(formatAmount("0"), "Rp 0,00");
  assert.equal(formatAmount("125000.5"), "Rp 125.000,50");
  assert.equal(formatAmount("5000000"), "Rp 5.000.000,00");
  assert.equal(formatAmount("9999999999999.99"), "Rp 9.999.999.999.999,99");
  assert.equal(formatAmount("0.01"), "Rp 0,01");
});

test("formatAmount preserves unexpected values instead of throwing", () => {
  assert.equal(formatAmount("abc"), "Rp abc");
  assert.equal(formatAmount("12.345"), "Rp 12.345");
  assert.equal(formatAmount(""), "Rp ");
});

test("formatSignedAmount prefixes income with plus and expense with minus", () => {
  assert.equal(formatSignedAmount("250000.00", "income"), "+Rp 250.000,00");
  assert.equal(formatSignedAmount("250000.00", "expense"), "-Rp 250.000,00");
});

test("formatTransactionDate formats ISO dates in Indonesian", () => {
  assert.equal(formatTransactionDate("2026-12-19"), "19 Des 2026");
  assert.equal(formatTransactionDate("2026-01-01"), "1 Jan 2026");
  assert.equal(formatTransactionDate("bukan-tanggal"), "bukan-tanggal");
});

test("todayIsoDate returns a YYYY-MM-DD local date", () => {
  assert.match(todayIsoDate(), /^\d{4}-\d{2}-\d{2}$/);
});
