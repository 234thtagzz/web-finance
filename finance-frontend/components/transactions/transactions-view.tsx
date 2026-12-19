"use client";

import { Plus, ReceiptText } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { TransactionFiltersPanel } from "@/components/transactions/transaction-filters";
import { TransactionFormDialog } from "@/components/transactions/transaction-form-dialog";
import { TransactionList } from "@/components/transactions/transaction-list";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FeedbackBanner } from "@/components/ui/feedback-banner";
import { useCategories } from "@/hooks/use-categories";
import { useTransactions } from "@/hooks/use-transactions";
import { deleteTransaction } from "@/lib/api/transactions";
import {
  hasActiveTransactionFilters,
  parseTransactionFilters,
  serializeTransactionFilters,
} from "@/lib/finance/transaction-query";
import { normalizeApiError } from "@/lib/utils/errors";
import type { Transaction, TransactionFilters } from "@/types/finance";

interface DialogState {
  mode: "create" | "edit";
  transaction: Transaction | null;
}

interface BannerState {
  tone: "success" | "error";
  message: string;
}

export function TransactionsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  const filters = useMemo(
    () => parseTransactionFilters(searchKey),
    [searchKey],
  );

  const { transactions, meta, isLoading, error, reload } = useTransactions(filters);
  const {
    categories,
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useCategories();

  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [banner, setBanner] = useState<BannerState | null>(null);

  useEffect(() => {
    if (banner?.tone !== "success") {
      return;
    }

    const timeout = window.setTimeout(() => setBanner(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [banner]);

  function navigateWithFilters(next: TransactionFilters) {
    const query = serializeTransactionFilters(next);
    const target = query.length > 0 ? `${pathname}?${query}` : pathname;
    router.replace(target, { scroll: false });
  }

  function handleApplyFilters(next: TransactionFilters) {
    navigateWithFilters(next);
  }

  function handleResetFilters() {
    setBanner(null);
    router.replace(pathname, { scroll: false });
  }

  function handlePageChange(page: number) {
    if (page < 1) {
      return;
    }

    navigateWithFilters({ ...filters, page });
  }

  function openCreate() {
    setDialog({ mode: "create", transaction: null });
  }

  function openEdit(transaction: Transaction) {
    setDialog({ mode: "edit", transaction });
  }

  function handleSaved(message: string) {
    const wasCreate = dialog?.mode === "create";
    setDialog(null);
    setBanner({ tone: "success", message });

    if (wasCreate && filters.page > 1) {
      navigateWithFilters({ ...filters, page: 1 });
      return;
    }

    reload();
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || isDeleting) {
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);

    try {
      await deleteTransaction(deleteTarget.id);
      const deletedLabel = deleteTarget.description ?? `#${deleteTarget.id}`;
      const shouldStepBack =
        transactions.length === 1 && meta.current_page > 1 && !hasActiveTransactionFilters(filters);
      setDeleteTarget(null);
      setBanner({
        tone: "success",
        message: `Transaksi "${deletedLabel}" berhasil dihapus.`,
      });

      if (shouldStepBack) {
        navigateWithFilters({ ...filters, page: meta.current_page - 1 });
      } else {
        reload();
      }
    } catch (caughtError) {
      setDeleteError(normalizeApiError(caughtError).message);
    } finally {
      setIsDeleting(false);
    }
  }

  const activeFilters = hasActiveTransactionFilters(filters);

  return (
    <div className="flex flex-col gap-7">
      <section className="neo-card relative overflow-hidden bg-primary p-6 sm:p-8">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-12 hidden size-36 rotate-12 rounded-[8px] border-[3px] border-ink bg-accent-green lg:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-44 top-8 hidden size-16 rotate-45 border-[3px] border-ink bg-accent-pink lg:block"
        />
        <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_240px] lg:items-end">
          <div className="flex max-w-2xl flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="neo-chip bg-surface">
                <ReceiptText aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
                Transaksi
              </span>
              <span className="neo-chip bg-accent-blue">Fase 2</span>
            </div>
            <h1 className="font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl">
              Catatan pemasukan &amp; pengeluaran
            </h1>
            <p className="max-w-[60ch] text-sm font-medium leading-relaxed text-ink/85 sm:text-base">
              Catat setiap transaksi dengan kategori yang tepat, lalu cari dan saring
              berdasarkan teks, tipe, kategori, tanggal, bulan, atau tahun. Nominal
              disimpan sebagai desimal presisi tanpa pembulatan.
            </p>
            <div className="mt-1 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={openCreate}
                className="neo-btn bg-surface"
              >
                <Plus aria-hidden="true" className="size-5" strokeWidth={3} />
                <span>Catat transaksi baru</span>
              </button>
            </div>
          </div>

          <div className="neo-border rounded-[8px] bg-surface p-4 shadow-[5px_5px_0_0_#171717]">
            <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
              Hasil saat ini
            </p>
            <p className="font-display text-5xl font-black leading-tight">
              {isLoading && meta.total === 0 ? "–" : meta.total}
            </p>
            <p className="text-xs font-semibold leading-relaxed text-muted">
              transaksi {activeFilters ? "sesuai filter aktif" : "tercatat di akunmu"}.
            </p>
          </div>
        </div>
      </section>

      {banner ? <FeedbackBanner tone={banner.tone} message={banner.message} /> : null}

      {error && transactions.length > 0 ? (
        <FeedbackBanner tone="error" message={error} />
      ) : null}

      {categoriesError ? (
        <FeedbackBanner
          tone="error"
          message={`Daftar kategori gagal dimuat untuk filter dan formulir: ${categoriesError}`}
        />
      ) : null}

      <TransactionFiltersPanel
        key={searchKey}
        filters={filters}
        categories={categories}
        categoriesLoading={categoriesLoading}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />

      <TransactionList
        transactions={transactions}
        meta={meta}
        isLoading={isLoading}
        error={error}
        hasActiveFilters={activeFilters}
        sortBy={filters.sortBy}
        onEdit={openEdit}
        onDelete={(transaction) => {
          setDeleteTarget(transaction);
          setDeleteError(null);
        }}
        onRetry={reload}
        onPageChange={handlePageChange}
        onResetFilters={handleResetFilters}
        onAdd={openCreate}
      />

      {dialog ? (
        <TransactionFormDialog
          key={dialog.transaction?.id ?? "new"}
          transaction={dialog.transaction}
          categories={categories}
          onClose={() => setDialog(null)}
          onSaved={handleSaved}
        />
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Hapus transaksi?"
          message={`Transaksi "${deleteTarget.description ?? `#${deleteTarget.id}`}" pada ${deleteTarget.date} akan dihapus permanen.`}
          confirmLabel="Hapus transaksi"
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
