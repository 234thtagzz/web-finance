"use client";

import { Gauge } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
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
import {
  CHART_COLORS,
  STATUS_COLORS,
} from "@/components/budget-periods/charts/chart-theme";
import {
  CATEGORY_STATUS_LABELS,
  formatUtilization,
} from "@/lib/finance/budget";
import {
  buildUtilizationData,
  formatChartCurrencyFromCents,
  truncateChartLabel,
  utilizationAxisMax,
  type UtilizationDatum,
} from "@/lib/finance/budget-charts";
import type { BudgetCategoryStatus, BudgetSummary } from "@/types/finance";

interface UtilizationChartProps {
  summary: BudgetSummary;
}

interface TooltipState {
  active?: boolean;
  payload?: Array<{ payload?: unknown }>;
}

function UtilizationTooltip({ active, payload }: TooltipState) {
  if (!active || !payload?.length) {
    return null;
  }

  const datum = payload[0]?.payload as UtilizationDatum | undefined;

  if (!datum) {
    return null;
  }

  return (
    <ChartTooltipCard
      title={datum.categoryName}
      rows={[
        {
          label: "Realisasi",
          value: `${formatChartCurrencyFromCents(datum.actualCents)} (${datum.utilizationLabel})`,
          marker: { color: STATUS_COLORS[datum.status] },
        },
        {
          label: "Rencana",
          value: formatChartCurrencyFromCents(datum.plannedCents),
        },
        { label: "Status", value: CATEGORY_STATUS_LABELS[datum.status] },
        ...(datum.alertThreshold
          ? [
              {
                label: "Ambang peringatan",
                value: formatUtilization(datum.alertThreshold),
              },
            ]
          : []),
      ]}
    />
  );
}

export function BudgetUtilizationChart({ summary }: UtilizationChartProps) {
  const data = buildUtilizationData(summary);
  const axisMax = utilizationAxisMax(data);
  const chartHeight = Math.max(200, data.length * 60 + 44);
  const statuses = Array.from(
    new Set<BudgetCategoryStatus>(data.map((item) => item.status)),
  );

  return (
    <ChartCard
      titleId="utilization-chart-heading"
      eyebrow="Status server"
      title="Utilisasi kategori"
      description="Persentase realisasi terhadap rencana per kategori. Warna batang mengikuti status yang dihitung server; garis putus-putus menandai batas 100%."
      badge={
        <span className="neo-chip bg-surface">{data.length} kategori</span>
      }
    >
      {data.length === 0 ? (
        <ChartEmptyState
          icon={Gauge}
          title="Belum ada alokasi untuk dihitung utilisasinya"
          description="Tambahkan alokasi anggaran dengan nominal lebih dari Rp 0,00 agar utilisasi kategori dapat ditampilkan."
        />
      ) : (
        <>
          <ChartLegend
            ariaLabel="Legenda status kategori"
            items={statuses.map((status) => ({
              label: CATEGORY_STATUS_LABELS[status],
              color: STATUS_COLORS[status],
            }))}
          />

          <div className="w-full min-w-0" style={{ height: chartHeight }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 8, right: 56, bottom: 4, left: 4 }}
                accessibilityLayer
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke={CHART_COLORS.grid}
                />
                <XAxis
                  type="number"
                  domain={[0, axisMax]}
                  tickFormatter={(value: number) => `${value}%`}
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
                  content={<UtilizationTooltip />}
                  cursor={{ fill: "rgba(23, 23, 23, 0.06)" }}
                  wrapperStyle={{ zIndex: 10, outline: "none" }}
                />
                <ReferenceLine
                  x={100}
                  stroke={CHART_COLORS.ink}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  label={{
                    value: "100%",
                    position: "top",
                    fontSize: 10,
                    fontWeight: 700,
                    fill: CHART_COLORS.ink,
                  }}
                />
                <Bar
                  dataKey="utilizationValue"
                  name="Utilisasi"
                  stroke={CHART_COLORS.ink}
                  strokeWidth={2}
                  radius={[0, 4, 4, 0]}
                  barSize={16}
                  isAnimationActive={false}
                >
                  {data.map((item) => (
                    <Cell
                      key={item.categoryId}
                      fill={STATUS_COLORS[item.status]}
                    />
                  ))}
                  <LabelList
                    dataKey="utilizationLabel"
                    position="right"
                    fill={CHART_COLORS.ink}
                    fontSize={11}
                    fontWeight={700}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ChartDataTable
            caption="Rincian utilisasi dan status per kategori dari server"
            columns={[
              { label: "Kategori" },
              { label: "Rencana", align: "right" },
              { label: "Aktual", align: "right" },
              { label: "Utilisasi", align: "right" },
              { label: "Status" },
            ]}
            rows={data.map((item) => ({
              key: String(item.categoryId),
              cells: [
                item.categoryName,
                formatChartCurrencyFromCents(item.plannedCents),
                formatChartCurrencyFromCents(item.actualCents),
                item.utilizationLabel,
                CATEGORY_STATUS_LABELS[item.status],
              ],
            }))}
          />
        </>
      )}
    </ChartCard>
  );
}
