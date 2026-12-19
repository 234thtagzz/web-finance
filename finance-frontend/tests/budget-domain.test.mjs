import assert from "node:assert/strict";
import { test } from "node:test";
import { readOptionalJsonObject } from "../lib/api/request.ts";
import {
  clampPercentage,
  filterBudgetPeriodsByStatus,
  formatBudgetCurrency,
  formatCentsToAmount,
  formatUtilization,
  isAmountNegative,
  parseAmountToCents,
  remainingAllocationCents,
  sortBudgetPeriods,
  totalPlannedCents,
  validateBudgetAllocationForm,
  validateBudgetPeriodForm,
  validateThreshold,
  countPeriodsByStatus,
} from "../lib/finance/budget.ts";

test("parseAmountToCents converts valid amounts without floating point math", () => {
  assert.equal(parseAmountToCents("0"), 0);
  assert.equal(parseAmountToCents("0.01"), 1);
  assert.equal(parseAmountToCents("1500000"), 150000000);
  assert.equal(parseAmountToCents("1500000.5"), 150000050);
  assert.equal(parseAmountToCents(" 9999999999999.99 "), 999999999999999);
});

test("parseAmountToCents rejects malformed or unsafe amounts", () => {
  assert.equal(parseAmountToCents(""), null);
  assert.equal(parseAmountToCents("-1"), null);
  assert.equal(parseAmountToCents("1,5"), null);
  assert.equal(parseAmountToCents("1.234"), null);
  assert.equal(parseAmountToCents("12."), null);
  assert.equal(parseAmountToCents("abc"), null);
  assert.equal(parseAmountToCents("10000000000000"), null);
});

test("formatCentsToAmount and formatBudgetCurrency format integers and negatives", () => {
  assert.equal(formatCentsToAmount(0), "0.00");
  assert.equal(formatCentsToAmount(150000050), "1500000.50");
  assert.equal(formatCentsToAmount(-1), "-0.01");
  assert.equal(formatCentsToAmount(-123456), "-1234.56");

  assert.equal(formatBudgetCurrency("1500000"), "Rp 1.500.000,00");
  assert.equal(formatBudgetCurrency("1500000.5"), "Rp 1.500.000,50");
  assert.equal(formatBudgetCurrency("0.00"), "Rp 0,00");
  assert.equal(formatBudgetCurrency("-125000.75"), "-Rp 125.000,75");
  assert.equal(formatBudgetCurrency("bukan-angka"), "Rp bukan-angka");
});

test("validateBudgetPeriodForm accepts valid values and rejects invalid input", () => {
  assert.deepEqual(
    validateBudgetPeriodForm({
      name: "Anggaran Desember",
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      initialAmount: "1500000.50",
    }),
    {},
  );

  const empty = validateBudgetPeriodForm({
    name: " ",
    startDate: "",
    endDate: "",
    initialAmount: "",
  });

  assert.deepEqual(Object.keys(empty).sort(), [
    "end_date",
    "initial_amount",
    "name",
    "start_date",
  ]);

  const invalid = validateBudgetPeriodForm({
    name: "A",
    startDate: "2026-12-31",
    endDate: "2026-12-01",
    initialAmount: "-5",
  });

  assert.match(invalid.name ?? "", /minimal/);
  assert.match(invalid.end_date ?? "", /lebih awal/);
  assert.match(invalid.initial_amount ?? "", /non-negatif/);

  const badDate = validateBudgetPeriodForm({
    name: "Anggaran",
    startDate: "2026-02-30",
    endDate: "2026-12-01",
    initialAmount: "1000.999",
  });

  assert.match(badDate.start_date ?? "", /tidak valid/);
  assert.match(badDate.initial_amount ?? "", /desimal/);
});

test("validateThreshold enforces the 1 to 100 range", () => {
  assert.equal(validateThreshold(""), undefined);
  assert.equal(validateThreshold("80"), undefined);
  assert.equal(validateThreshold("1"), undefined);
  assert.equal(validateThreshold("100"), undefined);
  assert.equal(validateThreshold("80.5"), undefined);

  assert.match(validateThreshold("0") ?? "", /antara 1 dan 100/);
  assert.match(validateThreshold("100.01") ?? "", /antara 1 dan 100/);
  assert.match(validateThreshold("-10") ?? "", /antara 1 dan 100/);
  assert.match(validateThreshold("abc") ?? "", /antara 1 dan 100/);
});

test("validateBudgetAllocationForm enforces category and remaining funds", () => {
  const valid = validateBudgetAllocationForm(
    { categoryId: "3", plannedAmount: "500000", alertThreshold: "80" },
    { requireCategory: true, maxPlannedCents: 100000000 },
  );

  assert.deepEqual(valid, {});

  const overLimit = validateBudgetAllocationForm(
    { categoryId: "3", plannedAmount: "1000000.01", alertThreshold: "0" },
    { requireCategory: true, maxPlannedCents: 100000000 },
  );

  assert.match(overLimit.planned_amount ?? "", /melebihi dana awal/);
  assert.match(overLimit.alert_threshold ?? "", /antara 1 dan 100/);

  const missingCategory = validateBudgetAllocationForm(
    { categoryId: "", plannedAmount: "", alertThreshold: "" },
    { requireCategory: true, maxPlannedCents: 100000000 },
  );

  assert.match(missingCategory.category_id ?? "", /wajib dipilih/);
  assert.match(missingCategory.planned_amount ?? "", /wajib diisi/);
});

test("allocation totals and remaining funds use cents", () => {
  const budgets = [
    { planned_amount: "500000.50" },
    { planned_amount: "300000" },
  ];

  assert.equal(totalPlannedCents(budgets), 80000050);
  assert.equal(remainingAllocationCents("1000000", budgets), 19999950);
  assert.equal(remainingAllocationCents("1000000.00", []), 100000000);
  assert.equal(remainingAllocationCents("100", budgets), -79990050);
});

test("monitoring helpers clamp percentages and detect negative amounts", () => {
  assert.equal(clampPercentage("85.5"), 85.5);
  assert.equal(clampPercentage("120"), 100);
  assert.equal(clampPercentage("-20"), 0);
  assert.equal(clampPercentage(null), 0);
  assert.equal(clampPercentage("abc"), 0);

  assert.equal(formatUtilization("85.5"), "85,5%");
  assert.equal(formatUtilization(null), "–");
  assert.equal(formatUtilization(""), "–");

  assert.equal(isAmountNegative("-0.01"), true);
  assert.equal(isAmountNegative("0.00"), false);
  assert.equal(isAmountNegative("1200"), false);
  assert.equal(isAmountNegative("abc"), false);
});

test("period list helpers sort, filter, and count statuses", () => {
  const base = {
    name: "Periode",
    end_date: "2026-12-31",
    initial_amount: "1000000",
    approved_at: null,
    activated_at: null,
    completed_at: null,
    created_at: null,
    updated_at: null,
  };
  const periods = [
    { ...base, id: 1, start_date: "2026-10-01", status: "completed" },
    { ...base, id: 2, start_date: "2026-12-01", status: "active" },
    { ...base, id: 3, start_date: "2026-12-01", status: "draft" },
  ];

  const sorted = sortBudgetPeriods(periods);

  assert.deepEqual(sorted.map((period) => period.id), [3, 2, 1]);
  assert.deepEqual(periods.map((period) => period.id), [1, 2, 3]);
  assert.deepEqual(
    filterBudgetPeriodsByStatus(periods, "draft").map((period) => period.id),
    [3],
  );
  assert.equal(filterBudgetPeriodsByStatus(periods, "all").length, 3);
  assert.deepEqual(countPeriodsByStatus(periods), {
    all: 3,
    draft: 1,
    active: 1,
    completed: 1,
  });
});

test("readOptionalJsonObject accepts empty bodies and rejects invalid objects", async () => {
  const empty = new Request("http://localhost/api/budget-periods/1/approve", {
    method: "POST",
  });

  assert.equal(await readOptionalJsonObject(empty), undefined);

  const whitespace = new Request("http://localhost/api/budget-periods/1/approve", {
    method: "POST",
    body: "   ",
  });

  assert.equal(await readOptionalJsonObject(whitespace), undefined);

  const valid = new Request("http://localhost/api/budget-periods/1/approve", {
    method: "POST",
    body: JSON.stringify({ note: "ok" }),
  });

  assert.deepEqual(await readOptionalJsonObject(valid), { note: "ok" });

  for (const body of ["[]", "\"text\"", "123", "{invalid"]) {
    const invalid = new Request("http://localhost/api/budget-periods/1/approve", {
      method: "POST",
      body,
    });

    assert.equal(await readOptionalJsonObject(invalid), null);
  }
});
