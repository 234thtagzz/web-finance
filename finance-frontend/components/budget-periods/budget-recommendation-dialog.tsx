"use client";

import { Check, LoaderCircle, Sparkles, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { FormAlert } from "@/components/ui/form-alert";
import { NeoDialog } from "@/components/ui/neo-dialog";
import {
  createBudget,
  fetchBudgetRecommendations,
} from "@/lib/api/budget-periods";
import {
  formatBudgetCurrency,
  formatCentsToAmount,
  parseAmountToCents,
} from "@/lib/finance/budget";
import { normalizeApiError } from "@/lib/utils/errors";
import type {
  Budget,
  BudgetPeriod,
  BudgetRecommendation,
  Category,
  RecommendationItem,
} from "@/types/finance";

interface BudgetRecommendationDialogProps {
  period: BudgetPeriod;
  categories: Category[];
  budgets: Budget[];
  onClose: () => void;
  onApplied: (message: string) => void;
  onDataChanged: () => void;
}

interface AppliedEntry {
  categoryId: number;
  amount: string;
}

const DATA_SOURCE_LABELS: Record<string, string> = {
  ai: "Analisis AI",
  historical: "Riwayat pengeluaran",
  estimate: "Estimasi awal",
};

const CONFIDENCE_LABELS: Record<string, string> = {
  high: "Keyakinan tinggi",
  medium: "Keyakinan sedang",
  low: "Keyakinan rendah",
};

export function BudgetRecommendationDialog({
  period,
  categories,
  budgets,
  onClose,
  onApplied,
  onDataChanged,
}: BudgetRecommendationDialogProps) {
  const existingIds = useMemo(
    () => new Set(budgets.map((budget) => budget.category_id)),
    [budgets],
  );
  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    categories
      .filter((category) => !existingIds.has(category.id))
      .map((category) => category.id),
  );
  const [priorityIds, setPriorityIds] = useState<number[]>([]);
  const [recommendation, setRecommendation] = useState<BudgetRecommendation | null>(
    null,
  );
  const [editedAmounts, setEditedAmounts] = useState<Record<number, string>>({});
  const [appliedEntries, setAppliedEntries] = useState<AppliedEntry[]>([]);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  const appliedIdSet = useMemo(
    () => new Set(appliedEntries.map((entry) => entry.categoryId)),
    [appliedEntries],
  );

  function resetResult() {
    setRecommendation(null);
    setEditedAmounts({});
    setApplyError(null);
  }

  function toggleSelected(categoryId: number) {
    setSelectionError(null);
    resetResult();

    if (selectedIds.includes(categoryId)) {
      setSelectedIds(selectedIds.filter((id) => id !== categoryId));
      setPriorityIds(priorityIds.filter((id) => id !== categoryId));
      return;
    }

    setSelectedIds([...selectedIds, categoryId]);
  }

  function togglePriority(categoryId: number) {
    resetResult();
    setPriorityIds((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    );
  }

  async function handleCalculate() {
    if (isCalculating) {
      return;
    }

    if (selectedIds.length === 0) {
      setSelectionError("Pilih minimal satu kategori pengeluaran terlebih dahulu.");
      return;
    }

    setIsCalculating(true);
    setSelectionError(null);
    setApplyError(null);

    try {
      const response = await fetchBudgetRecommendations(period.id, {
        category_ids: [...selectedIds].sort((left, right) => left - right),
        ...(priorityIds.length > 0
          ? {
              priority_category_ids: [...priorityIds].sort(
                (left, right) => left - right,
              ),
            }
          : {}),
      });

      setRecommendation(response.data);
      const amounts: Record<number, string> = {};

      for (const item of response.data.categories) {
        amounts[item.category_id] = item.recommended_amount;
      }

      setEditedAmounts(amounts);
    } catch (caughtError) {
      setSelectionError(normalizeApiError(caughtError).message);
    } finally {
      setIsCalculating(false);
    }
  }

  function collectApplyTargets(
    result: BudgetRecommendation,
  ): { targets: Array<{ item: RecommendationItem; amount: string }>; error: string | null } {
    const existingSet = new Set<number>([...existingIds, ...appliedIdSet]);
    const initialCents = parseAmountToCents(period.initial_amount) ?? 0;
    let plannedAfterCents = budgets.reduce(
      (total, budget) => total + (parseAmountToCents(budget.planned_amount) ?? 0),
      0,
    );

    for (const entry of appliedEntries) {
      if (!budgets.some((budget) => budget.category_id === entry.categoryId)) {
        plannedAfterCents += parseAmountToCents(entry.amount) ?? 0;
      }
    }

    const targets: Array<{ item: RecommendationItem; amount: string }> = [];

    for (const item of result.categories) {
      if (existingSet.has(item.category_id)) {
        continue;
      }

      const rawAmount = (
        editedAmounts[item.category_id] ?? item.recommended_amount
      ).trim();
      const cents =
        rawAmount.length > 0 ? parseAmountToCents(rawAmount) : null;

      if (cents === null) {
        return {
          targets: [],
          error: `Jumlah rekomendasi untuk ${item.category_name} tidak valid. Gunakan angka non-negatif dengan maksimal dua angka desimal.`,
        };
      }

      if (cents === 0) {
        continue;
      }

      targets.push({ item, amount: rawAmount });
      plannedAfterCents += cents;
    }

    if (targets.length === 0) {
      return {
        targets: [],
        error:
          "Tidak ada alokasi baru untuk diterapkan. Isi jumlah lebih dari 0 pada minimal satu kategori yang belum dialokasikan.",
      };
    }

    if (plannedAfterCents > initialCents) {
      return {
        targets: [],
        error: `Total alokasi setelah penerapan (${formatBudgetCurrency(formatCentsToAmount(plannedAfterCents))}) melebihi dana awal periode (${formatBudgetCurrency(period.initial_amount)}). Kurangi jumlah yang diterapkan.`,
      };
    }

    return { targets, error: null };
  }

  async function handleApply() {
    if (!recommendation || isApplying) {
      return;
    }

    const { targets, error } = collectApplyTargets(recommendation);

    if (error) {
      setApplyError(error);
      return;
    }

    setIsApplying(true);
    setApplyError(null);
    const appliedNow: AppliedEntry[] = [];
    let failureMessage: string | null = null;

    for (const target of targets) {
      try {
        await createBudget(period.id, {
          category_id: target.item.category_id,
          planned_amount: target.amount,
        });
        appliedNow.push({
          categoryId: target.item.category_id,
          amount: target.amount,
        });
      } catch (caughtError) {
        failureMessage = normalizeApiError(caughtError).message;
        break;
      }
    }

    if (appliedNow.length > 0) {
      setAppliedEntries((current) => [...current, ...appliedNow]);
      onDataChanged();
    }

    setIsApplying(false);

    if (failureMessage) {
      setApplyError(
        `Sebagian rekomendasi gagal diterapkan (${appliedNow.length} berhasil): ${failureMessage}`,
      );
      return;
    }

    onApplied(
      `${appliedNow.length} alokasi anggaran berhasil ditambahkan dari rekomendasi.`,
    );
  }

  return (
    <NeoDialog
      title="Rekomendasi anggaran"
      description="Pilih kategori pengeluaran, tandai prioritas bila perlu, lalu hitung rekomendasi dengan analisis AI. Bila AI tidak tersedia, sistem memakai perhitungan deterministik berbasis riwayat periode selesai."
      size="lg"
      onClose={isCalculating || isApplying ? () => undefined : onClose}
    >
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-lg font-bold">
              1. Pilih kategori pengeluaran
            </h3>
            <p className="text-sm text-muted">
              Kategori prioritas mendapat bobot dua kali lipat. Perubahan pilihan
              akan menghapus hasil perhitungan sebelumnya.
            </p>
          </div>

          {categories.length === 0 ? (
            <div className="rounded-[6px] border-[3px] border-dashed border-ink bg-background p-4 text-sm text-muted">
              Belum ada kategori pengeluaran. Tambahkan kategori terlebih dahulu
              di halaman Kategori.
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {categories.map((category) => {
                const isSelected = selectedIds.includes(category.id);
                const isPriority = priorityIds.includes(category.id);
                const hasBudget = existingIds.has(category.id);

                return (
                  <li
                    key={category.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-[6px] border-[3px] border-ink px-3 py-2 ${
                      isSelected ? "bg-primary" : "bg-surface"
                    }`}
                  >
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelected(category.id)}
                        className="size-5 shrink-0 accent-ink"
                      />
                      <span className="truncate font-display text-sm font-bold">
                        {category.name}
                      </span>
                      {hasBudget ? (
                        <span className="neo-chip bg-surface text-[10px]">
                          Sudah dialokasikan
                        </span>
                      ) : null}
                    </label>
                    <button
                      type="button"
                      aria-pressed={isPriority}
                      disabled={!isSelected}
                      onClick={() => togglePriority(category.id)}
                      className={`neo-border-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] px-2.5 py-1.5 font-display text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        isPriority
                          ? "bg-ink text-white"
                          : "bg-surface hover:bg-background"
                      }`}
                    >
                      <Star
                        aria-hidden="true"
                        className={`size-3.5 ${isPriority ? "fill-primary" : ""}`}
                        strokeWidth={2.5}
                      />
                      <span>{isPriority ? "Prioritas" : "Tandai prioritas"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <FormAlert message={selectionError} />

          <button
            type="button"
            onClick={handleCalculate}
            disabled={isCalculating || categories.length === 0}
            aria-busy={isCalculating}
            className="neo-btn neo-btn-primary w-fit"
          >
            {isCalculating ? (
              <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
            ) : (
              <Sparkles aria-hidden="true" className="size-5" strokeWidth={2.5} />
            )}
            <span>
              {isCalculating ? "Menghitung..." : "Hitung rekomendasi"}
            </span>
          </button>
        </section>

        {recommendation ? (
          <section className="flex flex-col gap-4 border-t-[3px] border-ink pt-5">
            <div className="flex flex-col gap-2">
              <h3 className="font-display text-lg font-bold">
                2. Tinjau dan sesuaikan rekomendasi
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`neo-chip ${
                    recommendation.data_source === "ai"
                      ? "bg-accent-pink"
                      : recommendation.data_source === "historical"
                        ? "bg-accent-green"
                        : "bg-accent-blue"
                  }`}
                >
                  {DATA_SOURCE_LABELS[recommendation.data_source] ??
                    recommendation.data_source}
                </span>
                <span className="neo-chip bg-surface">
                  {recommendation.history_period_count} periode selesai diperiksa
                </span>
                <span className="neo-chip bg-primary">
                  Total {formatBudgetCurrency(recommendation.total_recommended)}
                </span>
                {recommendation.unallocated_amount !== "0.00" ? (
                  <span className="neo-chip bg-surface">
                    Sisa{" "}
                    {formatBudgetCurrency(recommendation.unallocated_amount)}
                  </span>
                ) : null}
              </div>
              <p className="text-sm leading-relaxed text-muted">
                {recommendation.data_source === "ai"
                  ? "AI menganalisis dana awal, prioritas kategori, dan riwayat pengeluaran Anda. Hasil perhitungan AI sudah divalidasi server agar total tidak melebihi dana awal; jumlah tetap dapat disesuaikan sebelum diterapkan."
                  : recommendation.data_source === "historical"
                    ? "Rekomendasi memakai rata-rata pengeluaran kategori pada hingga tiga periode selesai terakhir sebelum periode ini. Kategori prioritas diberi bobot dua kali lipat. Jumlah dapat disesuaikan sebelum diterapkan."
                    : "Riwayat pengeluaran kategori yang dipilih belum mencukupi, sehingga rekomendasi memakai estimasi setara dana awal dengan bobot dua kali lipat untuk kategori prioritas. Jumlah dapat disesuaikan sebelum diterapkan."}
              </p>
            </div>

            {recommendation.summary ? (
              <div
                role="status"
                className="rounded-[6px] border-[3px] border-ink bg-accent-blue p-3.5"
              >
                <h4 className="font-display text-sm font-bold">Analisis AI</h4>
                <p className="mt-1 text-sm leading-relaxed text-ink">
                  {recommendation.summary}
                </p>
              </div>
            ) : null}

            <ul className="flex flex-col gap-3">
              {recommendation.categories.map((item) => {
                const isExisting =
                  existingIds.has(item.category_id) ||
                  appliedIdSet.has(item.category_id);
                const amountValue =
                  editedAmounts[item.category_id] ?? item.recommended_amount;

                return (
                  <li
                    key={item.category_id}
                    className="flex flex-col gap-3 rounded-[6px] border-[3px] border-ink bg-background p-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold">
                          {item.category_name}
                        </span>
                        {item.priority ? (
                          <span className="neo-chip bg-primary">Prioritas</span>
                        ) : null}
                        <span className="neo-chip bg-surface">
                          {DATA_SOURCE_LABELS[item.data_source] ?? item.data_source}
                        </span>
                        <span className="neo-chip bg-surface">
                          {CONFIDENCE_LABELS[item.confidence] ?? item.confidence}
                        </span>
                        {isExisting ? (
                          <span className="neo-chip bg-accent-green">
                            Sudah dialokasikan
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-muted">
                      {item.recommendation_reason}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`recommendation-amount-${item.category_id}`}
                        className="neo-label text-xs"
                      >
                        Jumlah yang diterapkan
                      </label>
                      <input
                        id={`recommendation-amount-${item.category_id}`}
                        value={amountValue}
                        onChange={(event) => {
                          setEditedAmounts((current) => ({
                            ...current,
                            [item.category_id]: event.target.value,
                          }));
                          setApplyError(null);
                        }}
                        disabled={isExisting}
                        inputMode="decimal"
                        autoComplete="off"
                        className="neo-input min-h-[42px] max-w-xs py-2 disabled:cursor-not-allowed disabled:bg-background disabled:opacity-70"
                      />
                      {isExisting ? (
                        <p className="text-xs text-muted">
                          Kategori ini sudah memiliki alokasi. Ubah jumlahnya lewat
                          daftar alokasi periode.
                        </p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>

            <FormAlert message={applyError} />

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-muted">
                Rekomendasi tidak otomatis disimpan. Hanya kategori baru dengan
                jumlah di atas Rp 0,00 yang akan ditambahkan sebagai alokasi.
              </p>
              <button
                type="button"
                onClick={handleApply}
                disabled={isApplying}
                aria-busy={isApplying}
                className="neo-btn neo-btn-primary shrink-0"
              >
                {isApplying ? (
                  <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
                ) : (
                  <Check aria-hidden="true" className="size-5" strokeWidth={3} />
                )}
                <span>
                  {isApplying ? "Menerapkan..." : "Terapkan ke anggaran"}
                </span>
              </button>
            </div>
          </section>
        ) : null}

        <div className="flex justify-end border-t-[3px] border-ink pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isCalculating || isApplying}
            className="neo-btn neo-btn-surface"
          >
            Tutup
          </button>
        </div>
      </div>
    </NeoDialog>
  );
}
