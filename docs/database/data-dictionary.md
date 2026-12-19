# Kamus Data

Referensi kolom per tabel aktual. Sumber: berkas migration di `finance-backend/database/migrations/`. `NULL` pada kolom "Nullable" berarti kolom boleh kosong; "—" berarti tidak berlaku/tidak terdefinisi di migration.

## `users` — `0001_01_01_000000_create_users_table`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas pengguna |
| `name` | varchar | Tidak | — | Nama pengguna |
| `email` | varchar | Tidak | UNIQUE | Alamat email |
| `email_verified_at` | timestamp | Ya | — | Waktu verifikasi email |
| `password` | varchar | Tidak | cast `hashed` di model | Hash bcrypt |
| `remember_token` | varchar | Ya | — | Token remember-me (tersembunyi) |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |

## `password_reset_tokens`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `email` | varchar | Tidak | PK | Email pemilik token |
| `token` | varchar | Tidak | — | Token reset |
| `created_at` | timestamp | Ya | — | Waktu dibuat |

## `sessions`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | varchar | Tidak | PK | ID sesi |
| `user_id` | bigint unsigned | Ya | INDEX | Pemilik sesi (FK logis) |
| `ip_address` | varchar(45) | Ya | — | IP klien |
| `user_agent` | text | Ya | — | User-agent |
| `payload` | longtext | Tidak | — | Data sesi |
| `last_activity` | int | Tidak | INDEX | Aktivitas terakhir |

## `personal_access_tokens` — `2026_12_18_055314_create_personal_access_tokens_table`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | — |
| `tokenable_type` | varchar | Tidak | polimorfik | Tipe model pemilik |
| `tokenable_id` | bigint unsigned | Tidak | polimorfik | ID pemilik |
| `name` | text | Tidak | — | Nama token |
| `token` | varchar(64) | Tidak | UNIQUE | Hash token |
| `abilities` | text | Ya | — | Kemampuan token (JSON) |
| `last_used_at` | timestamp | Ya | — | Terakhir dipakai |
| `expires_at` | timestamp | Ya | INDEX | Kedaluwarsa |
| `created_at` / `updated_at` | timestamp | Ya | — | Jejak waktu |

## `categories` — `2026_12_19_000001_create_categories_table`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas kategori |
| `user_id` | bigint unsigned | Tidak | FK `users.id` ON DELETE CASCADE | Pemilik kategori; selalu diisi dari pengguna terautentikasi |
| `name` | varchar(50) | Tidak | UNIQUE `(user_id, type, name)` | Nama kategori; di-trim dan unik tanpa membedakan huruf besar/kecil per pengguna+tipe |
| `type` | enum(`income`,`expense`) | Tidak | — | Tipe kategori; menentukan tipe transaksi turunannya |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |

## `transactions` — `2026_12_19_000002_create_transactions_table`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas transaksi |
| `user_id` | bigint unsigned | Tidak | FK `users.id` ON DELETE CASCADE | Pemilik transaksi; selalu diisi dari pengguna terautentikasi |
| `category_id` | bigint unsigned | Tidak | FK `categories.id` ON DELETE RESTRICT | Kategori transaksi; harus milik pengguna yang sama |
| `amount` | decimal(15,2) | Tidak | — | Nominal positif; divalidasi sebagai string aman tanpa konversi floating point, dirender sebagai string di API |
| `description` | varchar(255) | Ya | — | Keterangan opsional; di-trim, string kosong disimpan `null` |
| `date` | date | Tidak | INDEX `(user_id, date)`, `(user_id, category_id, date)`, `(category_id, date)` | Tanggal transaksi (`YYYY-MM-DD`); tidak ada kolom `type` (diturunkan dari `categories.type`) |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |

## `budget_periods` — `2026_12_19_000003_create_budget_periods_table`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas periode anggaran |
| `user_id` | bigint unsigned | Tidak | FK `users.id` ON DELETE CASCADE | Pemilik periode; diisi dari pengguna terautentikasi |
| `name` | varchar(100) | Tidak | — | Nama periode; di-trim, 2–100 karakter |
| `start_date` | date | Tidak | INDEX `(user_id, start_date, end_date)` | Tanggal mulai inklusif |
| `end_date` | date | Tidak | INDEX yang sama | Tanggal selesai inklusif; `>= start_date`; rentang tidak boleh tumpang tindih per pengguna |
| `initial_amount` | decimal(15,2) | Tidak | — | Dana awal periode; non-negatif; dihitung sebagai integer sen |
| `status` | enum(`draft`,`active`,`completed`) | Tidak | default `draft`, INDEX `(user_id, status)` | Status siklus hidup; hanya satu `active` per pengguna |
| `approved_at` | timestamp | Ya | — | Waktu persetujuan rencana draf (dibatalkan bila alokasi draf diubah) |
| `activated_at` | timestamp | Ya | — | Waktu periode diaktifkan |
| `completed_at` | timestamp | Ya | — | Waktu periode diselesaikan |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |

## `budgets` — `2026_12_19_000004_create_budgets_table`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas alokasi |
| `budget_period_id` | bigint unsigned | Tidak | FK `budget_periods.id` ON DELETE CASCADE | Periode pemilik alokasi |
| `category_id` | bigint unsigned | Tidak | FK `categories.id` ON DELETE RESTRICT, INDEX | Kategori pengeluaran pengguna; unik per `(budget_period_id, category_id)` |
| `planned_amount` | decimal(15,2) | Tidak | — | Jumlah rencana alokasi; total per periode ≤ dana awal |
| `alert_threshold` | decimal(5,2) | Tidak | default `80` | Persentase ambang peringatan 1–100 |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |

## `budget_revisions` — `2026_12_19_000005_create_budget_revisions_table`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas revisi |
| `budget_period_id` | bigint unsigned | Tidak | FK `budget_periods.id` ON DELETE CASCADE, INDEX `(budget_period_id, created_at)` | Periode terkait |
| `budget_id` | bigint unsigned | Ya | FK `budgets.id` ON DELETE SET NULL | Alokasi terkait (menjadi null bila alokasi dihapus) |
| `user_id` | bigint unsigned | Tidak | FK `users.id` ON DELETE CASCADE | Aktor pemilik periode |
| `category_id` | bigint unsigned | Ya | FK `categories.id` ON DELETE SET NULL | Kategori terkait (nullable bila kategori dihapus) |
| `category_name` | varchar(50) | Tidak | — | Snapshot nama kategori saat revisi dibuat |
| `action` | varchar(20) | Tidak | — | `created`, `updated`, atau `deleted` |
| `planned_amount_before` / `planned_amount_after` | decimal(15,2) | Ya | — | Nominal sebelum/sesudah (null untuk sisi yang tidak ada) |
| `alert_threshold_before` / `alert_threshold_after` | decimal(5,2) | Ya | — | Ambang sebelum/sesudah |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |

## `cache` & `cache_locks` — `0001_01_01_000001_create_cache_table`

| Tabel | Kolom | Tipe | Nullable | Kunci | Keterangan |
|---|---|---|---|---|---|
| `cache` | `key` | varchar | Tidak | PK | Kunci cache |
| `cache` | `value` | mediumtext | Tidak | — | Nilai cache |
| `cache` | `expiration` | bigint | Tidak | INDEX | Kedaluwarsa |
| `cache_locks` | `key` | varchar | Tidak | PK | Kunci lock |
| `cache_locks` | `owner` | varchar | Tidak | — | Pemilik lock |
| `cache_locks` | `expiration` | bigint | Tidak | INDEX | Kedaluwarsa |

## `jobs`, `job_batches`, `failed_jobs` — `0001_01_01_000002_create_jobs_table`

| Tabel | Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|---|
| `jobs` | `id` | bigint | Tidak | PK | — |
| `jobs` | `queue` | varchar | Tidak | INDEX | Nama antrean |
| `jobs` | `payload` | longtext | Tidak | — | Payload pekerjaan |
| `jobs` | `attempts` | unsigned smallint | Tidak | — | Upaya proses |
| `jobs` | `reserved_at` | unsigned int | Ya | — | Waktu reservasi |
| `jobs` | `available_at` | unsigned int | Tidak | — | Waktu tersedia |
| `jobs` | `created_at` | unsigned int | Tidak | — | Waktu dibuat |
| `job_batches` | `id` | varchar | Tidak | PK | ID batch |
| `job_batches` | `name`, `total_jobs`, `pending_jobs`, `failed_jobs`, `failed_job_ids` | varchar/int/longtext | Tidak | — | Statistik batch |
| `job_batches` | `options`, `cancelled_at`, `finished_at` | mediumtext/int | Ya | — | Opsi & waktu |
| `job_batches` | `created_at` | int | Tidak | — | Waktu dibuat |
| `failed_jobs` | `id` | bigint | Tidak | PK | — |
| `failed_jobs` | `uuid` | varchar | Tidak | UNIQUE | Identitas kegagalan |
| `failed_jobs` | `connection`, `queue` | varchar | Tidak | INDEX komposit | Sumber pekerjaan |
| `failed_jobs` | `payload`, `exception` | longtext | Tidak | — | Data & jejak error |
| `failed_jobs` | `failed_at` | timestamp | Tidak | `useCurrent()` | Waktu gagal; index komposit `(connection, queue, failed_at)` |

Semua tabel aktual telah tercantum di atas (14 tabel dari 9 migration). Tidak ada tabel rencana terpisah yang belum dimigrasikan.
