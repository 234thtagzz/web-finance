"use client";

import { ChartColumnBig } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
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
import { CATEGORY_STATUS_LABELS } from "@/lib/finance/budget";
import {
  buildPlannedVsActualData,
  formatChartCurrencyFromCents,
  formatCompactCurrency,
  truncateChartLabel,
  type PlannedActualDatum,
} from "@/lib/finance/budget-charts";
import type { BudgetSummary } from "@/types/finance";

interface PlannedVsActualChartProps {
  summary: BudgetSummary;
}

interface TooltipState {
  active?: boolean;
  payload?: Array<{ payload?: unknown }>;
}

function PlannedActualTooltip({ active, payload }: TooltipState) {
  if (!active || !payload?.length) {
    return null;
  }

  const datum = payload[0]?.payload as PlannedActualDatum | undefined;

  if (!datum) {
    return null;
  }

  return (
    <ChartTooltipCard
      title={datum.categoryName}
      rows={[
        {
          label: "Rencana",
          value: formatChartCurrencyFromCents(datum.plannedCents),
          marker: { color: CHART_COLORS.planned },
        },
        {
          label: "Aktual",
          value: formatChartCurrencyFromCents(datum.actualCents),
          marker: { color: CHART_COLORS.actual },
        },
        { label: "Status", value: CATEGORY_STATUS_LABELS[datum.status] },
      ]}
    />
  );
}

export function BudgetPlannedVsActualChart({
  summary,
}: PlannedVsActualChartProps) {
  const data = buildPlannedVsActualData(summary);
  const chartHeight = Math.max(220, data.length * 62 + 36);

  return (
    <ChartCard
      titleId="planned-actual-chart-heading"
      eyebrow="Perbandingan"
      title="Rencana vs aktual"
      description="Membandingkan alokasi rencana tiap kategori dengan pengeluaran aktual dari transaksi bertanggal di dalam periode."
      badge={
        data.length > 0 ? (
          <span className="neo-chip bg-surface">{data.length} kategori</span>
        ) : undefined
      }
    >
      {data.length === 0 ? (
        <ChartEmptyState
          icon={ChartColumnBig}
          title="Belum ada rencana atau realisasi"
          description="Tambahkan alokasi anggaran atau catat transaksi pengeluaran di dalam rentang periode untuk membandingkan rencana dan aktual."
        />
      ) : (
        <>
          <ChartLegend
            ariaLabel="Legenda rencana dan aktual"
            items={[
              { label: "Rencana", color: CHART_COLORS.planned },
              { label: "Aktual", color: CHART_COLORS.actual },
            ]}
          />

          <div className="w-full min-w-0" style={{ height: chartHeight }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 4, right: 16, bottom: 4, left: 4 }}
                barGap={4}
                accessibilityLayer
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke={CHART_COLORS.grid}
                />
                <XAxis
                  type="number"
                  tickFormatter={(value: number) => formatCompactCurrency(value)}
                  tick={{ fontSize: 11, fontWeight: 700, fill: CHART_COLORS.ink }}
                  tickLine={false}
                  axisLine={{ stroke: CHART_COLORS.ink, strokeWidth: 2 }}
                />
                <YAxis
                  type="category"
                  dataKey="categoryName"
                  width={96}
                  tickFormatter={(value: string) => truncateChartLabel(value)}
                  tick={{ fontSize: 11, fontWeight: 700, fill: CHART_COLORS.ink }}
                  tickLine={false}
                  axisLine={{ stroke: CHART_COLORS.ink, strokeWidth: 2 }}
                />
                <Tooltip
                  content={<PlannedActualTooltip />}
                  cursor={{ fill: "rgba(23, 23, 23, 0.06)" }}
                  wrapperStyle={{ zIndex: 10, outline: "none" }}
                />
                <Bar
                  dataKey="plannedCents"
                  name="Rencana"
                  fill={CHART_COLORS.planned}
                  stroke={CHART_COLORS.ink}
                  strokeWidth={2}
                  radius={[0, 4, 4, 0]}
                  barSize={14}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="actualCents"
                  name="Aktual"
                  fill={CHART_COLORS.actual}
                  stroke={CHART_COLORS.ink}
                  strokeWidth={2}
                  radius={[0, 4, 4, 0]}
                  barSize={14}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ChartDataTable
            caption="Rincian rencana dan realisasi pengeluaran per kategori"
            columns={[
              { label: "Kategori" },
              { label: "Rencana", align: "right" },
              { label: "Aktual", align: "right" },
              { label: "Status" },
            ]}
            rows={data.map((item) => ({
              key: String(item.categoryId),
              cells: [
                item.categoryName,
                formatChartCurrencyFromCents(item.plannedCents),
                formatChartCurrencyFromCents(item.actualCents),
                CATEGORY_STATUS_LABELS[item.status],
              ],
            }))}
          />
        </>
      )}
    </ChartCard>
  );
}
