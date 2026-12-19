"use client";

import { ChartLine } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/budget-periods/charts/chart-card";
import { ChartDataTable } from "@/components/budget-periods/charts/chart-data-table";
import { ChartEmptyState } from "@/components/budget-periods/charts/chart-empty-state";
import { ChartLegend } from "@/components/budget-periods/charts/chart-legend";
import { ChartTooltipCard } from "@/components/budget-periods/charts/chart-tooltip";
import { CHART_COLORS } from "@/components/budget-periods/charts/chart-theme";
import {
  buildSpendingTrendData,
  formatChartCurrencyFromCents,
  formatCompactCurrency,
  hasSpendingActivity,
  type SpendingTrendDatum,
} from "@/lib/finance/budget-charts";
import type { BudgetSummary } from "@/types/finance";

interface SpendingTrendChartProps {
  summary: BudgetSummary;
}

interface TooltipState {
  active?: boolean;
  payload?: Array<{ payload?: unknown }>;
}

function TrendTooltip({ active, payload }: TooltipState) {
  if (!active || !payload?.length) {
    return null;
  }

  const datum = payload[0]?.payload as SpendingTrendDatum | undefined;

  if (!datum) {
    return null;
  }

  return (
    <ChartTooltipCard
      title={datum.fullLabel}
      rows={[
        {
          label: "Kumulatif",
          value: formatChartCurrencyFromCents(datum.cumulativeCents),
          marker: { color: CHART_COLORS.cumulativeSpend },
        },
        {
          label: "Harian",
          value: formatChartCurrencyFromCents(datum.amountCents),
          marker: { color: CHART_COLORS.dailySpend, dashed: true },
        },
      ]}
    />
  );
}

export function BudgetSpendingTrendChart({
  summary,
}: SpendingTrendChartProps) {
  const data = buildSpendingTrendData(summary);
  const showChart = data.length > 0 && hasSpendingActivity(summary);

  return (
    <ChartCard
      titleId="spending-trend-chart-heading"
      eyebrow="Kronologis"
      title="Tren pengeluaran"
      description="Pengeluaran aktual harian dan kumulatif sepanjang periode. Hanya transaksi pengeluaran milikmu di dalam rentang tanggal periode yang dihitung."
      badge={
        <span className="neo-chip bg-surface">{data.length} hari</span>
      }
    >
      {!showChart ? (
        <ChartEmptyState
          icon={ChartLine}
          title="Belum ada pengeluaran pada periode ini"
          description="Garis tren muncul setelah ada transaksi pengeluaran bertanggal di dalam rentang periode."
        />
      ) : (
        <>
          <ChartLegend
            ariaLabel="Legenda tren pengeluaran"
            items={[
              {
                label: "Kumulatif",
                color: CHART_COLORS.cumulativeSpend,
              },
              {
                label: "Harian",
                color: CHART_COLORS.dailySpend,
                dashed: true,
              },
            ]}
          />

          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data}
                margin={{ top: 8, right: 12, bottom: 4, left: 0 }}
                accessibilityLayer
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={CHART_COLORS.grid}
                />
                <XAxis
                  dataKey="label"
                  minTickGap={24}
                  tick={{ fontSize: 11, fontWeight: 700, fill: CHART_COLORS.ink }}
                  tickLine={false}
                  axisLine={{ stroke: CHART_COLORS.ink, strokeWidth: 2 }}
                />
                <YAxis
                  width={76}
                  tickFormatter={(value: number) => formatCompactCurrency(value)}
                  tick={{ fontSize: 11, fontWeight: 700, fill: CHART_COLORS.ink }}
                  tickLine={false}
                  axisLine={{ stroke: CHART_COLORS.ink, strokeWidth: 2 }}
                />
                <Tooltip
                  content={<TrendTooltip />}
                  cursor={{
                    stroke: CHART_COLORS.ink,
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                  wrapperStyle={{ zIndex: 10, outline: "none" }}
                />
                <Line
                  type="monotone"
                  dataKey="cumulativeCents"
                  name="Kumulatif"
                  stroke={CHART_COLORS.cumulativeSpend}
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 4, stroke: CHART_COLORS.ink, strokeWidth: 2 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="amountCents"
                  name="Harian"
                  stroke={CHART_COLORS.dailySpend}
                  strokeWidth={3}
                  strokeDasharray="7 4"
                  dot={false}
                  activeDot={{ r: 4, stroke: CHART_COLORS.ink, strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <ChartDataTable
            caption="Rincian pengeluaran harian dan kumulatif sepanjang periode"
            columns={[
              { label: "Tanggal" },
              { label: "Harian", align: "right" },
              { label: "Kumulatif", align: "right" },
            ]}
            rows={data.map((item) => ({
              key: item.date,
              cells: [
                item.fullLabel,
                formatChartCurrencyFromCents(item.amountCents),
                formatChartCurrencyFromCents(item.cumulativeCents),
              ],
            }))}
            scrollable
          />
        </>
      )}
    </ChartCard>
  );
}
