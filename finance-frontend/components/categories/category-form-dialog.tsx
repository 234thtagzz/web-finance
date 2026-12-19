"use client";

import { LoaderCircle, Save, TrendingDown, TrendingUp } from "lucide-react";
import { useState, type FormEvent } from "react";
import { FormAlert } from "@/components/ui/form-alert";
import { NeoDialog } from "@/components/ui/neo-dialog";
import { TextField } from "@/components/ui/text-field";
import { createCategory, updateCategory } from "@/lib/api/categories";
import {
  hasErrors,
  validateCategoryForm,
  type CategoryFieldErrors,
} from "@/lib/finance/validation";
import { firstFieldError, normalizeApiError } from "@/lib/utils/errors";
import type { Category, CategoryType } from "@/types/finance";

interface CategoryFormDialogProps {
  category: Category | null;
  defaultType?: CategoryType;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const TYPE_OPTIONS: Array<{
  value: CategoryType;
  label: string;
  description: string;
  icon: typeof TrendingUp;
  accent: string;
}> = [
  {
    value: "expense",
    label: "Pengeluaran",
    description: "Belanja, tagihan, transportasi.",
    icon: TrendingDown,
    accent: "peer-checked:bg-accent-pink",
  },
  {
    value: "income",
    label: "Pemasukan",
    description: "Gaji, bonus, pendapatan lain.",
    icon: TrendingUp,
    accent: "peer-checked:bg-accent-green",
  },
];

export function CategoryFormDialog({
  category,
  defaultType = "expense",
  onClose,
  onSaved,
}: CategoryFormDialogProps) {
  const [name, setName] = useState(category?.name ?? "");
  const [type, setType] = useState<string>(
    category?.type ?? defaultType,
  );
  const [fieldErrors, setFieldErrors] = useState<CategoryFieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const isEditing = category !== null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending) {
      return;
    }

    const values = { name, type };
    const validationErrors = validateCategoryForm(values);

    if (hasErrors(validationErrors)) {
      setFieldErrors(validationErrors);
      setGeneralError(null);
      return;
    }

    setIsPending(true);
    setFieldErrors({});
    setGeneralError(null);

    try {
      const payload = {
        name: name.trim(),
        type: type as CategoryType,
      };
      const response = isEditing
        ? await updateCategory(category.id, payload)
        : await createCategory(payload);

      onSaved(
        response.message ||
          (isEditing
            ? "Kategori berhasil diperbarui."
            : "Kategori berhasil dibuat."),
      );
    } catch (caughtError) {
      const normalized = normalizeApiError(caughtError);
      const nameError = firstFieldError(normalized.fieldErrors, "name");
      const typeError = firstFieldError(normalized.fieldErrors, "type");
      const nextFieldErrors: CategoryFieldErrors = {};

      if (nameError) {
        nextFieldErrors.name = nameError;
      }

      if (typeError) {
        nextFieldErrors.type = typeError;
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
      title={isEditing ? "Ubah kategori" : "Tambah kategori"}
      description={
        isEditing
          ? "Perbarui nama atau tipe kategori milikmu."
          : "Buat kategori untuk merapikan pemasukan dan pengeluaran."
      }
      onClose={isPending ? () => undefined : onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <TextField
          id="category-name"
          label="Nama kategori"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setFieldErrors((current) => ({ ...current, name: undefined }));
          }}
          placeholder="Contoh: Makan Harian"
          maxLength={50}
          autoComplete="off"
          required
          error={fieldErrors.name}
          hint="2–50 karakter. Nama yang sama tidak bisa dipakai dua kali untuk tipe yang sama."
          autoFocus
        />

        <fieldset className="flex flex-col gap-2">
          <legend className="neo-label mb-2">
            Tipe kategori
            <span aria-hidden="true" className="ml-1 text-danger">
              *
            </span>
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {TYPE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = type === option.value;

              return (
                <label
                  key={option.value}
                  className="relative cursor-pointer"
                >
                  <input
                    type="radio"
                    name="category-type"
                    value={option.value}
                    checked={isSelected}
                    onChange={() => {
                      setType(option.value);
                      setFieldErrors((current) => ({
                        ...current,
                        type: undefined,
                      }));
                    }}
                    className="peer sr-only"
                  />
                  <span
                    className={`flex h-full items-start gap-3 rounded-[6px] border-[3px] border-ink p-3 transition-all peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-ink ${
                      option.accent
                    } ${
                      isSelected
                        ? "shadow-[4px_4px_0_0_#171717]"
                        : "bg-surface hover:bg-background"
                    }`}
                  >
                    <span className="neo-border-2 flex size-9 shrink-0 items-center justify-center rounded-[4px] bg-surface">
                      <Icon aria-hidden="true" className="size-4" strokeWidth={2.5} />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="font-display text-sm font-bold">
                        {option.label}
                      </span>
                      <span className="text-xs leading-snug text-muted">
                        {option.description}
                      </span>
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {fieldErrors.type ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {fieldErrors.type}
            </p>
          ) : null}
        </fieldset>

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
                  : "Buat kategori"}
            </span>
          </button>
        </div>
      </form>
    </NeoDialog>
  );
}
