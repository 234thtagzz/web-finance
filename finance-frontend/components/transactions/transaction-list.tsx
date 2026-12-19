"use client";

import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Inbox,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  formatSignedAmount,
  formatTransactionDate,
} from "@/lib/finance/format";
import type {
  PaginationMeta,
  Transaction,
  TransactionSortBy,
} from "@/types/finance";

interface TransactionListProps {
  transactions: Transaction[];
  meta: PaginationMeta;
  isLoading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  sortBy: TransactionSortBy;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
  onAdd: () => void;
}

function TypeChip({ type }: { type: "income" | "expense" }) {
  const isIncome = type === "income";
  const Icon = isIncome ? TrendingUp : TrendingDown;

  return (
    <span
      className={`neo-chip w-fit whitespace-nowrap ${
        isIncome ? "bg-accent-green" : "bg-accent-pink"
      }`}
    >
      <Icon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
      {isIncome ? "Pemasukan" : "Pengeluaran"}
    </span>
  );
}

function DescriptionText({ description }: { description: string | null }) {
  if (!description) {
    return <span className="italic text-muted">Tanpa deskripsi</span>;
  }

  return (
    <span className="line-clamp-2" title={description}>
      {description}
    </span>
  );
}

export function TransactionList({
  transactions,
  meta,
  isLoading,
  error,
  hasActiveFilters,
  sortBy,
  onEdit,
  onDelete,
  onRetry,
  onPageChange,
  onResetFilters,
  onAdd,
}: TransactionListProps) {
  const isInitialLoading = isLoading && transactions.length === 0;
  const hasRows = transactions.length > 0;

  return (
    <section
      aria-labelledby="transaction-list-heading"
      className="neo-card overflow-hidden shadow-[6px_6px_0_0_#171717]"
    >
      <div className="flex flex-col gap-3 border-b-[3px] border-ink bg-background px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="neo-border-2 flex size-10 items-center justify-center rounded-[6px] bg-accent-blue">
            <Inbox aria-hidden="true" className="size-5" strokeWidth={2.5} />
          </span>
          <div>
            <h2
              id="transaction-list-heading"
              className="font-display text-xl font-bold leading-tight tracking-tight"
            >
              Daftar transaksi
            </h2>
            <p className="text-xs font-semibold text-muted">
              Urut berdasarkan{" "}
              {sortBy === "date"
                ? "tanggal"
                : sortBy === "amount"
                  ? "jumlah"
                  : "waktu dibuat"}
              .
            </p>
          </div>
        </div>
        <span className="neo-chip w-fit bg-surface">{meta.total} transaksi</span>
      </div>

      {isInitialLoading ? (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="flex flex-col gap-0 divide-y-[2px] divide-ink"
        >
          <span className="sr-only">Memuat transaksi...</span>
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="flex animate-pulse items-center justify-between gap-4 px-5 py-4"
            >
              <div className="flex flex-col gap-2">
                <div className="h-4 w-28 rounded-[3px] bg-background" />
                <div className="h-4 w-48 rounded-[3px] bg-background" />
              </div>
              <div className="h-6 w-32 rounded-[3px] bg-background" />
            </div>
          ))}
        </div>
      ) : error && !hasRows ? (
        <div className="flex flex-col items-start gap-4 p-6 sm:p-8">
          <span className="neo-border-2 neo-shadow-sm flex size-12 items-center justify-center rounded-[6px] bg-danger-soft text-danger">
            <CircleAlert aria-hidden="true" className="size-6" strokeWidth={2.5} />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-xl font-bold">Transaksi gagal dimuat</h3>
            <p className="text-sm leading-relaxed text-muted">{error}</p>
          </div>
          <button type="button" onClick={onRetry} className="neo-btn neo-btn-primary">
            <RefreshCw aria-hidden="true" className="size-5" strokeWidth={2.5} />
            <span>Coba lagi</span>
          </button>
        </div>
      ) : !hasRows ? (
        <div className="flex flex-col items-center gap-4 px-5 py-10 text-center sm:py-14">
          <span className="neo-border-2 neo-shadow-sm flex size-14 items-center justify-center rounded-[6px] bg-primary">
            <Inbox aria-hidden="true" className="size-7" strokeWidth={2.5} />
          </span>
          <div className="flex max-w-md flex-col gap-1.5">
            <h3 className="font-display text-xl font-bold tracking-tight">
              {hasActiveFilters
                ? "Tidak ada transaksi yang cocok"
                : "Belum ada transaksi tercatat"}
            </h3>
            <p className="text-sm leading-relaxed text-muted">
              {hasActiveFilters
                ? "Coba longgarkan filter atau reset untuk melihat semua transaksi milikmu."
                : "Mulai catat pemasukan dan pengeluaran pertama agar arus keuanganmu terdokumentasi."}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="neo-btn neo-btn-surface"
              >
                <RefreshCw aria-hidden="true" className="size-5" strokeWidth={2.5} />
                <span>Reset filter</span>
              </button>
            ) : null}
            <button type="button" onClick={onAdd} className="neo-btn neo-btn-primary">
              <Plus aria-hidden="true" className="size-5" strokeWidth={3} />
              <span>Catat transaksi</span>
            </button>
          </div>
          {meta.current_page > 1 ? (
            <button
              type="button"
              onClick={() => onPageChange(1)}
              className="neo-link text-sm"
            >
              Kembali ke halaman pertama
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div
            aria-busy={isLoading}
            className={`transition-opacity ${isLoading ? "opacity-60" : ""}`}
          >
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Daftar transaksi keuangan milik akun ini
                </caption>
                <thead className="border-b-[3px] border-ink bg-primary">
                  <tr className="font-display text-xs font-bold uppercase tracking-[0.1em]">
                    <th scope="col" className="px-4 py-3">
                      Tanggal
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Deskripsi
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Kategori
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Tipe
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Jumlah
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y-[2px] divide-ink">
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="align-middle transition-colors hover:bg-background"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold">
                        <span className="block">
                          {formatTransactionDate(transaction.date)}
                        </span>
                        <span className="text-xs font-medium text-muted">
                          #{transaction.id}
                        </span>
                      </td>
                      <td className="max-w-[260px] px-4 py-3.5 font-medium">
                        <DescriptionText description={transaction.description} />
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className="neo-chip max-w-[160px] bg-surface"
                          title={transaction.category.name}
                        >
                          <span className="truncate">{transaction.category.name}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <TypeChip type={transaction.category.type} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-display text-base font-black">
                        {formatSignedAmount(
                          transaction.amount,
                          transaction.category.type,
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onEdit(transaction)}
                            aria-label={`Ubah transaksi ${transaction.description ?? `#${transaction.id}`}`}
                            title="Ubah transaksi"
                            className="neo-border-2 flex size-9 items-center justify-center rounded-[6px] bg-surface transition-colors hover:bg-primary"
                          >
                            <Pencil aria-hidden="true" className="size-4" strokeWidth={2.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(transaction)}
                            aria-label={`Hapus transaksi ${transaction.description ?? `#${transaction.id}`}`}
                            title="Hapus transaksi"
                            className="neo-border-2 flex size-9 items-center justify-center rounded-[6px] bg-surface text-danger transition-colors hover:bg-danger-soft"
                          >
                            <Trash2 aria-hidden="true" className="size-4" strokeWidth={2.5} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="flex flex-col divide-y-[3px] divide-ink md:hidden">
              {transactions.map((transaction) => (
                <li
                  key={transaction.id}
                  className="flex flex-col gap-3 bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-1">
                      <p className="font-display text-sm font-bold">
                        {formatTransactionDate(transaction.date)}
                        <span className="ml-2 font-sans text-xs font-medium text-muted">
                          #{transaction.id}
                        </span>
                      </p>
                      <p className="text-sm font-medium leading-snug">
                        <DescriptionText description={transaction.description} />
                      </p>
                    </div>
                    <TypeChip type={transaction.category.type} />
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <span className="neo-chip max-w-[55%] bg-background">
                      <span className="truncate">{transaction.category.name}</span>
                    </span>
                    <p className="whitespace-nowrap text-right font-display text-lg font-black">
                      {formatSignedAmount(
                        transaction.amount,
                        transaction.category.type,
                      )}
                    </p>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(transaction)}
                      aria-label={`Ubah transaksi ${transaction.description ?? `#${transaction.id}`}`}
                      className="neo-border-2 inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-background px-3 py-2 font-display text-sm font-bold transition-colors hover:bg-primary"
                    >
                      <Pencil aria-hidden="true" className="size-4" strokeWidth={2.5} />
                      <span>Ubah</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(transaction)}
                      aria-label={`Hapus transaksi ${transaction.description ?? `#${transaction.id}`}`}
                      className="neo-border-2 inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-background px-3 py-2 font-display text-sm font-bold text-danger transition-colors hover:bg-danger-soft"
                    >
                      <Trash2 aria-hidden="true" className="size-4" strokeWidth={2.5} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 border-t-[3px] border-ink bg-background px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-semibold text-muted">
              Menampilkan {meta.from ?? 0}–{meta.to ?? 0} dari {meta.total} transaksi
            </p>
            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => onPageChange(meta.current_page - 1)}
                disabled={isLoading || meta.current_page <= 1}
                aria-label="Halaman sebelumnya"
                className="neo-border-2 inline-flex min-h-[42px] items-center gap-1.5 rounded-[6px] bg-surface px-3 py-2 font-display text-sm font-bold transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={3} />
                <span>Sebelumnya</span>
              </button>
              <span className="neo-chip bg-surface">
                Hal {meta.current_page} / {Math.max(meta.last_page, 1)}
              </span>
              <button
                type="button"
                onClick={() => onPageChange(meta.current_page + 1)}
                disabled={isLoading || meta.current_page >= meta.last_page}
                aria-label="Halaman berikutnya"
                className="neo-border-2 inline-flex min-h-[42px] items-center gap-1.5 rounded-[6px] bg-surface px-3 py-2 font-display text-sm font-bold transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>Berikutnya</span>
                <ChevronRight aria-hidden="true" className="size-4" strokeWidth={3} />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
