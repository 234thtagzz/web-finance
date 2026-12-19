import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildAllocationChartData,
  buildPlannedVsActualData,
  buildSpendingTrendData,
  buildUtilizationData,
  formatChartCurrencyFromCents,
  formatCompactCurrency,
  hasSpendingActivity,
  parseSignedAmountToCents,
  truncateChartLabel,
  utilizationAxisMax,
} from "../lib/finance/budget-charts.ts";

function category(overrides) {
  return {
    category_id: 1,
    category_name: "Kategori",
    has_budget: true,
    planned_amount: "0.00",
    actual_amount: "0.00",
    remaining_amount: "0.00",
    utilization_percentage: null,
    alert_threshold: null,
    status: "safe",
    ...overrides,
  };
}

function summary(overrides = {}) {
  return {
    categories: [],
    daily_spending: [],
    unallocated_funds: "0.00",
    total_actual_expenses: "0.00",
    ...overrides,
  };
}

test("parseSignedAmountToCents handles signed decimal strings without floats", () => {
  assert.equal(parseSignedAmountToCents("125000.75"), 12500075);
  assert.equal(parseSignedAmountToCents("-125000.75"), -12500075);
  assert.equal(parseSignedAmountToCents("-0.01"), -1);
  assert.equal(parseSignedAmountToCents("0.00"), 0);
  assert.equal(parseSignedAmountToCents(null), null);
  assert.equal(parseSignedAmountToCents("-"), null);
  assert.equal(parseSignedAmountToCents("abc"), null);
});

test("buildAllocationChartData combines planned categories with unallocated funds", () => {
  const data = buildAllocationChartData(
    summary({
      categories: [
        category({
          category_id: 1,
          category_name: "Makan",
          planned_amount: "60000.00",
          actual_amount: "30000.00",
          status: "safe",
        }),
        category({
          category_id: 2,
          category_name: "Transport",
          planned_amount: "40000.00",
          actual_amount: "35000.00",
          status: "near_limit",
        }),
        category({
          category_id: 3,
          category_name: "Jajan",
          has_budget: false,
          planned_amount: "0.00",
          actual_amount: "5000.00",
          status: "unallocated",
        }),
      ],
      unallocated_funds: "50000.00",
    }),
  );

  assert.equal(data.totalCents, 15000000);
  assert.equal(data.overAllocatedCents, 0);
  assert.deepEqual(
    data.segments.map((segment) => ({
      key: segment.key,
      label: segment.label,
      amountCents: segment.amountCents,
      kind: segment.kind,
      percentageLabel: segment.percentageLabel,
    })),
    [
      {
        key: "category-1",
        label: "Makan",
        amountCents: 6000000,
        kind: "safe",
        percentageLabel: "40,0%",
      },
      {
        key: "category-2",
        label: "Transport",
        amountCents: 4000000,
        kind: "near_limit",
        percentageLabel: "26,7%",
      },
      {
        key: "unallocated-funds",
        label: "Belum dialokasikan",
        amountCents: 5000000,
        kind: "unallocated_funds",
        percentageLabel: "33,3%",
      },
    ],
  );
});

test("buildAllocationChartData keeps over-allocation out of the donut and reports it", () => {
  const data = buildAllocationChartData(
    summary({
      categories: [
        category({
          category_id: 1,
          category_name: "Makan",
          planned_amount: "100000.00",
          status: "safe",
        }),
      ],
      unallocated_funds: "-5000.00",
    }),
  );

  assert.equal(data.totalCents, 10000000);
  assert.equal(data.overAllocatedCents, 500000);
  assert.equal(data.segments.length, 1);
  assert.equal(data.segments[0].percentageLabel, "100,0%");
});

test("buildAllocationChartData returns an empty state for zero funds", () => {
  const empty = buildAllocationChartData(
    summary({
      categories: [category({ planned_amount: "0.00" })],
      unallocated_funds: "0.00",
    }),
  );

  assert.deepEqual(empty.segments, []);
  assert.equal(empty.totalCents, 0);
  assert.equal(empty.overAllocatedCents, 0);
});

test("buildPlannedVsActualData maps cents and drops empty categories", () => {
  const data = buildPlannedVsActualData(
    summary({
      categories: [
        category({
          category_id: 1,
          category_name: "Makan",
          planned_amount: "60000.50",
          actual_amount: "30000.25",
          status: "safe",
        }),
        category({
          category_id: 2,
          category_name: "Kosong",
          planned_amount: "0.00",
          actual_amount: "0.00",
          status: "unallocated",
        }),
        category({
          category_id: 3,
          category_name: "Jajan",
          has_budget: false,
          planned_amount: "0.00",
          actual_amount: "5000.00",
          status: "unallocated",
        }),
      ],
    }),
  );

  assert.deepEqual(
    data.map((item) => ({
      categoryId: item.categoryId,
      plannedCents: item.plannedCents,
      actualCents: item.actualCents,
      status: item.status,
    })),
    [
      { categoryId: 1, plannedCents: 6000050, actualCents: 3000025, status: "safe" },
      { categoryId: 3, plannedCents: 0, actualCents: 500000, status: "unallocated" },
    ],
  );
});

test("buildSpendingTrendData preserves chronological series and formats dates", () => {
  const data = buildSpendingTrendData(
    summary({
      daily_spending: [
        { date: "2026-12-01", amount: "0.00", cumulative_amount: "0.00" },
        { date: "2026-12-02", amount: "100.30", cumulative_amount: "100.30" },
        { date: "2026-12-03", amount: "0.01", cumulative_amount: "100.31" },
      ],
    }),
  );

  assert.deepEqual(
    data.map((item) => ({
      date: item.date,
      label: item.label,
      fullLabel: item.fullLabel,
      amountCents: item.amountCents,
      cumulativeCents: item.cumulativeCents,
    })),
    [
      {
        date: "2026-12-01",
        label: "1 Des",
        fullLabel: "1 Des 2026",
        amountCents: 0,
        cumulativeCents: 0,
      },
      {
        date: "2026-12-02",
        label: "2 Des",
        fullLabel: "2 Des 2026",
        amountCents: 10030,
        cumulativeCents: 10030,
      },
      {
        date: "2026-12-03",
        label: "3 Des",
        fullLabel: "3 Des 2026",
        amountCents: 1,
        cumulativeCents: 10031,
      },
    ],
  );
});

test("buildUtilizationData keeps only planned categories and computes the axis", () => {
  const data = buildUtilizationData(
    summary({
      categories: [
        category({
          category_id: 1,
          category_name: "Makan",
          planned_amount: "60000.00",
          actual_amount: "30000.00",
          utilization_percentage: "50.00",
          status: "safe",
        }),
        category({
          category_id: 2,
          category_name: "Transport",
          planned_amount: "40000.00",
          actual_amount: "50000.00",
          utilization_percentage: "125.00",
          alert_threshold: "80.00",
          status: "exceeded",
        }),
        category({
          category_id: 3,
          category_name: "Tanpa rencana",
          planned_amount: "0.00",
          actual_amount: "5000.00",
          utilization_percentage: null,
          status: "unallocated",
        }),
      ],
    }),
  );

  assert.equal(data.length, 2);
  assert.deepEqual(
    data.map((item) => ({
      categoryId: item.categoryId,
      utilizationValue: item.utilizationValue,
      utilizationLabel: item.utilizationLabel,
      status: item.status,
    })),
    [
      { categoryId: 1, utilizationValue: 50, utilizationLabel: "50,00%", status: "safe" },
      {
        categoryId: 2,
        utilizationValue: 125,
        utilizationLabel: "125,00%",
        status: "exceeded",
      },
    ],
  );
  assert.equal(utilizationAxisMax(data), 125);
  assert.equal(utilizationAxisMax([]), 100);
  assert.equal(
    utilizationAxisMax([{ utilizationValue: 40 }, { utilizationValue: 99.2 }]),
    100,
  );
});

test("chart currency formatters keep integer cents as the source", () => {
  assert.equal(formatChartCurrencyFromCents(150000050), "Rp 1.500.000,50");
  assert.equal(formatChartCurrencyFromCents(-12500075), "-Rp 125.000,75");
  assert.equal(formatCompactCurrency(0), "Rp 0");
  assert.equal(formatCompactCurrency(150000000), "Rp 1,5 jt");
  assert.equal(formatCompactCurrency(-2500000), "-Rp 25 rb");
});

test("hasSpendingActivity detects whether expense transactions exist", () => {
  assert.equal(hasSpendingActivity(summary({ total_actual_expenses: "0.00" })), false);
  assert.equal(hasSpendingActivity(summary({ total_actual_expenses: "0.01" })), true);
});

test("truncateChartLabel shortens long axis labels only when needed", () => {
  assert.equal(truncateChartLabel("Makan"), "Makan");
  assert.equal(truncateChartLabel("Kebutuhan Rumah Tangga", 12), "Kebutuhan R…");
  assert.equal(truncateChartLabel("  Transport  "), "Transport");
});
