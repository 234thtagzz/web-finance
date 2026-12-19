"use client";

import {
  ArrowRight,
  CalendarRange,
  CircleAlert,
  Gauge,
  Pencil,
  PiggyBank,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BudgetPeriodFormDialog } from "@/components/budget-periods/budget-period-form-dialog";
import { PeriodStatusChip } from "@/components/budget-periods/status-chips";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FeedbackBanner } from "@/components/ui/feedback-banner";
import { useBudgetPeriods } from "@/hooks/use-budget-periods";
import { deleteBudgetPeriod } from "@/lib/api/budget-periods";
import {
  countPeriodsByStatus,
  filterBudgetPeriodsByStatus,
  formatBudgetCurrency,
  formatPeriodDateRange,
  formatTimestamp,
  getPeriodStatusLabel,
} from "@/lib/finance/budget";
import { normalizeApiError } from "@/lib/utils/errors";
import type { BudgetPeriod, BudgetPeriodStatus } from "@/types/finance";

type StatusFilter = BudgetPeriodStatus | "all";

interface BannerState {
  tone: "success" | "error";
  message: string;
}

const FILTER_OPTIONS: StatusFilter[] = ["all", "draft", "active", "completed"];

function filterLabel(filter: StatusFilter): string {
  return filter === "all" ? "Semua" : getPeriodStatusLabel(filter);
}

export function BudgetPeriodsView() {
  const { periods, isLoading, error, reload } = useBudgetPeriods();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [periodDialog, setPeriodDialog] = useState<
    { mode: "create" } | { mode: "edit"; period: BudgetPeriod } | null
  >(null);
  const [deleteTarget, setDeleteTarget] = useState<BudgetPeriod | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [banner, setBanner] = useState<BannerState | null>(null);

  const counts = useMemo(() => countPeriodsByStatus(periods), [periods]);
  const filteredPeriods = useMemo(
    () => filterBudgetPeriodsByStatus(periods, statusFilter),
    [periods, statusFilter],
  );

  useEffect(() => {
    if (banner?.tone !== "success") {
      return;
    }

    const timeout = window.setTimeout(() => setBanner(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [banner]);

  function handleSaved(message: string) {
    setPeriodDialog(null);
    setBanner({ tone: "success", message });
    reload();
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || isDeleting) {
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);

    try {
      await deleteBudgetPeriod(deleteTarget.id);
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      setBanner({
        tone: "success",
        message: `Periode "${deletedName}" berhasil dihapus.`,
      });
      reload();
    } catch (caughtError) {
      setDeleteError(normalizeApiError(caughtError).message);
    } finally {
      setIsDeleting(false);
    }
  }

  const isInitialLoading = isLoading && periods.length === 0;

  return (
    <div className="flex flex-col gap-7">
      <section className="neo-card relative overflow-hidden bg-primary p-6 sm:p-8">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-10 hidden size-32 rotate-12 rounded-[8px] border-[3px] border-ink bg-accent-green lg:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 right-28 hidden size-20 rotate-45 border-[3px] border-ink bg-accent-pink lg:block"
        />
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-2xl flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="neo-chip bg-surface">
                <PiggyBank aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
                Anggaran
              </span>
              <span className="neo-chip bg-accent-green">Fase 3</span>
            </div>
            <h1 className="font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl">
              Periode anggaran
            </h1>
            <p className="max-w-[58ch] text-sm font-medium leading-relaxed text-ink/85 sm:text-base">
              Susun rencana pengeluaran per periode, alokasikan dana ke kategori,
              lalu pantau realisasinya. Transaksi dihitung ke periode berdasarkan
              tanggal transaksi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPeriodDialog({ mode: "create" })}
            className="neo-btn bg-surface shrink-0"
          >
            <Plus aria-hidden="true" className="size-5" strokeWidth={3} />
            <span>Buat periode</span>
          </button>
        </div>
      </section>

      {banner ? <FeedbackBanner tone={banner.tone} message={banner.message} /> : null}

      {error && periods.length > 0 ? (
        <FeedbackBanner tone="error" message={error} />
      ) : null}

      <section aria-label="Ringkasan periode" className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total periode", value: counts.all, accent: "bg-primary" },
          { label: "Sedang aktif", value: counts.active, accent: "bg-accent-green" },
          { label: "Selesai", value: counts.completed, accent: "bg-accent-blue" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="neo-card flex items-center justify-between gap-4 px-5 py-4 shadow-[5px_5px_0_0_#171717]"
          >
            <div className="flex flex-col">
              <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
                {stat.label}
              </p>
              <p className="font-display text-4xl font-black leading-tight">
                {isInitialLoading ? "–" : stat.value}
              </p>
            </div>
            <span
              aria-hidden="true"
              className={`neo-border-2 size-5 rotate-45 rounded-[3px] ${stat.accent}`}
            />
          </div>
        ))}
      </section>

      {isInitialLoading ? (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="grid gap-5 lg:grid-cols-2"
        >
          <span className="sr-only">Memuat periode anggaran...</span>
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="neo-card flex min-h-[230px] animate-pulse flex-col gap-4 p-5"
            >
              <div className="h-8 w-1/3 rounded-[6px] border-[2px] border-ink bg-background" />
              <div className="h-12 w-2/3 rounded-[6px] border-[2px] border-ink bg-background" />
              <div className="h-10 rounded-[6px] border-[2px] border-ink bg-background" />
            </div>
          ))}
        </div>
      ) : error && periods.length === 0 ? (
        <section className="neo-card flex flex-col items-start gap-4 p-6 sm:p-8">
          <span className="neo-border-2 neo-shadow-sm flex size-12 items-center justify-center rounded-[6px] bg-danger-soft text-danger">
            <CircleAlert aria-hidden="true" className="size-6" strokeWidth={2.5} />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-xl font-bold">
              Periode anggaran gagal dimuat
            </h2>
            <p className="text-sm leading-relaxed text-muted">{error}</p>
          </div>
          <button type="button" onClick={reload} className="neo-btn neo-btn-primary">
            <RefreshCw aria-hidden="true" className="size-5" strokeWidth={2.5} />
            <span>Coba lagi</span>
          </button>
        </section>
      ) : periods.length === 0 ? (
        <section className="neo-card flex flex-col items-center gap-4 border-dashed px-6 py-12 text-center">
          <span className="neo-border-2 flex size-14 items-center justify-center rounded-[6px] bg-accent-green">
            <PiggyBank aria-hidden="true" className="size-7" strokeWidth={2.5} />
          </span>
          <div className="flex max-w-md flex-col gap-2">
            <h2 className="font-display text-2xl font-bold">
              Belum ada periode anggaran
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Buat periode pertama untuk menentukan dana awal, mengalokasikan dana ke
              kategori pengeluaran, dan mulai memantau realisasinya.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPeriodDialog({ mode: "create" })}
            className="neo-btn neo-btn-primary"
          >
            <Plus aria-hidden="true" className="size-5" strokeWidth={3} />
            <span>Buat periode pertama</span>
          </button>
        </section>
      ) : (
        <>
          <div
            role="group"
            aria-label="Filter status periode"
            className="flex flex-wrap gap-2"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = statusFilter === option;

              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setStatusFilter(option)}
                  className={`neo-border-2 inline-flex items-center gap-2 rounded-[6px] px-3 py-2 font-display text-sm font-bold transition-transform hover:-translate-y-0.5 ${
                    isActive
                      ? "bg-primary shadow-[3px_3px_0_0_#171717]"
                      : "bg-surface hover:bg-background"
                  }`}
                >
                  <span>{filterLabel(option)}</span>
                  <span className="neo-border-2 rounded-[3px] bg-surface px-1.5 text-xs font-black">
                    {counts[option]}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredPeriods.length === 0 ? (
            <section className="neo-card flex flex-col items-start gap-3 border-dashed p-6">
              <h2 className="font-display text-xl font-bold">
                Tidak ada periode {filterLabel(statusFilter).toLowerCase()}
              </h2>
              <p className="text-sm text-muted">
                Pilih filter lain untuk melihat periode dengan status berbeda.
              </p>
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className="neo-btn neo-btn-surface min-h-[42px] px-4 py-2 text-sm"
              >
                Tampilkan semua periode
              </button>
            </section>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2" aria-busy={isLoading}>
              {filteredPeriods.map((period) => {
                const isDraft = period.status === "draft";
                const isActive = period.status === "active";

                return (
                  <article
                    key={period.id}
                    className={`neo-card flex flex-col gap-5 p-5 sm:p-6 ${
                      isLoading ? "opacity-70" : ""
                    }`}
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <PeriodStatusChip status={period.status} />
                        <span className="neo-chip bg-surface">
                          {period.budgets_count ?? 0} alokasi
                        </span>
                        {period.approved_at && isDraft ? (
                          <span className="neo-chip bg-accent-green">Disetujui</span>
                        ) : null}
                      </div>
                      <div className="flex flex-col gap-1">
                        <h2 className="font-display text-2xl font-bold leading-tight tracking-tight">
                          {period.name}
                        </h2>
                        <p className="flex items-center gap-2 text-sm font-semibold text-muted">
                          <CalendarRange
                            aria-hidden="true"
                            className="size-4 shrink-0"
                            strokeWidth={2.5}
                          />
                          <span>
                            {formatPeriodDateRange(period.start_date, period.end_date)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-3 rounded-[6px] border-[3px] border-ink bg-background px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
                          Dana awal
                        </span>
                        <span className="font-display text-2xl font-black leading-tight">
                          {formatBudgetCurrency(period.initial_amount)}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-muted">
                        {period.completed_at
                          ? `Selesai ${formatTimestamp(period.completed_at)}`
                          : period.activated_at
                            ? `Aktif sejak ${formatTimestamp(period.activated_at)}`
                            : period.created_at
                              ? `Dibuat ${formatTimestamp(period.created_at)}`
                              : null}
                      </p>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-3">
                      <Link
                        href={`/budget-periods/${period.id}`}
                        className="neo-btn neo-btn-surface min-h-[44px] flex-1 px-4 py-2 text-sm sm:flex-none"
                      >
                        <span>Lihat detail</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4"
                          strokeWidth={2.5}
                        />
                      </Link>
                      {isActive ? (
                        <Link
                          href={`/budget-periods/${period.id}/monitor`}
                          className="neo-btn neo-btn-primary min-h-[44px] px-4 py-2 text-sm"
                        >
                          <Gauge aria-hidden="true" className="size-4" strokeWidth={2.5} />
                          <span>Pantau</span>
                        </Link>
                      ) : null}
                      {isDraft ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setPeriodDialog({ mode: "edit", period })
                            }
                            aria-label={`Ubah periode ${period.name}`}
                            title="Ubah periode"
                            className="neo-border-2 flex size-11 items-center justify-center rounded-[6px] bg-background transition-colors hover:bg-primary"
                          >
                            <Pencil
                              aria-hidden="true"
                              className="size-4"
                              strokeWidth={2.5}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTarget(period);
                              setDeleteError(null);
                            }}
                            aria-label={`Hapus periode ${period.name}`}
                            title="Hapus periode"
                            className="neo-border-2 flex size-11 items-center justify-center rounded-[6px] bg-background text-danger transition-colors hover:bg-danger-soft"
                          >
                            <Trash2
                              aria-hidden="true"
                              className="size-4"
                              strokeWidth={2.5}
                            />
                          </button>
                        </>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {periodDialog ? (
        <BudgetPeriodFormDialog
          key={
            periodDialog.mode === "edit"
              ? `edit-${periodDialog.period.id}`
              : "create"
          }
          period={periodDialog.mode === "edit" ? periodDialog.period : null}
          onClose={() => setPeriodDialog(null)}
          onSaved={handleSaved}
        />
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Hapus periode anggaran?"
          message={`Periode "${deleteTarget.name}" akan dihapus permanen. Periode draf yang memiliki transaksi pada rentang tanggalnya tidak dapat dihapus.`}
          confirmLabel="Hapus periode"
          isPending={isDeleting}
          error={deleteError}
          onCancel={() => {
            if (!isDeleting) {
              setDeleteTarget(null);
              setDeleteError(null);
            }
          }}
          onConfirm={handleConfirmDelete}
        />
      ) : null}
    </div>
  );
}
