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

Struktur data saat ini ditentukan **hanya** oleh berkas migration di `finance-backend/database/migrations/` (4 berkas → 9 tabel bawaan Laravel). Tabel untuk fitur mahasiswa (`periods`, `categories`, `transactions`, `budgets`) adalah **rencana**, belum ada migration.

| Tabel | Fungsi | Status | Berkas migration |
|---|---|---|---|
| `users` | Pengguna aplikasi | Aktual | `0001_01_01_000000_create_users_table` |
| `password_reset_tokens` | Token reset kata sandi | Aktual | `0001_01_01_000000_create_users_table` |
| `sessions` | Sesi (driver database) | Aktual | `0001_01_01_000000_create_users_table` |
| `cache`, `cache_locks` | Cache aplikasi | Aktual | `0001_01_01_000001_create_cache_table` |
| `jobs`, `job_batches`, `failed_jobs` | Antrean pekerjaan | Aktual | `0001_01_01_000002_create_jobs_table` |
| `personal_access_tokens` | Token Sanctum | Aktual | `2026_12_18_055314_create_personal_access_tokens_table` |
| `periods` | Periode uang saku (mulai, akhir, total dana) | **Rencana** | Belum ada |
| `categories` | Kategori transaksi per pengguna | **Rencana** | Belum ada |
| `transactions` | Transaksi pemasukan/pengeluaran | **Rencana** | Belum ada |
| `budgets` | Alokasi dana per kategori per periode | **Rencana** | Belum ada |

Kolom per tabel aktual: [data-dictionary.md](./data-dictionary.md). Hubungan antar-tabel: [relationships.md](./relationships.md). Panduan membuat migration baru: [migrations.md](./migrations.md).
