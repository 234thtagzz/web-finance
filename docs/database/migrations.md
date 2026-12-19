# Panduan Migration

Seluruh perintah dijalankan dari direktori `finance-backend/`.

## Perintah Dasar

```bash
php artisan migrate            # jalankan migration yang belum jalan
php artisan migrate:status     # lihat status tiap migration
php artisan migrate:rollback   # batalkan batch terakhir
php artisan migrate:fresh      # hapus semua tabel lalu migrate ulang (DATA HILANG)
```

Di development dengan SQLite, berkas database berada di `database/database.sqlite`. Dengan MySQL, pastikan database `finance_db` sudah dibuat dan `DB_*` di `.env` benar sebelum migration pertama.

## Membuat Migration Baru

```bash
php artisan make:migration create_transactions_table
```

1. Edit berkas di `database/migrations/` (method `up()` membuat/mengubah, `down()` membatalkan).
2. Untuk relasi baru, gunakan `foreignId(...)->constrained()` secara eksplisit, dan tetapkan perilaku hapus (`onDelete`) secara sadar — migration `categories`/`transactions` memakai `cascadeOnDelete()` untuk `user_id` dan `restrictOnDelete()` untuk `category_id`; migration anggaran memakai `cascadeOnDelete()` untuk `user_id`/`budget_period_id`, `restrictOnDelete()` untuk `budgets.category_id`, dan `nullOnDelete()` untuk referensi riwayat `budget_id`/`category_id`.
3. Jalankan `php artisan migrate`.
4. Perbarui [schema.md](./schema.md), [data-dictionary.md](./data-dictionary.md), dan [relationships.md](./relationships.md) pada commit yang sama ([../../CONTRIBUTING.md](../../CONTRIBUTING.md)).

## Migration yang Ada

| Migration | Tabel |
|---|---|
| `0001_01_01_000000_create_users_table` | `users`, `password_reset_tokens`, `sessions` |
| `0001_01_01_000001_create_cache_table` | `cache`, `cache_locks` |
| `0001_01_01_000002_create_jobs_table` | `jobs`, `job_batches`, `failed_jobs` |
| `2026_12_18_055314_create_personal_access_tokens_table` | `personal_access_tokens` |
| `2026_12_19_000001_create_categories_table` | `categories` |
| `2026_12_19_000002_create_transactions_table` | `transactions` |
| `2026_12_19_000003_create_budget_periods_table` | `budget_periods` |
| `2026_12_19_000004_create_budgets_table` | `budgets` |
| `2026_12_19_000005_create_budget_revisions_table` | `budget_revisions` |

Total 9 migration membuat 14 tabel.

## Seeder yang Ada

`database/seeders/DatabaseSeeder.php` hanya membuat satu pengguna contoh (`Test User`/`test@example.com`) bila dijalankan. Factory ada di `database/factories/{UserFactory,CategoryFactory,TransactionFactory,BudgetPeriodFactory,BudgetFactory}.php`. Jalankan dengan `php artisan db:seed` bila dibutuhkan untuk pengujian lokal — bukan data produksi.

## Larangan

- Jangan mengedit migration yang sudah dijalankan di environment lain; buat migration baru.
- Jangan menjalankan `migrate:fresh` pada database yang berisi data penting.
