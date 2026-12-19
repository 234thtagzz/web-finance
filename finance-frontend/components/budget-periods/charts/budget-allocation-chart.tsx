"use client";

import { ChartPie } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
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
  buildAllocationChartData,
  formatChartCurrencyFromCents,
  formatCompactCurrency,
  type AllocationSegment,
} from "@/lib/finance/budget-charts";
import type { BudgetSummary } from "@/types/finance";

interface AllocationChartProps {
  summary: BudgetSummary;
}

interface TooltipState {
  active?: boolean;
  payload?: Array<{ payload?: unknown }>;
}

function AllocationTooltip({ active, payload }: TooltipState) {
  if (!active || !payload?.length) {
    return null;
  }

  const segment = payload[0]?.payload as AllocationSegment | undefined;

  if (!segment) {
    return null;
  }

  return (
    <ChartTooltipCard
      title={segment.label}
      rows={[
        {
          label: "Jumlah",
          value: formatChartCurrencyFromCents(segment.amountCents),
          marker: { color: STATUS_COLORS[segment.kind] },
        },
        { label: "Porsi dana", value: segment.percentageLabel },
      ]}
    />
  );
}

export function BudgetAllocationChart({ summary }: AllocationChartProps) {
  const data = buildAllocationChartData(summary);

  return (
    <ChartCard
      titleId="allocation-chart-heading"
      eyebrow="Komposisi"
      title="Alokasi dana"
      description="Rencana anggaran per kategori ditambah dana tersedia yang belum dialokasikan. Alokasi bukan transaksi dan tidak mengubah realisasi."
      badge={
        data.segments.length > 0 ? (
          <span className="neo-chip bg-surface">{data.segments.length} pos</span>
        ) : undefined
      }
    >
      {data.segments.length === 0 ? (
        <ChartEmptyState
          icon={ChartPie}
          title="Belum ada dana untuk dialokasikan"
          description="Isi dana awal periode atau tambahkan alokasi anggaran per kategori untuk melihat komposisi dana."
        />
      ) : (
        <>
          {data.overAllocatedCents > 0 ? (
            <p
              role="note"
              className="rounded-[6px] border-[3px] border-ink bg-danger-soft px-3 py-2 text-xs font-bold leading-relaxed text-danger"
            >
              Alokasi melebihi dana tersedia sebesar{" "}
              {formatChartCurrencyFromCents(data.overAllocatedCents)}. Irisan dana
              belum dialokasikan tidak ditampilkan.
            </p>
          ) : null}

          <div className="relative mx-auto h-[250px] w-full min-w-0 max-w-[420px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart accessibilityLayer>
                <Pie
                  data={data.segments}
                  dataKey="amountCents"
                  nameKey="label"
                  innerRadius="58%"
                  outerRadius="84%"
                  paddingAngle={2}
                  stroke={CHART_COLORS.ink}
                  strokeWidth={3}
                  isAnimationActive={false}
                >
                  {data.segments.map((segment) => (
                    <Cell
                      key={segment.key}
                      fill={STATUS_COLORS[segment.kind]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={<AllocationTooltip />}
                  wrapperStyle={{ zIndex: 10, outline: "none" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-12 text-center">
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                Total dana
              </span>
              <span className="font-display text-xl font-black leading-tight">
                {formatCompactCurrency(data.totalCents)}
              </span>
            </div>
          </div>

          <ChartLegend
            ariaLabel="Legenda alokasi dana"
            items={data.segments.map((segment) => ({
              label: segment.label,
              color: STATUS_COLORS[segment.kind],
              value: segment.percentageLabel,
            }))}
          />

          <ChartDataTable
            caption="Rincian alokasi dana per kategori dan dana belum dialokasikan"
            columns={[
              { label: "Pos" },
              { label: "Jumlah", align: "right" },
              { label: "Porsi", align: "right" },
            ]}
            rows={data.segments.map((segment) => ({
              key: segment.key,
              cells: [
                segment.label,
                formatChartCurrencyFromCents(segment.amountCents),
                segment.percentageLabel,
              ],
            }))}
          />
        </>
      )}
    </ChartCard>
  );
}
