"use client";

import { LoaderCircle, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { FormAlert } from "@/components/ui/form-alert";
import { NeoDialog } from "@/components/ui/neo-dialog";
import { TextField } from "@/components/ui/text-field";
import {
  createBudgetPeriod,
  updateBudgetPeriod,
} from "@/lib/api/budget-periods";
import {
  validateBudgetPeriodForm,
  type BudgetPeriodFormErrors,
  type BudgetPeriodFormValues,
} from "@/lib/finance/budget";
import { hasErrors } from "@/lib/finance/validation";
import { firstFieldError, normalizeApiError } from "@/lib/utils/errors";
import type { BudgetPeriod, BudgetPeriodPayload } from "@/types/finance";

interface BudgetPeriodFormDialogProps {
  period: BudgetPeriod | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function BudgetPeriodFormDialog({
  period,
  onClose,
  onSaved,
}: BudgetPeriodFormDialogProps) {
  const isEditing = period !== null;
  const [name, setName] = useState(period?.name ?? "");
  const [startDate, setStartDate] = useState(period?.start_date ?? "");
  const [endDate, setEndDate] = useState(period?.end_date ?? "");
  const [initialAmount, setInitialAmount] = useState(period?.initial_amount ?? "");
  const [fieldErrors, setFieldErrors] = useState<BudgetPeriodFormErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  function clearFieldError(field: keyof BudgetPeriodFormErrors) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending) {
      return;
    }

    const values: BudgetPeriodFormValues = {
      name,
      startDate,
      endDate,
      initialAmount,
    };
    const validationErrors = validateBudgetPeriodForm(values);

    if (hasErrors(validationErrors)) {
      setFieldErrors(validationErrors);
      setGeneralError(null);
      return;
    }

    setIsPending(true);
    setFieldErrors({});
    setGeneralError(null);

    const payload: BudgetPeriodPayload = {
      name: name.trim(),
      start_date: startDate.trim(),
      end_date: endDate.trim(),
      initial_amount: initialAmount.trim(),
    };

    try {
      const response = isEditing
        ? await updateBudgetPeriod(period.id, payload)
        : await createBudgetPeriod(payload);

      onSaved(
        response.message ||
          (isEditing
            ? "Periode anggaran berhasil diperbarui."
            : "Periode anggaran berhasil dibuat."),
      );
    } catch (caughtError) {
      const normalized = normalizeApiError(caughtError);
      const nextFieldErrors: BudgetPeriodFormErrors = {};
      const fields: Array<[string, keyof BudgetPeriodFormErrors]> = [
        ["name", "name"],
        ["start_date", "start_date"],
        ["end_date", "end_date"],
        ["initial_amount", "initial_amount"],
      ];

      for (const [serverField, formField] of fields) {
        const message = firstFieldError(normalized.fieldErrors, serverField);

        if (message) {
          nextFieldErrors[formField] = message;
        }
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
      title={isEditing ? "Ubah periode anggaran" : "Buat periode anggaran"}
      description={
        isEditing
          ? "Perbarui nama, rentang tanggal, atau dana awal periode draf."
          : "Tentukan rentang tanggal dan dana awal sebagai dasar rencana anggaran."
      }
      size="lg"
      onClose={isPending ? () => undefined : onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <TextField
          id="budget-period-name"
          label="Nama periode"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearFieldError("name");
          }}
          placeholder="Contoh: Anggaran Desember 2026"
          maxLength={100}
          autoComplete="off"
          required
          error={fieldErrors.name}
          hint="2–100 karakter. Tidak boleh tumpang tindih dengan periode lain milikmu."
          autoFocus
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="budget-period-start-date"
            label="Tanggal mulai"
            type="date"
            value={startDate}
            onChange={(event) => {
              setStartDate(event.target.value);
              clearFieldError("start_date");
              clearFieldError("end_date");
            }}
            required
            error={fieldErrors.start_date}
          />
          <TextField
            id="budget-period-end-date"
            label="Tanggal selesai"
            type="date"
            value={endDate}
            onChange={(event) => {
              setEndDate(event.target.value);
              clearFieldError("end_date");
            }}
            required
            error={fieldErrors.end_date}
            hint="Rentang tanggal inklusif."
          />
        </div>

        <TextField
          id="budget-period-initial-amount"
          label="Dana awal"
          value={initialAmount}
          onChange={(event) => {
            setInitialAmount(event.target.value);
            clearFieldError("initial_amount");
          }}
          placeholder="Contoh: 1500000 atau 1500000.50"
          inputMode="decimal"
          autoComplete="off"
          required
          error={fieldErrors.initial_amount}
          hint="Angka non-negatif, maksimal dua angka desimal. Total alokasi tidak boleh melebihi dana awal."
        />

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
                  : "Buat periode"}
            </span>
          </button>
        </div>
      </form>
    </NeoDialog>
  );
}
