# Gambaran Database

## Pilihan Database

| Aspek | Keterangan |
|---|---|
| Database target | MySQL, nama `finance_db` (spesifikasi proyek; contoh Laragon di Windows) |
| Default template Laravel | SQLite (`DB_CONNECTION` default `sqlite` di `config/database.php`, dan `.env.example` memakai sqlite) |
| Cara berpindah ke MySQL | Isi `DB_CONNECTION=mysql` serta `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` di `.env`, buat database `finance_db`, lalu `php artisan migrate` |
| Charset | `utf8mb4` / collation `utf8mb4_unicode_ci` (dari `config/database.php`) |

> File `.env` lokal memang memuat kunci `DB_*` lengkap, tetapi nilai-nilainya adalah kredensial lokal dan tidak pernah didokumentasikan di sini.

## Sumber Kebenaran

Struktur data ditentukan **hanya** oleh berkas migration di `finance-backend/database/migrations/` (9 berkas → 14 tabel). Isi ringkasnya:

| Tabel | Fungsi | Berkas migration |
|---|---|---|
| `users` | Pengguna aplikasi | `0001_01_01_000000_create_users_table` |
| `password_reset_tokens` | Token reset kata sandi | sama |
| `sessions` | Sesi (driver database) | sama |
| `cache`, `cache_locks` | Cache aplikasi | `0001_01_01_000001_create_cache_table` |
| `jobs`, `job_batches`, `failed_jobs` | Antrean pekerjaan | `0001_01_01_000002_create_jobs_table` |
| `personal_access_tokens` | Token Sanctum | `2026_12_18_055314_create_personal_access_tokens_table` |
| `categories` | Kategori pemasukan/pengeluaran per pengguna | `2026_12_19_000001_create_categories_table` |
| `transactions` | Transaksi keuangan per pengguna | `2026_12_19_000002_create_transactions_table` |
| `budget_periods` | Periode anggaran fleksibel per pengguna (`draft`/`active`/`completed`) | `2026_12_19_000003_create_budget_periods_table` |
| `budgets` | Alokasi dana per kategori pengeluaran dalam periode | `2026_12_19_000004_create_budgets_table` |
| `budget_revisions` | Jejak revisi alokasi pada periode aktif | `2026_12_19_000005_create_budget_revisions_table` |

Kolom per tabel: [data-dictionary.md](./data-dictionary.md). Hubungan antar-tabel: [relationships.md](./relationships.md).

## Perilaku Hapus

- `categories.user_id`, `transactions.user_id`, `budget_periods.user_id`, `budget_revisions.user_id`: `ON DELETE CASCADE` — data ikut terhapus bila pengguna dihapus.
- `transactions.category_id`: `ON DELETE RESTRICT` — kategori tidak dapat dihapus selama masih memiliki transaksi (ditambahkan cek aplikasi `CATEGORY_IN_USE` di controller).
- `budgets.category_id`: `ON DELETE RESTRICT` — kategori tidak dapat dihapus selama masih dirujuk alokasi anggaran (dicek aplikasi `CATEGORY_IN_USE`).
- `budgets.budget_period_id` dan `budget_revisions.budget_period_id`: `ON DELETE CASCADE` — mengikuti periode induknya.
- `budget_revisions.budget_id` dan `budget_revisions.category_id`: `ON DELETE SET NULL` (nullable) — riwayat tetap tersimpan dengan snapshot `category_name`.

Semua tabel di atas sudah dimigrasikan; tidak ada tabel rencana terpisah yang belum ada migration.
