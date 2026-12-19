"use client";

import { LoaderCircle, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { FormAlert } from "@/components/ui/form-alert";
import { NeoDialog } from "@/components/ui/neo-dialog";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { createBudget, updateBudget } from "@/lib/api/budget-periods";
import {
  DEFAULT_ALERT_THRESHOLD,
  formatBudgetCurrency,
  formatCentsToAmount,
  normalizeThresholdForPayload,
  parseAmountToCents,
  remainingAllocationCents,
  validateBudgetAllocationForm,
  type BudgetAllocationFormErrors,
} from "@/lib/finance/budget";
import { hasErrors } from "@/lib/finance/validation";
import { firstFieldError, normalizeApiError } from "@/lib/utils/errors";
import type {
  Budget,
  BudgetPayload,
  BudgetPeriod,
  BudgetUpdatePayload,
  Category,
} from "@/types/finance";

interface BudgetAllocationFormDialogProps {
  period: BudgetPeriod;
  budget: Budget | null;
  budgets: Budget[];
  availableCategories: Category[];
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function BudgetAllocationFormDialog({
  period,
  budget,
  budgets,
  availableCategories,
  onClose,
  onSaved,
}: BudgetAllocationFormDialogProps) {
  const isEditing = budget !== null;
  const [categoryId, setCategoryId] = useState(
    budget ? String(budget.category_id) : "",
  );
  const [plannedAmount, setPlannedAmount] = useState(
    budget?.planned_amount ?? "",
  );
  const [alertThreshold, setAlertThreshold] = useState(
    budget?.alert_threshold ?? DEFAULT_ALERT_THRESHOLD,
  );
  const [fieldErrors, setFieldErrors] = useState<BudgetAllocationFormErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const remainingCents = remainingAllocationCents(period.initial_amount, budgets);
  const ownPlannedCents = budget
    ? (parseAmountToCents(budget.planned_amount) ?? 0)
    : 0;
  const maxPlannedCents = isEditing
    ? remainingCents + ownPlannedCents
    : remainingCents;

  function clearFieldError(field: keyof BudgetAllocationFormErrors) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending) {
      return;
    }

    if (!isEditing && availableCategories.length === 0) {
      setGeneralError("Semua kategori pengeluaran sudah memiliki alokasi.");
      return;
    }

    const validationErrors = validateBudgetAllocationForm(
      { categoryId, plannedAmount, alertThreshold },
      { requireCategory: !isEditing, maxPlannedCents },
    );

    if (hasErrors(validationErrors)) {
      setFieldErrors(validationErrors);
      setGeneralError(null);
      return;
    }

    setIsPending(true);
    setFieldErrors({});
    setGeneralError(null);

    const threshold = normalizeThresholdForPayload(alertThreshold);

    try {
      const response = isEditing
        ? await updateBudget(period.id, budget.id, {
            planned_amount: plannedAmount.trim(),
            ...(threshold ? { alert_threshold: threshold } : {}),
          } satisfies BudgetUpdatePayload)
        : await createBudget(period.id, {
            category_id: Number(categoryId),
            planned_amount: plannedAmount.trim(),
            ...(threshold ? { alert_threshold: threshold } : {}),
          } satisfies BudgetPayload);

      onSaved(
        response.message ||
          (isEditing
            ? "Alokasi anggaran berhasil diperbarui."
            : "Alokasi anggaran berhasil ditambahkan."),
      );
    } catch (caughtError) {
      const normalized = normalizeApiError(caughtError);
      const nextFieldErrors: BudgetAllocationFormErrors = {};
      const categoryError = firstFieldError(
        normalized.fieldErrors,
        "category_id",
      );
      const plannedError = firstFieldError(
        normalized.fieldErrors,
        "planned_amount",
      );
      const thresholdError = firstFieldError(
        normalized.fieldErrors,
        "alert_threshold",
      );

      if (categoryError) {
        nextFieldErrors.category_id = categoryError;
      }

      if (plannedError) {
        nextFieldErrors.planned_amount = plannedError;
      }

      if (thresholdError) {
        nextFieldErrors.alert_threshold = thresholdError;
      }

      if (Object.keys(nextFieldErrors).length > 0) {
        setFieldErrors(nextFieldErrors);
      } else {
        setGeneralError(normalized.message);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <NeoDialog
      title={isEditing ? "Ubah alokasi anggaran" : "Tambah alokasi anggaran"}
      description={
        isEditing
          ? "Sesuaikan jumlah rencana atau ambang peringatan kategori ini."
          : "Pilih kategori pengeluaran dan tentukan jumlah rencananya."
      }
      onClose={isPending ? () => undefined : onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {isEditing ? (
          <div className="flex flex-col gap-1 rounded-[6px] border-[3px] border-ink bg-background px-4 py-3">
            <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
              Kategori
            </span>
            <span className="font-display text-lg font-bold">
              {budget.category.name}
            </span>
            <span className="text-xs text-muted">
              Kategori alokasi tidak dapat diganti. Hapus lalu tambahkan ulang jika
              perlu memilih kategori lain.
            </span>
          </div>
        ) : (
          <SelectField
            id="budget-allocation-category"
            label="Kategori pengeluaran"
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              clearFieldError("category_id");
            }}
            required
            error={fieldErrors.category_id}
            hint="Hanya kategori pengeluaran milikmu yang belum dialokasikan."
          >
            <option value="">Pilih kategori</option>
            {availableCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </SelectField>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="budget-allocation-amount"
            label="Jumlah rencana"
            value={plannedAmount}
            onChange={(event) => {
              setPlannedAmount(event.target.value);
              clearFieldError("planned_amount");
            }}
            placeholder="Contoh: 500000"
            inputMode="decimal"
            autoComplete="off"
            required
            error={fieldErrors.planned_amount}
            hint={`Maksimal ${formatBudgetCurrency(formatCentsToAmount(Math.max(0, maxPlannedCents)))}.`}
          />
          <TextField
            id="budget-allocation-threshold"
            label="Ambang peringatan (%)"
            value={alertThreshold}
            onChange={(event) => {
              setAlertThreshold(event.target.value);
              clearFieldError("alert_threshold");
            }}
            placeholder="80"
            inputMode="decimal"
            autoComplete="off"
            error={fieldErrors.alert_threshold}
            hint={
              isEditing
                ? "Antara 1 dan 100. Kosongkan untuk mempertahankan ambang saat ini."
                : "Antara 1 dan 100. Kosongkan untuk memakai 80%."
            }
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border-[3px] border-ink bg-primary px-4 py-3 text-sm font-bold">
          <span>Dana awal periode</span>
          <span>{formatBudgetCurrency(period.initial_amount)}</span>
        </div>

        <FormAlert message={generalError} />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="neo-btn neo-btn-surface"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isPending}
            aria-busy={isPending}
            className="neo-btn neo-btn-primary"
          >
            {isPending ? (
              <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
            ) : (
              <Save aria-hidden="true" className="size-5" strokeWidth={2.5} />
            )}
            <span>
              {isPending
                ? "Menyimpan..."
                : isEditing
                  ? "Simpan perubahan"
                  : "Tambah alokasi"}
            </span>
          </button>
        </div>
      </form>
    </NeoDialog>
  );
}
