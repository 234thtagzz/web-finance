"use client";

import { Filter, LoaderCircle, RotateCcw, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { FormAlert } from "@/components/ui/form-alert";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { isValidIsoDate } from "@/lib/finance/validation";
import type {
  Category,
  CategoryType,
  SortDirection,
  TransactionFilters,
  TransactionSortBy,
} from "@/types/finance";

interface TransactionFiltersProps {
  filters: TransactionFilters;
  categories: Category[];
  categoriesLoading: boolean;
  onApply: (next: TransactionFilters) => void;
  onReset: () => void;
}

interface FilterDraft {
  search: string;
  categoryId: string;
  type: string;
  startDate: string;
  endDate: string;
  month: string;
  year: string;
  sortBy: TransactionSortBy;
  sortDirection: SortDirection;
  perPage: string;
}

function toDraft(filters: TransactionFilters): FilterDraft {
  return {
    search: filters.search,
    categoryId: filters.categoryId !== null ? String(filters.categoryId) : "",
    type: filters.type ?? "",
    startDate: filters.startDate,
    endDate: filters.endDate,
    month: filters.month,
    year: filters.year,
    sortBy: filters.sortBy,
    sortDirection: filters.sortDirection,
    perPage: String(filters.perPage),
  };
}

function countActiveFilters(filters: TransactionFilters): number {
  return [
    filters.search.trim().length > 0,
    filters.categoryId !== null,
    filters.type !== null,
    filters.startDate.length > 0,
    filters.endDate.length > 0,
    filters.month.length > 0,
    filters.year.length > 0,
  ].filter(Boolean).length;
}

const YEAR_PATTERN = /^(19|20)\d{2}$|^2100$/;
const PER_PAGE_OPTIONS = [15, 25, 50, 100];

export function TransactionFiltersPanel({
  filters,
  categories,
  categoriesLoading,
  onApply,
  onReset,
}: TransactionFiltersProps) {
  const [draft, setDraft] = useState<FilterDraft>(() => toDraft(filters));
  const [formError, setFormError] = useState<string | null>(null);

  const activeCount = countActiveFilters(filters);

  function updateDraft<K extends keyof FilterDraft>(key: K, value: FilterDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    if (formError) {
      setFormError(null);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const startDate = draft.startDate.trim();
    const endDate = draft.endDate.trim();
    const year = draft.year.trim();
    const month = draft.month.trim();
    const search = draft.search.trim();

    if (search.length > 100) {
      setFormError("Kata kunci maksimal 100 karakter.");
      return;
    }

    if (startDate.length > 0 && !isValidIsoDate(startDate)) {
      setFormError("Tanggal mulai tidak valid.");
      return;
    }

    if (endDate.length > 0 && !isValidIsoDate(endDate)) {
      setFormError("Tanggal akhir tidak valid.");
      return;
    }

    if (startDate.length > 0 && endDate.length > 0 && endDate < startDate) {
      setFormError("Tanggal akhir tidak boleh lebih awal dari tanggal mulai.");
      return;
    }

    if (year.length > 0 && !YEAR_PATTERN.test(year)) {
      setFormError("Tahun harus berada di antara 1900 dan 2100.");
      return;
    }

    if (month.length > 0 && !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      setFormError("Bulan tidak valid.");
      return;
    }

    const perPage = PER_PAGE_OPTIONS.includes(Number(draft.perPage))
      ? Number(draft.perPage)
      : 15;

    const next: TransactionFilters = {
      search,
      categoryId: draft.categoryId.length > 0 ? Number(draft.categoryId) : null,
      type:
        draft.type === "income" || draft.type === "expense"
          ? (draft.type as CategoryType)
          : null,
      startDate,
      endDate,
      month,
      year,
      sortBy: draft.sortBy,
      sortDirection: draft.sortDirection,
      page: 1,
      perPage,
    };

    setFormError(null);
    onApply(next);
  }

  function handleReset() {
    setFormError(null);
    onReset();
  }

  const knownCategoryIds = new Set(categories.map((category) => category.id));
  const draftCategoryId = draft.categoryId.length > 0 ? Number(draft.categoryId) : null;
  const hasUnknownCategory =
    draftCategoryId !== null &&
    !Number.isNaN(draftCategoryId) &&
    !knownCategoryIds.has(draftCategoryId);

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Filter transaksi"
      className="neo-card overflow-hidden shadow-[6px_6px_0_0_#171717]"
    >
      <div className="flex flex-col gap-3 border-b-[3px] border-ink bg-background px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="neo-border-2 flex size-10 items-center justify-center rounded-[6px] bg-primary">
            <Filter aria-hidden="true" className="size-5" strokeWidth={2.5} />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold leading-tight">Saring transaksi</h2>
            <p className="text-xs font-semibold text-muted">
              Filter tersimpan di URL sehingga bisa dibagikan atau dimuat ulang.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {activeCount > 0 ? (
            <span className="neo-chip bg-accent-green">{activeCount} filter aktif</span>
          ) : (
            <span className="neo-chip bg-surface">Tanpa filter</span>
          )}
          {categoriesLoading ? (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
              <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
              Memuat kategori
            </span>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <TextField
            id="filter-search"
            label="Cari deskripsi"
            type="search"
            value={draft.search}
            onChange={(event) => updateDraft("search", event.target.value)}
            placeholder="Contoh: makan siang"
            maxLength={100}
            autoComplete="off"
          />
        </div>

        <SelectField
          id="filter-category"
          label="Kategori"
          value={draft.categoryId}
          onChange={(event) => updateDraft("categoryId", event.target.value)}
        >
          <option value="">Semua kategori</option>
          {hasUnknownCategory && draftCategoryId !== null ? (
            <option value={String(draftCategoryId)}>
              Kategori #{String(draftCategoryId)}
            </option>
          ) : null}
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

        <SelectField
          id="filter-type"
          label="Tipe transaksi"
          value={draft.type}
          onChange={(event) => updateDraft("type", event.target.value)}
        >
          <option value="">Semua tipe</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </SelectField>

        <TextField
          id="filter-month"
          label="Bulan"
          type="month"
          value={draft.month}
          onChange={(event) => updateDraft("month", event.target.value)}
        />

        <TextField
          id="filter-year"
          label="Tahun"
          type="number"
          inputMode="numeric"
          min={1900}
          max={2100}
          step={1}
          value={draft.year}
          onChange={(event) => updateDraft("year", event.target.value)}
          placeholder="Contoh: 2026"
        />

        <TextField
          id="filter-start-date"
          label="Dari tanggal"
          type="date"
          value={draft.startDate}
          onChange={(event) => updateDraft("startDate", event.target.value)}
        />

        <TextField
          id="filter-end-date"
          label="Sampai tanggal"
          type="date"
          value={draft.endDate}
          onChange={(event) => updateDraft("endDate", event.target.value)}
        />

        <SelectField
          id="filter-sort-by"
          label="Urutkan berdasarkan"
          value={draft.sortBy}
          onChange={(event) =>
            updateDraft("sortBy", event.target.value as TransactionSortBy)
          }
        >
          <option value="date">Tanggal</option>
          <option value="amount">Jumlah</option>
          <option value="created_at">Waktu dibuat</option>
        </SelectField>

        <SelectField
          id="filter-sort-direction"
          label="Arah urutan"
          value={draft.sortDirection}
          onChange={(event) =>
            updateDraft("sortDirection", event.target.value as SortDirection)
          }
        >
          <option value="desc">Menurun (terbaru/terbesar dulu)</option>
          <option value="asc">Menaik (terlama/terkecil dulu)</option>
        </SelectField>

        <SelectField
          id="filter-per-page"
          label="Baris per halaman"
          value={draft.perPage}
          onChange={(event) => updateDraft("perPage", event.target.value)}
        >
          <option value="15">15 baris</option>
          <option value="25">25 baris</option>
          <option value="50">50 baris</option>
          <option value="100">100 baris</option>
        </SelectField>
      </div>

      {formError ? (
        <div className="px-5 pb-4">
          <FormAlert message={formError} />
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-t-[3px] border-ink bg-background px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-semibold leading-relaxed text-muted">
          Kombinasikan kategori, tipe, rentang tanggal, bulan, dan tahun sesuai kebutuhan.
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleReset}
            disabled={activeCount === 0 && filters.page === 1 && filters.perPage === 15 && filters.sortBy === "date" && filters.sortDirection === "desc"}
            className="neo-btn neo-btn-surface min-h-[44px] px-4 py-2 text-sm"
          >
            <RotateCcw aria-hidden="true" className="size-4" strokeWidth={2.5} />
            <span>Reset</span>
          </button>
          <button
            type="submit"
            className="neo-btn neo-btn-primary min-h-[44px] px-5 py-2 text-sm"
          >
            <Search aria-hidden="true" className="size-4" strokeWidth={2.5} />
            <span>Terapkan filter</span>
          </button>
        </div>
      </div>
    </form>
  );
}
