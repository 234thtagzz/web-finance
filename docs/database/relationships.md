# Relasi & Perilaku Hapus

## Relasi Aktual (Dari Migration & Model)

| Relasi | Jenis | Bukti | Perilaku Hapus |
|---|---|---|---|
| `users` → `personal_access_tokens` | 1:N polimorfik (`tokenable`) | Migration `personal_access_tokens`, trait Sanctum pada model auth bawaan | Migration tidak mendefinisikan `onDelete`; pembersihan token adalah tanggung jawab aplikasi |
| `users` → `sessions` | 1:N via `sessions.user_id` (nullable, terindeks) | Migration `...create_users_table` | Tidak ada cascade terdefinisi; baris sesi dibersihkan oleh mekanisme sesi Laravel |
| `users` → `password_reset_tokens` | Implisit via `email` (PK tabel token) | Migration yang sama | Token kedaluwarsa menurut broker (`expire` 60 menit di `config/auth.php`) |
| `users` → `categories` | 1:N via `categories.user_id` FK | Migration `2026_12_19_000001_create_categories_table` | `ON DELETE CASCADE` |
| `users` → `transactions` | 1:N via `transactions.user_id` FK | Migration `2026_12_19_000002_create_transactions_table` | `ON DELETE CASCADE` |
| `categories` → `transactions` | 1:N via `transactions.category_id` FK | Migration `2026_12_19_000002_create_transactions_table` | `ON DELETE RESTRICT` — kategori tidak dapat dihapus selama masih memiliki transaksi |
| `users` → `budget_periods` | 1:N via `budget_periods.user_id` FK | Migration `2026_12_19_000003_create_budget_periods_table` | `ON DELETE CASCADE` |
| `budget_periods` → `budgets` | 1:N via `budgets.budget_period_id` FK | Migration `2026_12_19_000004_create_budgets_table` | `ON DELETE CASCADE` |
| `categories` → `budgets` | 1:N via `budgets.category_id` FK | Migration `2026_12_19_000004_create_budgets_table` | `ON DELETE RESTRICT` — kategori tidak dapat dihapus selama masih dirujuk alokasi anggaran |
| `users` → `budget_revisions` | 1:N via `budget_revisions.user_id` FK | Migration `2026_12_19_000005_create_budget_revisions_table` | `ON DELETE CASCADE` |
| `budget_periods` → `budget_revisions` | 1:N via `budget_revisions.budget_period_id` FK | Migration yang sama | `ON DELETE CASCADE` |
| `budgets` → `budget_revisions` | 1:N via `budget_revisions.budget_id` FK (nullable) | Migration yang sama | `ON DELETE SET NULL` — riwayat mempertahankan snapshot |
| `categories` → `budget_revisions` | 1:N via `budget_revisions.category_id` FK (nullable) | Migration yang sama | `ON DELETE SET NULL` |

Model `User` mendefinisikan relasi `categories()`, `transactions()`, dan `budgetPeriods()` (`HasMany`); model `Category` memiliki `user()`, `transactions()`, dan `budgets()`; model `Transaction` memiliki `user()` dan `category()`; `BudgetPeriod` memiliki `user()`, `budgets()`, dan `revisions()`; `Budget` memiliki `period()`, `category()`, dan `revisions()`; `BudgetRevision` memiliki `period()`, `budget()`, `category()`, dan `user()`.

## Isolasi Kepemilikan

Seluruh query kategori, transaksi, periode anggaran, alokasi, rekomendasi, ringkasan, dan revisi di controller dibatasi relasi `$request->user()->categories()` / `$request->user()->transactions()` / `$request->user()->budgetPeriods()`. Foreign key `user_id` pada tabel hanya menjaga integritas referensial; isolasi antar-pengguna ditegakkan di lapisan aplikasi (lihat [../security/data-protection.md](../security/data-protection.md)).

## Perilaku Hapus Kategori (Aplikasi)

- `DELETE /api/categories/{id}`: controller memeriksa `$category->transactions()->exists()` lalu `$category->budgets()->exists()`; bila masih dipakai → `422 CATEGORY_IN_USE` (transaksi atau alokasi), tidak menghapus. Bila tidak ada → `204`.
- `PUT /api/categories/{id}` yang mengubah `type` pada kategori yang masih memiliki transaksi ditolak `422` pada `errors.type`.
- `DELETE /api/transactions/{id}`: menghapus baris transaksi (`204`).
- `DELETE /api/budget-periods/{id}`: hanya draf; ditolak `PERIOD_HAS_TRANSACTIONS` bila ada transaksi dalam rentang tanggal; menghapus periode ikut menghapus alokasi dan revisinya via cascade.
- `DELETE /api/budget-periods/{id}/budgets/{budgetId}`: menghapus alokasi; pada periode aktif terlebih dahulu dicatat revisi `deleted`.

## Catatan Integritas Anggaran

- `budgets` memiliki unique `(budget_period_id, category_id)` dan foreign key `category_id` restrict; service tetap memvalidasi kategori pengeluaran milik pengguna dan batas total alokasi ≤ dana awal.
- `budget_revisions` menyimpan snapshot `category_name` sehingga riwayat tetap dapat dibaca setelah alokasi/kategori dihapus (FK menjadi `null`).
- Transaksi tidak memiliki kolom `budget_period_id`; keanggotaan periode dihitung dari `transactions.date` inklusif terhadap `budget_periods.start_date..end_date` oleh `BudgetMonitoringService` dan pengecekan hapus draf.
