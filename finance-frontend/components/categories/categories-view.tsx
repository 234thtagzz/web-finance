"use client";

import {
  CircleAlert,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Tags,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CategoryFormDialog } from "@/components/categories/category-form-dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FeedbackBanner } from "@/components/ui/feedback-banner";
import { useCategories } from "@/hooks/use-categories";
import { deleteCategory } from "@/lib/api/categories";
import {
  groupCategoriesByType,
  sortCategoriesByName,
} from "@/lib/finance/categories";
import { normalizeApiError } from "@/lib/utils/errors";
import type { Category, CategoryType } from "@/types/finance";

interface DialogState {
  mode: "create" | "edit";
  category: Category | null;
  defaultType: CategoryType;
}

interface BannerState {
  tone: "success" | "error";
  message: string;
}

const SECTION_META: Array<{
  type: CategoryType;
  title: string;
  eyebrow: string;
  description: string;
  accent: string;
  icon: typeof TrendingUp;
}> = [
  {
    type: "income",
    title: "Pemasukan",
    eyebrow: "Uang masuk",
    description: "Gaji, bonus, dan sumber pendapatan lain.",
    accent: "bg-accent-green",
    icon: TrendingUp,
  },
  {
    type: "expense",
    title: "Pengeluaran",
    eyebrow: "Uang keluar",
    description: "Belanja harian, tagihan, dan pengeluaran lain.",
    accent: "bg-accent-pink",
    icon: TrendingDown,
  },
];

export function CategoriesView() {
  const { categories, isLoading, error, reload } = useCategories();
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [banner, setBanner] = useState<BannerState | null>(null);

  const grouped = useMemo(
    () => groupCategoriesByType(sortCategoriesByName(categories)),
    [categories],
  );

  useEffect(() => {
    if (banner?.tone !== "success") {
      return;
    }

    const timeout = window.setTimeout(() => setBanner(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [banner]);

  function openCreate(defaultType: CategoryType = "expense") {
    setDialog({ mode: "create", category: null, defaultType });
  }

  function openEdit(category: Category) {
    setDialog({ mode: "edit", category, defaultType: category.type });
  }

  function handleSaved(message: string) {
    setDialog(null);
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
      await deleteCategory(deleteTarget.id);
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      setBanner({
        tone: "success",
        message: `Kategori "${deletedName}" berhasil dihapus.`,
      });
      reload();
    } catch (caughtError) {
      setDeleteError(normalizeApiError(caughtError).message);
    } finally {
      setIsDeleting(false);
    }
  }

  const totalCount = categories.length;
  const isInitialLoading = isLoading && totalCount === 0;

  return (
    <div className="flex flex-col gap-7">
      <section className="neo-card relative overflow-hidden bg-primary p-6 sm:p-8">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-10 hidden size-32 rotate-12 rounded-[8px] border-[3px] border-ink bg-accent-blue lg:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 right-28 hidden size-20 rotate-45 border-[3px] border-ink bg-accent-pink lg:block"
        />
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-2xl flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="neo-chip bg-surface">
                <Tags aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
                Kategori
              </span>
              <span className="neo-chip bg-accent-green">Fase 2</span>
            </div>
            <h1 className="font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl">
              Kategori transaksi
            </h1>
            <p className="max-w-[58ch] text-sm font-medium leading-relaxed text-ink/85 sm:text-base">
              Kelompokkan pemasukan dan pengeluaran dengan kategori pribadi. Nama kategori
              unik per tipe, dan tipe yang sudah dipakai transaksi tidak bisa diubah.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCreate("expense")}
            className="neo-btn bg-surface shrink-0"
          >
            <Plus aria-hidden="true" className="size-5" strokeWidth={3} />
            <span>Tambah kategori</span>
          </button>
        </div>
      </section>

      {banner ? <FeedbackBanner tone={banner.tone} message={banner.message} /> : null}

      {error && categories.length > 0 ? (
        <FeedbackBanner tone="error" message={error} />
      ) : null}

      <section
        aria-label="Ringkasan kategori"
        className="grid gap-4 sm:grid-cols-3"
      >
        {[
          {
            label: "Total kategori",
            value: totalCount,
            accent: "bg-primary",
          },
          {
            label: "Kategori pemasukan",
            value: grouped.income.length,
            accent: "bg-accent-green",
          },
          {
            label: "Kategori pengeluaran",
            value: grouped.expense.length,
            accent: "bg-accent-pink",
          },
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
          <span className="sr-only">Memuat kategori...</span>
          {[0, 1].map((index) => (
            <div
              key={index}
              className="neo-card flex min-h-[260px] animate-pulse flex-col gap-4 p-5"
            >
              <div className="h-12 w-2/3 rounded-[6px] border-[2px] border-ink bg-background" />
              <div className="h-16 rounded-[6px] border-[2px] border-ink bg-background" />
              <div className="h-16 rounded-[6px] border-[2px] border-ink bg-background" />
            </div>
          ))}
        </div>
      ) : error && categories.length === 0 ? (
        <section className="neo-card flex flex-col items-start gap-4 p-6 sm:p-8">
          <span className="neo-border-2 neo-shadow-sm flex size-12 items-center justify-center rounded-[6px] bg-danger-soft text-danger">
            <CircleAlert aria-hidden="true" className="size-6" strokeWidth={2.5} />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-xl font-bold">Kategori gagal dimuat</h2>
            <p className="text-sm leading-relaxed text-muted">{error}</p>
          </div>
          <button type="button" onClick={reload} className="neo-btn neo-btn-primary">
            <RefreshCw aria-hidden="true" className="size-5" strokeWidth={2.5} />
            <span>Coba lagi</span>
          </button>
        </section>
      ) : (
        <div
          className={`grid gap-5 lg:grid-cols-2 ${isLoading ? "opacity-70" : ""}`}
          aria-busy={isLoading}
        >
          {SECTION_META.map((section) => {
            const Icon = section.icon;
            const items = grouped[section.type];

            return (
              <section
                key={section.type}
                aria-labelledby={`category-section-${section.type}`}
                className="neo-card flex flex-col overflow-hidden"
              >
                <div className="flex flex-col gap-4 border-b-[3px] border-ink bg-background p-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span
                      className={`neo-border-2 flex size-11 shrink-0 items-center justify-center rounded-[6px] ${section.accent}`}
                    >
                      <Icon aria-hidden="true" className="size-5" strokeWidth={2.5} />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
                        {section.eyebrow}
                      </span>
                      <h2
                        id={`category-section-${section.type}`}
                        className="font-display text-2xl font-bold tracking-tight"
                      >
                        {section.title}
                      </h2>
                      <p className="text-sm text-muted">{section.description}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="neo-chip bg-surface">{items.length} item</span>
                    <button
                      type="button"
                      onClick={() => openCreate(section.type)}
                      aria-label={`Tambah kategori ${section.title.toLowerCase()}`}
                      className="neo-border-2 flex size-10 items-center justify-center rounded-[6px] bg-surface transition-transform hover:-translate-y-0.5 hover:bg-primary"
                    >
                      <Plus aria-hidden="true" className="size-5" strokeWidth={3} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  {items.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-[6px] border-[3px] border-dashed border-ink bg-background px-4 py-8 text-center">
                      <p className="font-display text-base font-bold">
                        Belum ada kategori {section.title.toLowerCase()}.
                      </p>
                      <p className="max-w-sm text-sm text-muted">
                        Tambahkan kategori agar transaksi {section.title.toLowerCase()} bisa
                        dicatat dan difilter dengan rapi.
                      </p>
                      <button
                        type="button"
                        onClick={() => openCreate(section.type)}
                        className="neo-btn neo-btn-surface mt-1 min-h-[42px] px-4 py-2 text-sm"
                      >
                        <Plus aria-hidden="true" className="size-4" strokeWidth={3} />
                        <span>Tambah {section.title.toLowerCase()}</span>
                      </button>
                    </div>
                  ) : (
                    <ul className="flex flex-col gap-3">
                      {items.map((category) => (
                        <li
                          key={category.id}
                          className="group flex items-center justify-between gap-3 rounded-[6px] border-[3px] border-ink bg-surface px-4 py-3 shadow-[3px_3px_0_0_#171717] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              aria-hidden="true"
                              className={`neo-border-2 size-4 shrink-0 rounded-[3px] ${section.accent}`}
                            />
                            <span className="truncate font-display text-base font-bold">
                              {category.name}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(category)}
                              aria-label={`Ubah kategori ${category.name}`}
                              title="Ubah kategori"
                              className="neo-border-2 flex size-9 items-center justify-center rounded-[6px] bg-background transition-colors hover:bg-primary"
                            >
                              <Pencil aria-hidden="true" className="size-4" strokeWidth={2.5} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteTarget(category);
                                setDeleteError(null);
                              }}
                              aria-label={`Hapus kategori ${category.name}`}
                              title="Hapus kategori"
                              className="neo-border-2 flex size-9 items-center justify-center rounded-[6px] bg-background text-danger transition-colors hover:bg-danger-soft"
                            >
                              <Trash2 aria-hidden="true" className="size-4" strokeWidth={2.5} />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {!isInitialLoading && !error ? (
        <p className="flex items-center gap-2 text-xs font-semibold text-muted">
          {isLoading ? (
            <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
          ) : null}
          Kategori dipisahkan per tipe dan hanya bisa diakses oleh akunmu.
        </p>
      ) : null}

      {dialog ? (
        <CategoryFormDialog
          key={dialog.category?.id ?? `new-${dialog.defaultType}`}
          category={dialog.category}
          defaultType={dialog.defaultType}
          onClose={() => setDialog(null)}
          onSaved={handleSaved}
        />
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Hapus kategori?"
          message={`Kategori "${deleteTarget.name}" akan dihapus permanen. Kategori yang masih memiliki transaksi tidak dapat dihapus.`}
          confirmLabel="Hapus kategori"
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
