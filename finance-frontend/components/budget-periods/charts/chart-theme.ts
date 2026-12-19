import type { AllocationSegmentKind } from "@/lib/finance/budget-charts";

/**
 * Warna grafik diselaraskan dengan token `@theme` di `app/globals.css`
 * (`accent-green`, `primary`, `danger`, `accent-pink`, `accent-blue`, `ink`,
 * `chart-daily`).
 */
export const CHART_COLORS = {
  safe: "#a3e635",
  near_limit: "#fde047",
  exceeded: "#b91c1c",
  unallocated: "#f9a8d4",
  unallocated_funds: "#93c5fd",
  planned: "#93c5fd",
  actual: "#fde047",
  dailySpend: "#2563eb",
  cumulativeSpend: "#171717",
  ink: "#171717",
  grid: "#d6d3d1",
} as const;

export const STATUS_COLORS: Record<AllocationSegmentKind, string> = {
  safe: CHART_COLORS.safe,
  near_limit: CHART_COLORS.near_limit,
  exceeded: CHART_COLORS.exceeded,
  unallocated: CHART_COLORS.unallocated,
  unallocated_funds: CHART_COLORS.unallocated_funds,
};
