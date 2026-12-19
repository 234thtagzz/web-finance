"use client";

import { Link2, LoaderCircle, Save } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FormAlert } from "@/components/ui/form-alert";
import { NeoDialog } from "@/components/ui/neo-dialog";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { createTransaction, updateTransaction } from "@/lib/api/transactions";
import { todayIsoDate } from "@/lib/finance/format";
import {
  hasErrors,
  validateTransactionForm,
  type TransactionFieldErrors,
  type TransactionFormValues,
} from "@/lib/finance/validation";
import { firstFieldError, normalizeApiError } from "@/lib/utils/errors";
import type { Category, Transaction } from "@/types/finance";

interface TransactionFormDialogProps {
  transaction: Transaction | null;
  categories: Category[];
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function TransactionFormDialog({
  transaction,
  categories,
  onClose,
  onSaved,
}: TransactionFormDialogProps) {
  const isEditing = transaction !== null;
  const [categoryId, setCategoryId] = useState(
    transaction ? String(transaction.category_id) : "",
  );
  const [amount, setAmount] = useState(transaction?.amount ?? "");
  const [description, setDescription] = useState(transaction?.description ?? "");
  const [date, setDate] = useState(transaction?.date ?? todayIsoDate());
  const [fieldErrors, setFieldErrors] = useState<TransactionFieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const hasCategories = categories.length > 0;

  function clearFieldError(field: keyof TransactionFieldErrors) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending) {
      return;
    }

    if (!hasCategories) {
      setGeneralError("Buat kategori terlebih dahulu sebelum mencatat transaksi.");
      return;
    }

    const values: TransactionFormValues = {
      categoryId,
      amount,
      description,
      date,
    };
    const validationErrors = validateTransactionForm(values);

    if (hasErrors(validationErrors)) {
      setFieldErrors(validationErrors);
      setGeneralError(null);
      return;
    }

    setIsPending(true);
    setFieldErrors({});
    setGeneralError(null);

    const trimmedDescription = description.trim();
    const payload = {
      category_id: Number(categoryId),
      amount: amount.trim(),
      description: trimmedDescription.length > 0 ? trimmedDescription : null,
      date,
    };

    try {
      const response = isEditing
        ? await updateTransaction(transaction.id, payload)
        : await createTransaction(payload);

      onSaved(
        response.message ||
          (isEditing
            ? "Transaksi berhasil diperbarui."
            : "Transaksi berhasil dibuat."),
      );
    } catch (caughtError) {
      const normalized = normalizeApiError(caughtError);
      const nextFieldErrors: TransactionFieldErrors = {};
      const fieldMap = [
        ["category_id", "category_id"],
        ["amount", "amount"],
        ["description", "description"],
        ["date", "date"],
      ] as const;

      for (const [serverField, formField] of fieldMap) {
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
      title={isEditing ? "Ubah transaksi" : "Catat transaksi"}
      description={
        isEditing
          ? "Perbarui detail transaksi milikmu."
          : "Catat pemasukan atau pengeluaran baru."
      }
      size="lg"
      onClose={isPending ? () => undefined : onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {!hasCategories ? (
          <div className="flex flex-col gap-3 rounded-[6px] border-[3px] border-ink bg-primary p-4">
            <p className="text-sm font-bold leading-relaxed">
              Kamu belum punya kategori. Buat minimal satu kategori sebelum mencatat
              transaksi.
            </p>
            <Link href="/categories" className="neo-btn neo-btn-surface w-fit min-h-[42px] px-4 py-2 text-sm">
              <Link2 aria-hidden="true" className="size-4" strokeWidth={2.5} />
              <span>Buka halaman kategori</span>
            </Link>
          </div>
        ) : null}

        <SelectField
          id="transaction-category"
          label="Kategori"
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value);
            clearFieldError("category_id");
          }}
          required
          error={fieldErrors.category_id}
          hint="Tipe pemasukan atau pengeluaran mengikuti kategori yang dipilih."
        >
          <option value="">Pilih kategori</option>
          {categories.some((category) => category.type === "income") ? (
            <optgroup label="Pemasukan">
              {categories
                .filter((category) => category.type === "income")
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </optgroup>
          ) : null}
          {categories.some((category) => category.type === "expense") ? (
            <optgroup label="Pengeluaran">
              {categories
                .filter((category) => category.type === "expense")
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </optgroup>
          ) : null}
        </SelectField>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="transaction-amount"
            label="Jumlah"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              clearFieldError("amount");
            }}
            placeholder="Contoh: 25000 atau 25000.50"
            inputMode="decimal"
            autoComplete="off"
            required
            error={fieldErrors.amount}
            hint="Angka positif, maksimal 2 angka desimal. Gunakan titik untuk desimal."
          />
          <TextField
            id="transaction-date"
            label="Tanggal"
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              clearFieldError("date");
            }}
            required
            error={fieldErrors.date}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="transaction-description" className="neo-label">
            Deskripsi
            <span className="ml-2 text-xs font-semibold normal-case tracking-normal text-muted">
              (opsional)
            </span>
          </label>
          <textarea
            id="transaction-description"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              clearFieldError("description");
            }}
            rows={3}
            maxLength={255}
            placeholder="Contoh: Makan siang bersama tim"
            aria-invalid={fieldErrors.description ? "true" : undefined}
            aria-describedby={
              fieldErrors.description ? "transaction-description-error" : undefined
            }
            className="neo-input resize-y"
          />
          {fieldErrors.description ? (
            <p
              id="transaction-description-error"
              role="alert"
              className="text-sm font-semibold text-danger"
            >
              {fieldErrors.description}
            </p>
          ) : (
            <p className="text-sm text-muted">
              {description.trim().length}/255 karakter. Kosongkan jika tidak perlu.
            </p>
          )}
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
            disabled={isPending || !hasCategories}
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
                  : "Catat transaksi"}
            </span>
          </button>
        </div>
      </form>
    </NeoDialog>
  );
}
