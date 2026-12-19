import type {
  BudgetCategoryMonitoring,
  BudgetCategoryStatus,
  BudgetSummary,
} from "../../types/finance";
import {
  formatBudgetCurrency,
  formatCentsToAmount,
  formatUtilization,
  parseAmountToCents,
} from "./budget.ts";

export type AllocationSegmentKind = BudgetCategoryStatus | "unallocated_funds";

export interface AllocationSegment {
  key: string;
  label: string;
  amountCents: number;
  kind: AllocationSegmentKind;
  percentageLabel: string;
}

export interface AllocationChartData {
  segments: AllocationSegment[];
  totalCents: number;
  overAllocatedCents: number;
}

export interface PlannedActualDatum {
  categoryId: number;
  categoryName: string;
  plannedCents: number;
  actualCents: number;
  status: BudgetCategoryStatus;
}

export interface SpendingTrendDatum {
  date: string;
  label: string;
  fullLabel: string;
  amountCents: number;
  cumulativeCents: number;
}

export interface UtilizationDatum {
  categoryId: number;
  categoryName: string;
  plannedCents: number;
  actualCents: number;
  utilizationValue: number;
  utilizationLabel: string;
  alertThreshold: string | null;
  status: BudgetCategoryStatus;
}

export interface ChartTableColumn {
  label: string;
  align?: "left" | "right";
}

export interface ChartTableRow {
  key: string;
  cells: string[];
}

export function parseSignedAmountToCents(value: string | null | undefined): number | null {
  if (value === null || value === undefined) {
    return null;
  }

  const trimmed = value.trim();

  if (trimmed.startsWith("-")) {
    const magnitude = parseAmountToCents(trimmed.slice(1));
    return magnitude === null ? null : -magnitude;
  }

  return parseAmountToCents(trimmed);
}

function formatSharePercentage(partCents: number, totalCents: number): string {
  if (totalCents <= 0 || partCents <= 0) {
    return "0,0%";
  }

  const total = BigInt(totalCents);
  const tenths =
    (BigInt(partCents) * BigInt(1000) + total / BigInt(2)) / total;
  const whole = tenths / BigInt(10);
  const decimal = tenths % BigInt(10);

  return `${whole},${decimal}%`;
}

export function formatChartCurrencyFromCents(cents: number): string {
  return formatBudgetCurrency(formatCentsToAmount(Math.trunc(cents)));
}

export function formatCompactCurrency(cents: number): string {
  if (!Number.isFinite(cents)) {
    return "Rp 0";
  }

  const negative = cents < 0;
  const formatted = new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  })
    .format(Math.abs(Math.trunc(cents)) / 100)
    .replace(/\u00a0/g, " ");

  return `${negative ? "-" : ""}Rp ${formatted}`;
}

function formatChartDate(value: string, options: Intl.DateTimeFormatOptions): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return value;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", { ...options, timeZone: "UTC" }).format(date);
}

export function buildAllocationChartData(summary: BudgetSummary): AllocationChartData {
  const segments: AllocationSegment[] = [];
  let totalCents = 0;

  for (const item of summary.categories) {
    const plannedCents = parseAmountToCents(item.planned_amount) ?? 0;

    if (plannedCents <= 0) {
      continue;
    }

    segments.push({
      key: `category-${item.category_id}`,
      label: item.category_name,
      amountCents: plannedCents,
      kind: item.status,
      percentageLabel: "0,0%",
    });
    totalCents += plannedCents;
  }

  const unallocatedCents = parseSignedAmountToCents(summary.unallocated_funds) ?? 0;

  if (unallocatedCents > 0) {
    segments.push({
      key: "unallocated-funds",
      label: "Belum dialokasikan",
      amountCents: unallocatedCents,
      kind: "unallocated_funds",
      percentageLabel: "0,0%",
    });
    totalCents += unallocatedCents;
  }

  for (const segment of segments) {
    segment.percentageLabel = formatSharePercentage(segment.amountCents, totalCents);
  }

  return {
    segments,
    totalCents,
    overAllocatedCents: unallocatedCents < 0 ? -unallocatedCents : 0,
  };
}

export function buildPlannedVsActualData(summary: BudgetSummary): PlannedActualDatum[] {
  return summary.categories
    .map((item: BudgetCategoryMonitoring) => ({
      categoryId: item.category_id,
      categoryName: item.category_name,
      plannedCents: parseAmountToCents(item.planned_amount) ?? 0,
      actualCents: parseAmountToCents(item.actual_amount) ?? 0,
      status: item.status,
    }))
    .filter((item) => item.plannedCents > 0 || item.actualCents > 0);
}

export function buildSpendingTrendData(summary: BudgetSummary): SpendingTrendDatum[] {
  return summary.daily_spending.map((entry) => ({
    date: entry.date,
    label: formatChartDate(entry.date, { day: "numeric", month: "short" }),
    fullLabel: formatChartDate(entry.date, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    amountCents: parseAmountToCents(entry.amount) ?? 0,
    cumulativeCents: parseAmountToCents(entry.cumulative_amount) ?? 0,
  }));
}

export function buildUtilizationData(summary: BudgetSummary): UtilizationDatum[] {
  const items: UtilizationDatum[] = [];

  for (const item of summary.categories) {
    const plannedCents = parseAmountToCents(item.planned_amount) ?? 0;

    if (plannedCents <= 0) {
      continue;
    }

    const parsed = item.utilization_percentage === null
      ? null
      : Number(item.utilization_percentage);
    const utilizationValue =
      parsed !== null && Number.isFinite(parsed) ? parsed : 0;

    items.push({
      categoryId: item.category_id,
      categoryName: item.category_name,
      plannedCents,
      actualCents: parseAmountToCents(item.actual_amount) ?? 0,
      utilizationValue,
      utilizationLabel: formatUtilization(item.utilization_percentage),
      alertThreshold: item.alert_threshold,
      status: item.status,
    });
  }

  return items;
}

export function utilizationAxisMax(data: UtilizationDatum[]): number {
  const max = data.reduce(
    (current, item) => Math.max(current, item.utilizationValue),
    0,
  );

  return Math.max(100, Math.ceil(max));
}

export function truncateChartLabel(value: string, maxLength = 14): string {
  const trimmed = value.trim();

  if (trimmed.length <= maxLength) {
    return trimmed;
  }

  return `${trimmed.slice(0, Math.max(1, maxLength - 1)).trimEnd()}…`;
}

export function hasSpendingActivity(summary: BudgetSummary): boolean {
  return (parseAmountToCents(summary.total_actual_expenses) ?? 0) > 0;
}
