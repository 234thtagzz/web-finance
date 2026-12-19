import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildTransactionQueryParams,
  defaultTransactionFilters,
  hasActiveTransactionFilters,
  parseTransactionFilters,
  serializeTransactionFilters,
} from "../lib/finance/transaction-query.ts";

test("parseTransactionFilters returns defaults for an empty query", () => {
  assert.deepEqual(parseTransactionFilters(""), defaultTransactionFilters());
  assert.deepEqual(parseTransactionFilters("?"), defaultTransactionFilters());
});

test("parseTransactionFilters reads all supported filters", () => {
  const parsed = parseTransactionFilters(
    "search=makan&category_id=12&type=expense&start_date=2026-01-01&end_date=2026-01-31&month=2026-01&year=2026&sort_by=amount&sort_direction=asc&page=2&per_page=25",
  );

  assert.deepEqual(parsed, {
    search: "makan",
    categoryId: 12,
    type: "expense",
    startDate: "2026-01-01",
    endDate: "2026-01-31",
    month: "2026-01",
    year: "2026",
    sortBy: "amount",
    sortDirection: "asc",
    page: 2,
    perPage: 25,
  });
});

test("parseTransactionFilters ignores invalid values and falls back safely", () => {
  const parsed = parseTransactionFilters(
    "category_id=0&type=transfer&start_date=19-12-2026&end_date=2026-13-01&month=2026-13&year=1800&sort_by=description&sort_direction=random&page=0&per_page=0",
  );

  assert.deepEqual(parsed, defaultTransactionFilters());
});

test("parseTransactionFilters clamps per_page and accepts leap dates", () => {
  assert.equal(parseTransactionFilters("per_page=101").perPage, 100);
  assert.equal(parseTransactionFilters("per_page=500").perPage, 100);
  assert.equal(parseTransactionFilters("per_page=15").perPage, 15);
  assert.equal(parseTransactionFilters("start_date=2024-02-29").startDate, "2024-02-29");
  assert.equal(parseTransactionFilters("year=2100").year, "2100");
  assert.equal(parseTransactionFilters("category_id=1e3").categoryId, null);
  assert.equal(parseTransactionFilters("page=abc").page, 1);
});

test("serializeTransactionFilters omits defaults and keeps explicit values", () => {
  assert.equal(serializeTransactionFilters(defaultTransactionFilters()), "");

  const custom = {
    search: "  makan siang  ",
    categoryId: 7,
    type: "income",
    startDate: "2026-01-01",
    endDate: "2026-01-31",
    month: "2026-01",
    year: "2026",
    sortBy: "amount",
    sortDirection: "asc",
    page: 3,
    perPage: 50,
  };

  const serialized = serializeTransactionFilters(custom);

  assert.equal(
    serialized,
    "search=makan+siang&category_id=7&type=income&start_date=2026-01-01&end_date=2026-01-31&month=2026-01&year=2026&sort_by=amount&sort_direction=asc&page=3&per_page=50",
  );

  const roundTrip = parseTransactionFilters(serialized);
  assert.deepEqual(roundTrip, { ...custom, search: "makan siang" });
});

test("buildTransactionQueryParams produces the same filtered map for the API", () => {
  assert.deepEqual(buildTransactionQueryParams(defaultTransactionFilters()), {});

  const params = buildTransactionQueryParams({
    ...defaultTransactionFilters(),
    search: "gaji",
    categoryId: 3,
    page: 2,
    perPage: 100,
    sortBy: "created_at",
  });

  assert.deepEqual(params, {
    search: "gaji",
    category_id: "3",
    page: "2",
    per_page: "100",
    sort_by: "created_at",
  });
});

test("hasActiveTransactionFilters only counts data filters, not sort or pagination", () => {
  assert.equal(hasActiveTransactionFilters(defaultTransactionFilters()), false);
  assert.equal(
    hasActiveTransactionFilters({
      ...defaultTransactionFilters(),
      page: 4,
      sortBy: "amount",
      perPage: 50,
    }),
    false,
  );
  assert.equal(
    hasActiveTransactionFilters({ ...defaultTransactionFilters(), search: "makan" }),
    true,
  );
  assert.equal(
    hasActiveTransactionFilters({ ...defaultTransactionFilters(), categoryId: 2 }),
    true,
  );
  assert.equal(
    hasActiveTransactionFilters({ ...defaultTransactionFilters(), type: "income" }),
    true,
  );
  assert.equal(
    hasActiveTransactionFilters({ ...defaultTransactionFilters(), startDate: "2026-01-01" }),
    true,
  );
  assert.equal(
    hasActiveTransactionFilters({ ...defaultTransactionFilters(), month: "2026-01" }),
    true,
  );
});
