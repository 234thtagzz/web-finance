"use client";

import {
  ArrowLeft,
  CalendarRange,
  CircleAlert,
  Gauge,
  Info,
  Pencil,
  PiggyBank,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BudgetAllocationFormDialog } from "@/components/budget-periods/budget-allocation-form-dialog";
import { BudgetPeriodFormDialog } from "@/components/budget-periods/budget-period-form-dialog";
import { BudgetRecommendationDialog } from "@/components/budget-periods/budget-recommendation-dialog";
import { PeriodStatusChip } from "@/components/budget-periods/status-chips";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FeedbackBanner } from "@/components/ui/feedback-banner";
import { useBudgetPeriod } from "@/hooks/use-budget-period";
import { useCategories } from "@/hooks/use-categories";
import {
  activateBudgetPeriod,
  approveBudgetPeriod,
  completeBudgetPeriod,
  deleteBudget,
  deleteBudgetPeriod,
} from "@/lib/api/budget-periods";
import {
  areBudgetsMutable,
  formatBudgetCurrency,
  formatCentsToAmount,
  formatPeriodDateRange,
  formatTimestamp,
  formatUtilization,
  isPeriodEditable,
  parseAmountToCents,
  remainingAllocationCents,
  totalPlannedCents,
  REVISION_ACTION_LABELS,
} from "@/lib/finance/budget";
import { normalizeApiError } from "@/lib/utils/errors";
import type {
  Budget,
  BudgetPeriod,
  BudgetRevision,
  Category,
} from "@/types/finance";

interface BudgetPeriodDetailViewProps {
  periodId: string;
}

type ConfirmState =
  | { kind: "delete-period" }
  | { kind: "delete-budget"; budget: Budget }
  | { kind: "approve" }
  | { kind: "activate" }
  | { kind: "complete" };

type AllocationDialogState =
  | { mode: "create" }
  | { mode: "edit"; budget: Budget };

interface BannerState {
  tone: "success" | "error";
  message: string;
}

function revisionAmountSummary(revision: BudgetRevision): string {
  const before = revision.planned_amount_before
    ? formatBudgetCurrency(revision.planned_amount_before)
    : null;
  const after = revision.planned_amount_after
    ? formatBudgetCurrency(revision.planned_amount_after)
    : null;

  if (revision.action === "created" && after) {
    return `Rencana ditambahkan: ${after}`;
  }

  if (revision.action === "deleted" && before) {
    return `Rencana dihapus: ${before}`;
  }

  if (before && after) {
    return `Rencana: ${before} → ${after}`;
  }

  return "Rencana tidak berubah";
}

function revisionThresholdSummary(revision: BudgetRevision): string | null {
  const before = revision.alert_threshold_before
    ? formatUtilization(revision.alert_threshold_before)
    : null;
  const after = revision.alert_threshold_after
    ? formatUtilization(revision.alert_threshold_after)
    : null;

  if (before && after && before !== after) {
    return `Ambang peringatan: ${before} → ${after}`;
  }

  if (after) {
    return `Ambang peringatan: ${after}`;
  }

  return null;
}

function confirmContent(confirm: ConfirmState, period: BudgetPeriod) {
  switch (confirm.kind) {
    case "delete-period":
      return {
        title: "Hapus periode anggaran?",
        message: `Periode "${period.name}" akan dihapus permanen beserta alokasi dan riwayatnya. Periode yang memiliki transaksi pada rentang tanggalnya tidak dapat dihapus.`,
        confirmLabel: "Hapus periode",
        tone: "danger" as const,
      };
    case "delete-budget":
      return {
        title: "Hapus alokasi anggaran?",
        message: `Alokasi untuk kategori "${confirm.budget.category.name}" sebesar ${formatBudgetCurrency(confirm.budget.planned_amount)} akan dihapus.`,
        confirmLabel: "Hapus alokasi",
        tone: "danger" as const,
      };
    case "approve":
      return {
        title: "Setujui rencana anggaran?",
        message:
          "Rencana anggaran periode ini akan ditandai sudah disetujui dan siap diaktifkan. Mengubah alokasi pada periode draf akan membatalkan status persetujuan.",
        confirmLabel: "Setujui rencana",
        tone: "primary" as const,
      };
    case "activate":
      return {
        title: "Aktifkan periode anggaran?",
        message:
          "Periode aktif dipakai untuk memantau realisasi anggaran. Hanya satu periode yang dapat aktif pada satu waktu, dan perubahan alokasi setelah aktivasi dicatat sebagai riwayat revisi.",
        confirmLabel: "Aktifkan periode",
        tone: "primary" as const,
      };
    case "complete":
      return {
        title: "Selesaikan periode anggaran?",
        message:
          "Periode yang selesai menjadi read-only dan alokasinya tidak dapat diubah lagi. Transaksi yang dicatat terlambat tetap dihitung dalam ringkasan berdasarkan tanggal transaksi.",
        confirmLabel: "Selesaikan periode",
        tone: "primary" as const,
      };
  }
}

function sortCategoriesByName(categories: Category[]): Category[] {
  return [...categories].sort((left, right) =>
    left.name.localeCompare(right.name, "id-ID", { sensitivity: "base" }),
  );
}

export function BudgetPeriodDetailView({ periodId }: BudgetPeriodDetailViewProps) {
  const router = useRouter();
  const parsedId = /^[1-9]\d*$/.test(periodId) ? Number(periodId) : Number.NaN;
  const numericId = Number.isSafeInteger(parsedId) ? parsedId : null;
  const { period, budgets, revisions, isLoading, error, notFound, reload } =
    useBudgetPeriod(numericId);
  const {
    categories,
    isLoading: isCategoriesLoading,
    error: categoriesError,
    reload: reloadCategories,
  } = useCategories();
  const [periodDialogOpen, setPeriodDialogOpen] = useState(false);
  const [allocationDialog, setAllocationDialog] =
    useState<AllocationDialogState | null>(null);
  const [recommendationOpen, setRecommendationOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [banner, setBanner] = useState<BannerState | null>(null);

  const expenseCategories = useMemo(
    () => sortCategoriesByName(categories.filter((category) => category.type === "expense")),
    [categories],
  );
  const budgetedCategoryIds = useMemo(
    () => new Set(budgets.map((budget) => budget.category_id)),
    [budgets],
  );
  const availableCategories = useMemo(
    () => expenseCategories.filter((category) => !budgetedCategoryIds.has(category.id)),
    [expenseCategories, budgetedCategoryIds],
  );

  useEffect(() => {
    if (banner?.tone !== "success") {
      return;
    }

    const timeout = window.setTimeout(() => setBanner(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [banner]);

  function handleSaved(message: string) {
    setPeriodDialogOpen(false);
    setAllocationDialog(null);
    setRecommendationOpen(false);
    setBanner({ tone: "success", message });
    reload();
  }

  function openConfirm(next: ConfirmState) {
    setConfirmError(null);
    setConfirmState(next);
  }

  async function handleConfirm() {
    if (!confirmState || !period || isConfirming) {
      return;
    }

    setIsConfirming(true);
    setConfirmError(null);

    try {
      switch (confirmState.kind) {
        case "delete-period": {
          await deleteBudgetPeriod(period.id);
          setConfirmState(null);
          router.push("/budget-periods");
          return;
        }
        case "delete-budget": {
          const categoryName = confirmState.budget.category.name;
          await deleteBudget(period.id, confirmState.budget.id);
          setConfirmState(null);
          setBanner({
            tone: "success",
            message: `Alokasi "${categoryName}" berhasil dihapus.`,
          });
          reload();
          break;
        }
        case "approve": {
          const response = await approveBudgetPeriod(period.id);
          setConfirmState(null);
          setBanner({
            tone: "success",
            message: response.message || "Rencana anggaran berhasil disetujui.",
          });
          reload();
          break;
        }
        case "activate": {
          const response = await activateBudgetPeriod(period.id);
          setConfirmState(null);
          setBanner({
            tone: "success",
            message: response.message || "Periode anggaran berhasil diaktifkan.",
          });
          reload();
          break;
        }
        case "complete": {
          const response = await completeBudgetPeriod(period.id);
          setConfirmState(null);
          setBanner({
            tone: "success",
            message: response.message || "Periode anggaran berhasil diselesaikan.",
          });
          reload();
          break;
        }
      }
    } catch (caughtError) {
      setConfirmError(normalizeApiError(caughtError).message);
    } finally {
      setIsConfirming(false);
    }
  }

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
              Periode anggaran tidak ditemukan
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

  if (isLoading && !period) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="flex flex-col gap-5"
      >
        <span className="sr-only">Memuat periode anggaran...</span>
        <div className="neo-card min-h-[220px] animate-pulse bg-primary p-6 sm:p-8" />
        <div className="neo-card flex min-h-[280px] animate-pulse flex-col gap-4 p-5">
          <div className="h-10 w-1/3 rounded-[6px] border-[2px] border-ink bg-background" />
          <div className="h-24 rounded-[6px] border-[2px] border-ink bg-background" />
          <div className="h-16 rounded-[6px] border-[2px] border-ink bg-background" />
        </div>
      </div>
    );
  }

  if (error && !period) {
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
              Periode anggaran gagal dimuat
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

  if (!period) {
    return null;
  }

  const isDraft = period.status === "draft";
  const isActive = period.status === "active";
  const isCompleted = period.status === "completed";
  const canEditPeriod = isPeriodEditable(period.status);
  const budgetsMutable = areBudgetsMutable(period.status);
  const remainingCents = remainingAllocationCents(period.initial_amount, budgets);
  const plannedCents = totalPlannedCents(budgets);
  const initialCents = parseAmountToCents(period.initial_amount) ?? 0;
  const plannedPercent =
    initialCents > 0
      ? Math.min(100, Math.max(0, Math.round((plannedCents / initialCents) * 100)))
      : 0;
  const hasExpenseCategories = expenseCategories.length > 0;
  const canAddAllocation = budgetsMutable && availableCategories.length > 0;
  const approvalReady = budgets.length > 0;
  const confirmDialog = confirmState ? confirmContent(confirmState, period) : null;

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
          href={`/budget-periods/${period.id}/monitor`}
          className="neo-btn neo-btn-surface min-h-[42px] px-4 py-2 text-sm"
        >
          <Gauge aria-hidden="true" className="size-4" strokeWidth={2.5} />
          <span>Buka pemantauan</span>
        </Link>
      </div>

      {banner ? <FeedbackBanner tone={banner.tone} message={banner.message} /> : null}

      {error && period ? <FeedbackBanner tone="error" message={error} /> : null}

      <section
        aria-labelledby="period-detail-heading"
        className="neo-card relative overflow-hidden bg-primary p-6 sm:p-8"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-10 hidden size-32 rotate-12 rounded-[8px] border-[3px] border-ink bg-accent-blue lg:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 right-32 hidden size-20 rotate-45 border-[3px] border-ink bg-accent-pink lg:block"
        />
        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="neo-chip bg-surface">
                <PiggyBank aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
                Periode anggaran
              </span>
              <PeriodStatusChip status={period.status} />
              {isDraft && period.approved_at ? (
                <span className="neo-chip bg-accent-green">Disetujui</span>
              ) : null}
              {isCompleted ? (
                <span className="neo-chip bg-surface">Read-only</span>
              ) : null}
            </div>
            <h1
              id="period-detail-heading"
              className="font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl"
            >
              {period.name}
            </h1>
            <p className="flex items-center gap-2 text-sm font-semibold text-ink/85">
              <CalendarRange aria-hidden="true" className="size-4" strokeWidth={2.5} />
              <span>{formatPeriodDateRange(period.start_date, period.end_date)}</span>
            </p>
          </div>

          <div className="flex flex-col gap-4 rounded-[6px] border-[3px] border-ink bg-surface p-4 shadow-[4px_4px_0_0_#171717] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col">
              <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
                Dana awal periode
              </span>
              <span className="font-display text-3xl font-black leading-tight">
                {formatBudgetCurrency(period.initial_amount)}
              </span>
            </div>
            <dl className="flex flex-col gap-1 text-xs font-semibold text-muted sm:items-end">
              {period.approved_at ? (
                <div className="flex gap-1.5">
                  <dt>Disetujui:</dt>
                  <dd className="text-ink">{formatTimestamp(period.approved_at)}</dd>
                </div>
              ) : null}
              {period.activated_at ? (
                <div className="flex gap-1.5">
                  <dt>Diaktifkan:</dt>
                  <dd className="text-ink">{formatTimestamp(period.activated_at)}</dd>
                </div>
              ) : null}
              {period.completed_at ? (
                <div className="flex gap-1.5">
                  <dt>Diselesaikan:</dt>
                  <dd className="text-ink">{formatTimestamp(period.completed_at)}</dd>
                </div>
              ) : null}
              {!period.approved_at && !period.activated_at && !period.completed_at ? (
                <div>Belum disetujui maupun diaktifkan.</div>
              ) : null}
            </dl>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isDraft ? (
              <>
                <button
                  type="button"
                  onClick={() => setPeriodDialogOpen(true)}
                  disabled={!canEditPeriod}
                  className="neo-btn bg-surface"
                >
                  <Pencil aria-hidden="true" className="size-5" strokeWidth={2.5} />
                  <span>Ubah periode</span>
                </button>
                <button
                  type="button"
                  onClick={() => openConfirm({ kind: "delete-period" })}
                  className="neo-btn bg-surface text-danger"
                >
                  <Trash2 aria-hidden="true" className="size-5" strokeWidth={2.5} />
                  <span>Hapus</span>
                </button>
                {period.approved_at ? (
                  <button
                    type="button"
                    onClick={() => openConfirm({ kind: "activate" })}
                    className="neo-btn bg-accent-green"
                  >
                    <Gauge aria-hidden="true" className="size-5" strokeWidth={2.5} />
                    <span>Aktifkan periode</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => openConfirm({ kind: "approve" })}
                    disabled={!approvalReady}
                    title={
                      approvalReady
                        ? undefined
                        : "Tambahkan minimal satu alokasi terlebih dahulu."
                    }
                    className="neo-btn bg-accent-green"
                  >
                    <Sparkles aria-hidden="true" className="size-5" strokeWidth={2.5} />
                    <span>Setujui rencana</span>
                  </button>
                )}
              </>
            ) : null}

            {isActive ? (
              <>
                <Link
                  href={`/budget-periods/${period.id}/monitor`}
                  className="neo-btn bg-surface"
                >
                  <Gauge aria-hidden="true" className="size-5" strokeWidth={2.5} />
                  <span>Pantau anggaran</span>
                </Link>
                <button
                  type="button"
                  onClick={() => openConfirm({ kind: "complete" })}
                  className="neo-btn bg-accent-green"
                >
                  <RefreshCw
                    aria-hidden="true"
                    className="size-5"
                    strokeWidth={2.5}
                  />
                  <span>Selesaikan periode</span>
                </button>
              </>
            ) : null}
          </div>

          {isDraft && !period.approved_at && !approvalReady ? (
            <p className="flex items-start gap-2 text-sm font-semibold text-ink/85">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} />
              <span>
                Tambahkan minimal satu alokasi anggaran sebelum menyetujui rencana
                periode ini.
              </span>
            </p>
          ) : null}
        </div>
      </section>

      <section
        aria-labelledby="allocations-heading"
        className="neo-card flex flex-col gap-5 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-1">
            <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
              Rencana pengeluaran
            </span>
            <h2
              id="allocations-heading"
              className="font-display text-2xl font-bold tracking-tight"
            >
              Alokasi anggaran
            </h2>
            <p className="max-w-[62ch] text-sm leading-relaxed text-muted">
              {isDraft
                ? "Atur alokasi dana ke kategori pengeluaran. Total alokasi tidak boleh melebihi dana awal periode."
                : isActive
                  ? "Periode aktif masih dapat disesuaikan. Setiap perubahan alokasi tercatat di riwayat revisi."
                  : "Periode selesai bersifat read-only. Alokasi anggaran tidak dapat ditambah, diubah, atau dihapus."}
            </p>
          </div>

          {budgetsMutable ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setAllocationDialog({ mode: "create" })}
                disabled={!canAddAllocation}
                title={
                  canAddAllocation
                    ? undefined
                    : !hasExpenseCategories && !isCategoriesLoading
                      ? "Buat kategori pengeluaran terlebih dahulu."
                      : "Semua kategori pengeluaran sudah memiliki alokasi."
                }
                className="neo-btn neo-btn-primary min-h-[44px] px-4 py-2 text-sm"
              >
                <Plus aria-hidden="true" className="size-4" strokeWidth={3} />
                <span>Tambah alokasi</span>
              </button>
              {isDraft ? (
                <button
                  type="button"
                  onClick={() => setRecommendationOpen(true)}
                  disabled={!hasExpenseCategories}
                  className="neo-btn neo-btn-surface min-h-[44px] px-4 py-2 text-sm"
                >
                  <Sparkles aria-hidden="true" className="size-4" strokeWidth={2.5} />
                  <span>Rekomendasi</span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total rencana",
              value: formatBudgetCurrency(formatCentsToAmount(plannedCents)),
              accent: "bg-accent-blue",
            },
            {
              label: "Dana awal",
              value: formatBudgetCurrency(period.initial_amount),
              accent: "bg-primary",
            },
            {
              label: "Belum dialokasikan",
              value: formatBudgetCurrency(formatCentsToAmount(remainingCents)),
              accent: remainingCents < 0 ? "bg-danger-soft" : "bg-accent-green",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col gap-1 rounded-[6px] border-[3px] border-ink bg-background px-4 py-3"
            >
              <span className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
                <span
                  aria-hidden="true"
                  className={`neo-border-2 size-3 rotate-45 rounded-[2px] ${stat.accent}`}
                />
                {stat.label}
              </span>
              <span className="font-display text-xl font-black leading-tight">
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3 text-xs font-bold text-muted">
            <span>Terpakai dari dana awal: {plannedPercent}%</span>
            <span>{budgets.length} kategori dialokasikan</span>
          </div>
          <div
            role="progressbar"
            aria-label="Porsi dana awal yang sudah dialokasikan"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={plannedPercent}
            className="h-4 overflow-hidden rounded-[4px] border-[3px] border-ink bg-surface"
          >
            <div
              className="h-full bg-accent-green"
              style={{ width: `${plannedPercent}%` }}
            />
          </div>
        </div>

        {isActive ? (
          <p className="flex items-start gap-2 rounded-[6px] border-[2px] border-ink bg-primary px-3 py-2 text-sm font-semibold">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} />
            <span>
              Perubahan alokasi setelah aktivasi akan dicatat sebagai revisi.
              Persetujuan hanya berlaku untuk periode draf.
            </span>
          </p>
        ) : null}

        {!isCategoriesLoading && categoriesError ? (
          <div className="flex flex-col items-start gap-3 rounded-[6px] border-[3px] border-ink bg-danger-soft p-4">
            <div className="flex flex-col gap-1">
              <p className="text-sm font-bold text-danger">
                Kategori gagal dimuat
              </p>
              <p className="text-sm text-muted">{categoriesError}</p>
            </div>
            <button
              type="button"
              onClick={reloadCategories}
              className="neo-btn neo-btn-surface min-h-[42px] px-4 py-2 text-sm"
            >
              <RefreshCw aria-hidden="true" className="size-4" strokeWidth={2.5} />
              <span>Muat ulang kategori</span>
            </button>
          </div>
        ) : !isCategoriesLoading && !hasExpenseCategories ? (
          <div className="flex flex-col items-start gap-2 rounded-[6px] border-[3px] border-dashed border-ink bg-background p-4">
            <p className="text-sm font-bold">
              Kamu belum memiliki kategori pengeluaran.
            </p>
            <p className="text-sm text-muted">
              Buat kategori pengeluaran terlebih dahulu agar dana dapat dialokasikan.
            </p>
            <Link
              href="/categories"
              className="neo-btn neo-btn-surface min-h-[42px] px-4 py-2 text-sm"
            >
              <span>Buka halaman kategori</span>
            </Link>
          </div>
        ) : null}

        {budgets.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[6px] border-[3px] border-dashed border-ink bg-background px-5 py-8 text-center">
            <span className="neo-border-2 flex size-12 items-center justify-center rounded-[6px] bg-accent-pink">
              <PiggyBank aria-hidden="true" className="size-6" strokeWidth={2.5} />
            </span>
            <div className="flex max-w-md flex-col gap-1">
              <p className="font-display text-lg font-bold">
                Belum ada alokasi anggaran
              </p>
              <p className="text-sm leading-relaxed text-muted">
                {isCompleted
                  ? "Periode ini selesai tanpa alokasi anggaran."
                  : "Tambahkan alokasi manual per kategori atau gunakan rekomendasi berbasis riwayat untuk periode draf."}
              </p>
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-3" aria-busy={isLoading}>
            {budgets.map((budget) => (
              <li
                key={budget.id}
                className={`flex flex-col gap-3 rounded-[6px] border-[3px] border-ink bg-background p-4 shadow-[3px_3px_0_0_#171717] sm:flex-row sm:items-center sm:justify-between ${
                  isLoading ? "opacity-70" : ""
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="neo-border-2 mt-1 size-4 shrink-0 rotate-45 rounded-[3px] bg-accent-pink"
                  />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="break-words font-display text-base font-bold">
                      {budget.category.name}
                    </span>
                    <span className="text-sm text-muted">
                      Peringatan di {formatUtilization(budget.alert_threshold)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                  <div className="flex flex-col sm:items-end">
                    <span className="font-display text-lg font-black leading-tight">
                      {formatBudgetCurrency(budget.planned_amount)}
                    </span>
                    <span className="text-xs font-semibold text-muted">
                      Jumlah rencana
                    </span>
                  </div>
                  {budgetsMutable ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setAllocationDialog({ mode: "edit", budget })
                        }
                        aria-label={`Ubah alokasi ${budget.category.name}`}
                        title="Ubah alokasi"
                        className="neo-border-2 flex size-10 items-center justify-center rounded-[6px] bg-surface transition-colors hover:bg-primary"
                      >
                        <Pencil
                          aria-hidden="true"
                          className="size-4"
                          strokeWidth={2.5}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => openConfirm({ kind: "delete-budget", budget })}
                        aria-label={`Hapus alokasi ${budget.category.name}`}
                        title="Hapus alokasi"
                        className="neo-border-2 flex size-10 items-center justify-center rounded-[6px] bg-surface text-danger transition-colors hover:bg-danger-soft"
                      >
                        <Trash2
                          aria-hidden="true"
                          className="size-4"
                          strokeWidth={2.5}
                        />
                      </button>
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="text-xs leading-relaxed text-muted">
          Transaksi dihitung ke periode ini bila tanggal transaksi berada di dalam
          rentang {formatPeriodDateRange(period.start_date, period.end_date)}{" "}
          (inklusif). Transaksi di luar rentang periode tidak dihitung.
        </p>
      </section>

      {!isDraft || revisions.length > 0 ? (
        <section
          aria-labelledby="revisions-heading"
          className="neo-card flex flex-col gap-4 p-5 sm:p-6"
        >
          <div className="flex flex-col gap-1">
            <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
              Jejak perubahan
            </span>
            <h2
              id="revisions-heading"
              className="font-display text-2xl font-bold tracking-tight"
            >
              Riwayat perubahan anggaran
            </h2>
            <p className="max-w-[62ch] text-sm leading-relaxed text-muted">
              Perubahan alokasi setelah periode diaktifkan dicatat lengkap dengan
              jumlah sebelum dan sesudahnya.
            </p>
          </div>

          {revisions.length === 0 ? (
            <div className="rounded-[6px] border-[3px] border-dashed border-ink bg-background p-4 text-sm text-muted">
              Belum ada perubahan anggaran setelah periode diaktifkan.
            </div>
          ) : (
            <ol className="flex flex-col gap-3">
              {revisions.map((revision) => {
                const thresholdSummary = revisionThresholdSummary(revision);

                return (
                  <li
                    key={revision.id}
                    className="rounded-[6px] border-[3px] border-ink bg-background p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`neo-chip ${
                            revision.action === "deleted"
                              ? "bg-danger-soft text-danger"
                              : revision.action === "created"
                                ? "bg-accent-green"
                                : "bg-primary"
                          }`}
                        >
                          {REVISION_ACTION_LABELS[revision.action] ??
                            revision.action}
                        </span>
                        <span className="font-display text-sm font-bold">
                          {revision.category_name}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-muted">
                        {formatTimestamp(revision.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-ink">
                      {revisionAmountSummary(revision)}
                    </p>
                    {thresholdSummary ? (
                      <p className="text-xs font-semibold text-muted">
                        {thresholdSummary}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      ) : null}

      {periodDialogOpen ? (
        <BudgetPeriodFormDialog
          key={`edit-${period.id}`}
          period={period}
          onClose={() => setPeriodDialogOpen(false)}
          onSaved={handleSaved}
        />
      ) : null}

      {allocationDialog ? (
        <BudgetAllocationFormDialog
          key={
            allocationDialog.mode === "edit"
              ? `edit-${allocationDialog.budget.id}`
              : "create"
          }
          period={period}
          budget={
            allocationDialog.mode === "edit" ? allocationDialog.budget : null
          }
          budgets={budgets}
          availableCategories={availableCategories}
          onClose={() => setAllocationDialog(null)}
          onSaved={handleSaved}
        />
      ) : null}

      {recommendationOpen ? (
        <BudgetRecommendationDialog
          key={`recommendation-${period.id}`}
          period={period}
          categories={expenseCategories}
          budgets={budgets}
          onClose={() => setRecommendationOpen(false)}
          onApplied={handleSaved}
          onDataChanged={reload}
        />
      ) : null}

      {confirmState && confirmDialog ? (
        <ConfirmDialog
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmLabel={confirmDialog.confirmLabel}
          tone={confirmDialog.tone}
          isPending={isConfirming}
          error={confirmError}
          onCancel={() => {
            if (!isConfirming) {
              setConfirmState(null);
              setConfirmError(null);
            }
          }}
          onConfirm={handleConfirm}
        />
      ) : null}
    </div>
  );
}
