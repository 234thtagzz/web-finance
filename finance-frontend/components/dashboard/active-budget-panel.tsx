"use client";

import {
  ArrowRight,
  CircleAlert,
  Gauge,
  PiggyBank,
  Plus,
  RefreshCw,
  Target,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";
import {
  DailyStatusChip,
  PeriodStatusChip,
} from "@/components/budget-periods/status-chips";
import { useActiveBudgetSummary } from "@/hooks/use-active-budget-summary";
import {
  formatBudgetCurrency,
  formatPeriodDateRange,
  formatUtilization,
  isAmountNegative,
} from "@/lib/finance/budget";

export function ActiveBudgetPanel() {
  const { summary, isLoading, error, reload } = useActiveBudgetSummary();

  return (
    <section aria-labelledby="active-budget-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="neo-chip w-fit bg-accent-blue">Anggaran aktif</span>
          <h2
            id="active-budget-heading"
            className="font-display text-2xl font-bold tracking-tight"
          >
            Pemantauan periode berjalan
          </h2>
        </div>
        <Link href="/budget-periods" className="neo-link text-sm">
          Semua periode anggaran
        </Link>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="neo-card flex min-h-[220px] animate-pulse flex-col gap-4 p-5 sm:p-6"
        >
          <span className="sr-only">Memuat ringkasan anggaran aktif...</span>
          <div className="h-9 w-1/2 rounded-[6px] border-[2px] border-ink bg-background" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="h-24 rounded-[6px] border-[2px] border-ink bg-background"
              />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="neo-card flex flex-col items-start gap-4 p-5 sm:p-6">
          <span className="neo-border-2 neo-shadow-sm flex size-11 items-center justify-center rounded-[6px] bg-danger-soft text-danger">
            <CircleAlert aria-hidden="true" className="size-5" strokeWidth={2.5} />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-lg font-bold">
              Ringkasan anggaran aktif gagal dimuat
            </h3>
            <p className="text-sm leading-relaxed text-muted">{error}</p>
          </div>
          <button type="button" onClick={reload} className="neo-btn neo-btn-primary">
            <RefreshCw aria-hidden="true" className="size-5" strokeWidth={2.5} />
            <span>Coba lagi</span>
          </button>
        </div>
      ) : !summary ? (
        <div className="neo-card flex flex-col items-start gap-4 border-dashed p-5 sm:p-6">
          <span className="neo-border-2 flex size-12 items-center justify-center rounded-[6px] bg-accent-green">
            <PiggyBank aria-hidden="true" className="size-6" strokeWidth={2.5} />
          </span>
          <div className="flex max-w-[62ch] flex-col gap-1">
            <h3 className="font-display text-xl font-bold">
              Belum ada periode anggaran aktif
            </h3>
            <p className="text-sm leading-relaxed text-muted">
              Buat periode anggaran, alokasikan dana ke kategori pengeluaran,
              setujui rencananya, lalu aktifkan. Setelah aktif, sisa dana, batas
              belanja harian, dan peringatan kategori akan tampil di sini.
            </p>
          </div>
          <Link href="/budget-periods" className="neo-btn neo-btn-primary">
            <Plus aria-hidden="true" className="size-5" strokeWidth={3} />
            <span>Rencanakan anggaran</span>
          </Link>
        </div>
      ) : (
        <article className="neo-card flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <PeriodStatusChip status={summary.period.status} />
                <DailyStatusChip status={summary.daily_spending_status} />
              </div>
              <h3 className="font-display text-2xl font-bold leading-tight tracking-tight">
                {summary.period.name}
              </h3>
              <p className="text-sm font-semibold text-muted">
                {formatPeriodDateRange(
                  summary.period.start_date,
                  summary.period.end_date,
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/budget-periods/${summary.period.id}/monitor`}
                className="neo-btn neo-btn-primary min-h-[44px] px-4 py-2 text-sm"
              >
                <Gauge aria-hidden="true" className="size-4" strokeWidth={2.5} />
                <span>Pantau anggaran</span>
              </Link>
              <Link
                href={`/budget-periods/${summary.period.id}`}
                className="neo-btn neo-btn-surface min-h-[44px] px-4 py-2 text-sm"
              >
                <span>Detail periode</span>
                <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2.5} />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div
              className={`flex flex-col gap-2 rounded-[6px] border-[3px] border-ink p-4 shadow-[3px_3px_0_0_#171717] ${
                isAmountNegative(summary.remaining_funds)
                  ? "bg-danger-soft"
                  : "bg-primary"
              }`}
            >
              <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
                Sisa dana
              </span>
              <span
                className={`font-display text-2xl font-black leading-tight ${
                  isAmountNegative(summary.remaining_funds) ? "text-danger" : ""
                }`}
              >
                {formatBudgetCurrency(summary.remaining_funds)}
              </span>
              <span className="text-xs font-semibold text-muted">
                Dari dana tersedia {formatBudgetCurrency(summary.available_funds)}
              </span>
            </div>

            <div className="flex flex-col gap-2 rounded-[6px] border-[3px] border-ink bg-background p-4 shadow-[3px_3px_0_0_#171717]">
              <span className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
                <Target aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
                Batas harian
              </span>
              <span className="font-display text-2xl font-black leading-tight">
                {formatBudgetCurrency(summary.daily_spending_limit)}
              </span>
              <span className="text-xs font-semibold text-muted">
                {summary.remaining_days > 0
                  ? `${summary.remaining_days} hari tersisa`
                  : "Tidak ada hari tersisa"}
              </span>
            </div>

            <div className="flex flex-col gap-2 rounded-[6px] border-[3px] border-ink bg-background p-4 shadow-[3px_3px_0_0_#171717]">
              <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
                Pengeluaran aktual
              </span>
              <span className="font-display text-2xl font-black leading-tight">
                {formatBudgetCurrency(summary.total_actual_expenses)}
              </span>
              <span className="text-xs font-semibold text-muted">
                Rencana {formatBudgetCurrency(summary.total_planned_expenses)} ·
                realisasi {formatUtilization(summary.budget_utilization_percentage)}
              </span>
            </div>
          </div>

          <div
            className={`flex items-start gap-3 rounded-[6px] border-[3px] border-ink px-4 py-3 ${
              summary.alerts.length > 0 ? "bg-accent-pink" : "bg-accent-green"
            }`}
          >
            {summary.alerts.length > 0 ? (
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0"
                strokeWidth={2.5}
              />
            ) : (
              <PiggyBank
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0"
                strokeWidth={2.5}
              />
            )}
            <div className="flex flex-col gap-0.5">
              <p className="font-display text-sm font-bold">
                {summary.alerts.length > 0
                  ? `${summary.alerts.length} peringatan anggaran perlu diperhatikan`
                  : "Tidak ada peringatan anggaran"}
              </p>
              <p className="text-xs font-medium leading-relaxed text-ink/85">
                {summary.alerts.length > 0
                  ? summary.alerts[0].message
                  : "Pengeluaran kategori anggaran masih aman. Pantau terus realisasi sampai periode selesai."}
              </p>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
