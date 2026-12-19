"use client";

import {
  ArrowLeft,
  CalendarRange,
  CircleAlert,
  CircleCheck,
  Gauge,
  Info,
  PiggyBank,
  RefreshCw,
  Target,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { CategoryStatusChip, DailyStatusChip, PeriodStatusChip } from "@/components/budget-periods/status-chips";
import { BudgetAllocationChart } from "@/components/budget-periods/charts/budget-allocation-chart";
import { BudgetPlannedVsActualChart } from "@/components/budget-periods/charts/budget-planned-vs-actual-chart";
import { BudgetSpendingTrendChart } from "@/components/budget-periods/charts/budget-spending-trend-chart";
import { BudgetUtilizationChart } from "@/components/budget-periods/charts/budget-utilization-chart";
import { useBudgetSummary } from "@/hooks/use-budget-summary";
import {
  CATEGORY_STATUS_LABELS,
  clampPercentage,
  formatBudgetCurrency,
  formatPeriodDateRange,
  formatUtilization,
  isAmountNegative,
  parseAmountToCents,
} from "@/lib/finance/budget";
import type {
  BudgetCategoryMonitoring,
  BudgetCategoryStatus,
  BudgetSummary,
} from "@/types/finance";

interface BudgetMonitorViewProps {
  periodId: string;
}

const CATEGORY_ACCENTS: Record<BudgetCategoryStatus, string> = {
  safe: "bg-accent-green",
  near_limit: "bg-primary",
  exceeded: "bg-danger",
  unallocated: "bg-accent-pink",
};

const CATEGORY_BARS: Record<BudgetCategoryStatus, string> = {
  safe: "bg-accent-green",
  near_limit: "bg-primary",
  exceeded: "bg-danger",
  unallocated: "bg-accent-pink",
};

function guidanceMessage(summary: BudgetSummary): string {
  const limit = formatBudgetCurrency(summary.daily_spending_limit);

  switch (summary.daily_spending_status) {
    case "period_ended":
      return "Periode sudah berakhir. Batas belanja harian tidak berlaku lagi, tetapi realisasi tetap dihitung untuk evaluasi.";
    case "deficit":
      return `Pengeluaran aktual melebihi dana tersedia (dana awal + pemasukan aktual). Batas panduan belanja harian ${limit} sampai dana tersedia kembali.`;
    case "no_funds":
      return `Dana tersedia sudah habis terpakai. Batas panduan belanja harian ${limit}.`;
    case "available":
      return `Dengan ${summary.remaining_days} hari tersisa, kamu dapat membelanjakan hingga ${limit} per hari. Panduan ini memperhitungkan sisa dana dan sisa rencana anggaran yang belum terpakai.`;
  }
}

function categoryNote(item: BudgetCategoryMonitoring): string {
  const actualCents = parseAmountToCents(item.actual_amount) ?? 0;

  if (!item.has_budget) {
    return "Kategori ini belum memiliki alokasi anggaran. Pengeluaran aktualnya tetap dihitung dalam total.";
  }

  if (actualCents > 0) {
    return "Rencana anggaran kategori ini Rp 0,00, tetapi sudah ada pengeluaran aktual.";
  }

  return "Rencana anggaran kategori ini Rp 0,00 dan belum ada pengeluaran aktual.";
}

export function BudgetMonitorView({ periodId }: BudgetMonitorViewProps) {
  const parsedId = /^[1-9]\d*$/.test(periodId) ? Number(periodId) : Number.NaN;
  const numericId = Number.isSafeInteger(parsedId) ? parsedId : null;
  const { summary, isLoading, error, notFound, reload } = useBudgetSummary(numericId);

  if (numericId === null || notFound) {
    return (
      <div className="flex flex-col gap-5">
        <Link
          href="/budget-periods"
          className="neo-link inline-flex w-fit items-center gap-1.5 text-sm"
        >
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={2.5} />
          <span>Kembali ke periode anggaran</span>
        </Link>
        <section className="neo-card flex flex-col items-start gap-4 p-6 sm:p-8">
          <span className="neo-border-2 neo-shadow-sm flex size-12 items-center justify-center rounded-[6px] bg-danger-soft text-danger">
            <CircleAlert aria-hidden="true" className="size-6" strokeWidth={2.5} />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold">
              Ringkasan periode tidak ditemukan
            </h1>
            <p className="text-sm leading-relaxed text-muted">
              Periode ini tidak ada atau bukan milik akunmu.
            </p>
          </div>
          <Link href="/budget-periods" className="neo-btn neo-btn-primary">
            <span>Kembali ke daftar periode</span>
          </Link>
        </section>
      </div>
    );
  }

  if (isLoading && !summary) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="flex flex-col gap-5"
      >
        <span className="sr-only">Memuat ringkasan anggaran...</span>
        <div className="neo-card min-h-[220px] animate-pulse bg-accent-green p-6 sm:p-8" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="neo-card min-h-[150px] animate-pulse bg-background p-5"
            />
          ))}
        </div>
        <div className="neo-card min-h-[260px] animate-pulse p-5" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="neo-card min-h-[320px] animate-pulse bg-background p-5" />
          <div className="neo-card min-h-[320px] animate-pulse bg-background p-5" />
        </div>
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="flex flex-col gap-5">
        <Link
          href="/budget-periods"
          className="neo-link inline-flex w-fit items-center gap-1.5 text-sm"
        >
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={2.5} />
          <span>Kembali ke periode anggaran</span>
        </Link>
        <section className="neo-card flex flex-col items-start gap-4 p-6 sm:p-8">
          <span className="neo-border-2 neo-shadow-sm flex size-12 items-center justify-center rounded-[6px] bg-danger-soft text-danger">
            <CircleAlert aria-hidden="true" className="size-6" strokeWidth={2.5} />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-xl font-bold">
              Ringkasan anggaran gagal dimuat
            </h1>
            <p className="text-sm leading-relaxed text-muted">{error}</p>
          </div>
          <button type="button" onClick={reload} className="neo-btn neo-btn-primary">
            <RefreshCw aria-hidden="true" className="size-5" strokeWidth={2.5} />
            <span>Coba lagi</span>
          </button>
        </section>
      </div>
    );
  }

  if (!summary) {
    return null;
  }

  const { period, status_counts: statusCounts, categories, alerts } = summary;
  const remainingNegative = isAmountNegative(summary.remaining_funds);
  const statusCountEntries = Object.entries(statusCounts) as Array<
    [BudgetCategoryStatus, number]
  >;

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/budget-periods"
          className="neo-link inline-flex w-fit items-center gap-1.5 text-sm"
        >
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={2.5} />
          <span>Kembali ke periode anggaran</span>
        </Link>
        <Link
          href={`/budget-periods/${period.id}`}
          className="neo-btn neo-btn-surface min-h-[42px] px-4 py-2 text-sm"
        >
          <span>Kelola periode</span>
        </Link>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-[6px] border-[3px] border-ink bg-danger-soft p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm font-bold text-danger">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="neo-btn neo-btn-surface min-h-[42px] w-fit px-4 py-2 text-sm"
          >
            <RefreshCw aria-hidden="true" className="size-4" strokeWidth={2.5} />
            <span>Muat ulang</span>
          </button>
        </div>
      ) : null}

      <section
        aria-labelledby="monitor-heading"
        className="neo-card relative overflow-hidden bg-accent-green p-6 sm:p-8"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-10 hidden size-32 rotate-12 rounded-[8px] border-[3px] border-ink bg-primary lg:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 right-32 hidden size-20 rotate-45 border-[3px] border-ink bg-accent-blue lg:block"
        />
        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="neo-chip bg-surface">
              <Gauge aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
              Pemantauan anggaran
            </span>
            <PeriodStatusChip status={period.status} />
            <DailyStatusChip status={summary.daily_spending_status} />
          </div>
          <div className="flex flex-col gap-1.5">
            <h1
              id="monitor-heading"
              className="font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl"
            >
              {period.name}
            </h1>
            <p className="flex items-center gap-2 text-sm font-semibold text-ink/85">
              <CalendarRange aria-hidden="true" className="size-4" strokeWidth={2.5} />
              <span>{formatPeriodDateRange(period.start_date, period.end_date)}</span>
            </p>
          </div>
          <p className="max-w-[62ch] text-sm font-medium leading-relaxed text-ink/85">
            Realisasi dihitung di server dari transaksi milikmu yang tanggalnya
            berada di dalam rentang periode. Transaksi yang dicatat terlambat tetap
            tercermin pada ringkasan.
          </p>
        </div>
      </section>

      <section aria-label="Statistik utama anggaran" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article
          className={`neo-card flex flex-col gap-3 p-5 shadow-[5px_5px_0_0_#171717] ${
            remainingNegative ? "bg-danger-soft" : "bg-primary"
          }`}
        >
          <span className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
            <Wallet aria-hidden="true" className="size-4" strokeWidth={2.5} />
            Sisa dana
          </span>
          <p
            className={`font-display text-3xl font-black leading-tight ${
              remainingNegative ? "text-danger" : ""
            }`}
          >
            {formatBudgetCurrency(summary.remaining_funds)}
          </p>
          <p className="text-xs font-semibold text-muted">
            Dana tersedia: {formatBudgetCurrency(summary.available_funds)}
          </p>
        </article>

        <article className="neo-card flex flex-col gap-3 bg-surface p-5 shadow-[5px_5px_0_0_#171717]">
          <span className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
            <Target aria-hidden="true" className="size-4" strokeWidth={2.5} />
            Batas belanja harian
          </span>
          <p className="font-display text-3xl font-black leading-tight">
            {formatBudgetCurrency(summary.daily_spending_limit)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <DailyStatusChip status={summary.daily_spending_status} />
            <span className="text-xs font-semibold text-muted">
              {summary.remaining_days > 0
                ? `${summary.remaining_days} hari tersisa`
                : "Tidak ada hari tersisa"}
            </span>
          </div>
        </article>

        <article className="neo-card flex flex-col gap-3 bg-surface p-5 shadow-[5px_5px_0_0_#171717]">
          <span className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
            <PiggyBank aria-hidden="true" className="size-4" strokeWidth={2.5} />
            Pengeluaran aktual
          </span>
          <p className="font-display text-3xl font-black leading-tight">
            {formatBudgetCurrency(summary.total_actual_expenses)}
          </p>
          <p className="text-xs font-semibold text-muted">
            Dari rencana {formatBudgetCurrency(summary.total_planned_expenses)} ·
            realisasi {formatUtilization(summary.budget_utilization_percentage)}
          </p>
        </article>

        <article className="neo-card flex flex-col gap-3 bg-surface p-5 shadow-[5px_5px_0_0_#171717]">
          <span className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
            <CircleAlert aria-hidden="true" className="size-4" strokeWidth={2.5} />
            Dana belum dialokasikan
          </span>
          <p className="font-display text-3xl font-black leading-tight">
            {formatBudgetCurrency(summary.unallocated_funds)}
          </p>
          <p className="text-xs font-semibold text-muted">
            Dana tersedia yang belum masuk rencana anggaran
          </p>
        </article>
      </section>

      <section
        aria-label="Rincian dana periode"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {[
          { label: "Dana awal", value: summary.initial_amount, accent: "bg-primary" },
          { label: "Pemasukan aktual", value: summary.actual_income, accent: "bg-accent-green" },
          {
            label: "Total rencana",
            value: summary.total_planned_expenses,
            accent: "bg-accent-blue",
          },
          {
            label: "Sisa rencana belum terpakai",
            value: summary.remaining_planned_budget,
            accent: "bg-accent-pink",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="flex flex-col gap-1.5 rounded-[6px] border-[3px] border-ink bg-surface px-4 py-3 shadow-[3px_3px_0_0_#171717]"
          >
            <span className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
              <span
                aria-hidden="true"
                className={`neo-border-2 size-3 rotate-45 rounded-[2px] ${item.accent}`}
              />
              {item.label}
            </span>
            <span className="font-display text-xl font-black leading-tight">
              {formatBudgetCurrency(item.value)}
            </span>
          </div>
        ))}
      </section>

      <section aria-labelledby="charts-heading" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
              Visualisasi
            </span>
            <h2
              id="charts-heading"
              className="font-display text-2xl font-bold tracking-tight"
            >
              Grafik pemantauan anggaran
            </h2>
          </div>
          <span className="neo-chip bg-surface">Data server</span>
        </div>

        <div className="grid min-w-0 gap-5 lg:grid-cols-2">
          <BudgetAllocationChart summary={summary} />
          <BudgetPlannedVsActualChart summary={summary} />
          <div className="min-w-0 lg:col-span-2">
            <BudgetSpendingTrendChart summary={summary} />
          </div>
          <div className="min-w-0 lg:col-span-2">
            <BudgetUtilizationChart summary={summary} />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="guidance-heading"
        className="neo-card flex flex-col gap-3 bg-background p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="guidance-heading" className="font-display text-xl font-bold tracking-tight">
            Panduan belanja harian
          </h2>
          <DailyStatusChip status={summary.daily_spending_status} />
        </div>
        <p className="max-w-[72ch] text-sm font-medium leading-relaxed text-ink">
          {guidanceMessage(summary)}
        </p>
        <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} />
          <span>
            Dana tersedia = dana awal + pemasukan aktual. Sisa dana = dana tersedia
            − pengeluaran aktual. Batas belanja harian dibagi rata ke sisa hari
            periode dan dibulatkan ke bawah per sen. Bila periode sudah berakhir
            atau dana tidak tersedia, batasnya Rp 0,00.
          </span>
        </p>
      </section>

      <section aria-labelledby="alerts-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
              Perhatian
            </span>
            <h2 id="alerts-heading" className="font-display text-2xl font-bold tracking-tight">
              Peringatan anggaran
            </h2>
          </div>
          <span className="neo-chip bg-surface">{alerts.length} peringatan</span>
        </div>

        {alerts.length === 0 ? (
          <div className="flex items-start gap-3 rounded-[6px] border-[3px] border-ink bg-accent-green p-4 shadow-[3px_3px_0_0_#171717]">
            <span className="neo-border-2 flex size-10 shrink-0 items-center justify-center rounded-[6px] bg-surface">
              <CircleCheck aria-hidden="true" className="size-5" strokeWidth={2.5} />
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="font-display text-base font-bold">
                Tidak ada peringatan anggaran
              </p>
              <p className="text-sm font-medium text-ink/85">
                Pengeluaran kategori anggaran masih di bawah ambang peringatan dan
                tidak ada kategori tanpa alokasi yang terpakai.
              </p>
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {alerts.map((alert) => (
              <li
                key={alert.category_id}
                className={`flex flex-col gap-3 rounded-[6px] border-[3px] border-ink p-4 shadow-[3px_3px_0_0_#171717] sm:flex-row sm:items-start sm:justify-between ${
                  alert.status === "exceeded"
                    ? "bg-danger-soft"
                    : alert.status === "near_limit"
                      ? "bg-primary"
                      : "bg-accent-pink"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="neo-border-2 flex size-9 shrink-0 items-center justify-center rounded-[6px] bg-surface text-ink">
                    <TriangleAlert
                      aria-hidden="true"
                      className="size-5"
                      strokeWidth={2.5}
                    />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <p className="font-display text-base font-bold">
                      {alert.category_name}
                    </p>
                    <p className="text-sm font-medium leading-relaxed">
                      {alert.message}
                    </p>
                  </div>
                </div>
                <CategoryStatusChip status={alert.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="categories-heading" className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
              Realisasi
            </span>
            <h2
              id="categories-heading"
              className="font-display text-2xl font-bold tracking-tight"
            >
              Realisasi per kategori
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {statusCountEntries.map(([status, count]) => (
              <span key={status} className="neo-chip bg-surface">
                {CATEGORY_STATUS_LABELS[status]}: {count}
              </span>
            ))}
          </div>
        </div>

        {categories.length === 0 ? (
          <div className="neo-card flex flex-col items-center gap-3 border-dashed px-5 py-9 text-center">
            <span className="neo-border-2 flex size-12 items-center justify-center rounded-[6px] bg-accent-blue">
              <PiggyBank aria-hidden="true" className="size-6" strokeWidth={2.5} />
            </span>
            <div className="flex max-w-md flex-col gap-1">
              <p className="font-display text-lg font-bold">
                Belum ada aktivitas kategori pada periode ini
              </p>
              <p className="text-sm leading-relaxed text-muted">
                Tambahkan alokasi anggaran atau catat transaksi bertanggal di dalam
                rentang periode untuk melihat realisasi per kategori.
              </p>
            </div>
            <Link
              href={`/budget-periods/${period.id}`}
              className="neo-btn neo-btn-primary min-h-[42px] px-4 py-2 text-sm"
            >
              <span>Kelola alokasi periode</span>
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-4">
            {categories.map((item) => {
              const plannedCents = parseAmountToCents(item.planned_amount) ?? 0;
              const utilizationWidth = clampPercentage(item.utilization_percentage);
              const remainingNegativeForItem = isAmountNegative(item.remaining_amount);

              return (
                <li
                  key={item.category_id}
                  className="neo-card flex flex-col gap-4 p-4 shadow-[4px_4px_0_0_#171717] sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`neo-border-2 size-4 shrink-0 rotate-45 rounded-[3px] ${CATEGORY_ACCENTS[item.status]}`}
                      />
                      <h3 className="font-display text-lg font-bold">
                        {item.category_name}
                      </h3>
                      {!item.has_budget ? (
                        <span className="neo-chip bg-surface">Tanpa rencana</span>
                      ) : null}
                    </div>
                    <CategoryStatusChip status={item.status} />
                  </div>

                  <dl className="grid gap-3 text-sm sm:grid-cols-3">
                    <div className="rounded-[6px] border-[2px] border-ink bg-background px-3 py-2">
                      <dt className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                        Rencana
                      </dt>
                      <dd className="font-display text-base font-black">
                        {item.has_budget
                          ? formatBudgetCurrency(item.planned_amount)
                          : "Tanpa alokasi"}
                      </dd>
                    </div>
                    <div className="rounded-[6px] border-[2px] border-ink bg-background px-3 py-2">
                      <dt className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                        Aktual
                      </dt>
                      <dd className="font-display text-base font-black">
                        {formatBudgetCurrency(item.actual_amount)}
                      </dd>
                    </div>
                    <div className="rounded-[6px] border-[2px] border-ink bg-background px-3 py-2">
                      <dt className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                        Sisa
                      </dt>
                      <dd
                        className={`font-display text-base font-black ${
                          remainingNegativeForItem ? "text-danger" : ""
                        }`}
                      >
                        {formatBudgetCurrency(item.remaining_amount)}
                      </dd>
                    </div>
                  </dl>

                  {plannedCents > 0 ? (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-muted">
                        <span>
                          Realisasi dari rencana
                          {item.alert_threshold
                            ? ` · ambang peringatan ${formatUtilization(item.alert_threshold)}`
                            : ""}
                        </span>
                        <span
                          className={
                            item.status === "exceeded" ? "text-danger" : "text-ink"
                          }
                        >
                          {formatUtilization(item.utilization_percentage)}
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={`Realisasi kategori ${item.category_name}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(utilizationWidth)}
                        className="h-4 overflow-hidden rounded-[4px] border-[3px] border-ink bg-background"
                      >
                        <div
                          className={`h-full ${CATEGORY_BARS[item.status]}`}
                          style={{ width: `${utilizationWidth}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs font-semibold leading-relaxed text-muted">
                      {categoryNote(item)}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-muted">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} />
        <span>
          Ringkasan dan status kategori dihitung otomatis di server. Transaksi di
          luar rentang periode tidak dihitung, dan perubahan transaksi pada periode
          selesai tetap memperbarui realisasi tanpa mengubah rencana anggaran.
        </span>
      </p>
    </div>
  );
}
