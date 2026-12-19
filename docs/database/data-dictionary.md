# Kamus Data

Referensi kolom per tabel. Tabel ditandai **[Aktual]** (ada di migration) atau **[Rencana]** (belum ada migration). Sumber aktual: berkas migration di `finance-backend/database/migrations/`.

## Tabel Aktual

### `users` — `[Aktual]` — `0001_01_01_000000_create_users_table`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas pengguna |
| `name` | varchar | Tidak | — | Nama pengguna |
| `email` | varchar | Tidak | UNIQUE | Alamat email |
| `email_verified_at` | timestamp | Ya | — | Waktu verifikasi email |
| `password` | varchar | Tidak | cast `hashed` di model | Hash bcrypt |
| `remember_token` | varchar | Ya | — | Token remember-me (tersembunyi) |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |

### `password_reset_tokens`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `email` | varchar | Tidak | PK | Email pemilik token |
| `token` | varchar | Tidak | — | Token reset |
| `created_at` | timestamp | Ya | — | Waktu dibuat |

### `sessions`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | varchar | Tidak | PK | ID sesi |
| `user_id` | bigint unsigned | Ya | INDEX | Pemilik sesi (FK logis) |
| `ip_address` | varchar(45) | Ya | — | IP klien |
| `user_agent` | text | Ya | — | User-agent |
| `payload` | longtext | Tidak | — | Data sesi |
| `last_activity` | int | Tidak | INDEX | Aktivitas terakhir |

### `personal_access_tokens` — `[Aktual]` — `2026_12_18_055314_create_personal_access_tokens_table`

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

### `cache` & `cache_locks` — `[Aktual]` — `0001_01_01_000001_create_cache_table`

| Tabel | Kolom | Tipe | Nullable | Kunci | Keterangan |
|---|---|---|---|---|---|
| `cache` | `key` | varchar | Tidak | PK | Kunci cache |
| `cache` | `value` | mediumtext | Tidak | — | Nilai cache |
| `cache` | `expiration` | bigint | Tidak | INDEX | Kedaluwarsa |
| `cache_locks` | `key` | varchar | Tidak | PK | Kunci lock |
| `cache_locks` | `owner` | varchar | Tidak | — | Pemilik lock |
| `cache_locks` | `expiration` | bigint | Tidak | INDEX | Kedaluwarsa |

### `jobs`, `job_batches`, `failed_jobs` — `[Aktual]` — `0001_01_01_000002_create_jobs_table`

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

---

## Tabel Rencana (BELUM ADA Migration)

### `periods` — `[Rencana]`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas periode |
| `user_id` | bigint unsigned | Tidak | FK → `users.id` | Pemilik periode |
| `name` | varchar | Tidak | — | Nama periode (contoh: "Uang Saku Desember 2026") |
| `total_amount` | decimal(15,2) | Tidak | — | Total dana jatah uang saku |
| `start_date` | date | Tidak | — | Tanggal mulai periode |
| `end_date` | date | Tidak | — | Tanggal akhir periode |
| `status` | enum (`active`, `closed`, `archived`) | Tidak | `active` | Status periode |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |

### `categories` — `[Rencana]`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas kategori |
| `user_id` | bigint unsigned | Tidak | FK → `users.id` | Pemilik kategori |
| `name` | varchar | Tidak | — | Nama kategori (makanan, transportasi, kos, dll.) |
| `type` | enum (`income`, `expense`) | Tidak | — | Tipe kategori |
| `color` | varchar | Ya | — | Warna kategori untuk UI |
| `is_default` | boolean | Tidak | `false` | Apakah kategori bawaan sistem |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |

### `budgets` — `[Rencana]`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas budget |
| `period_id` | bigint unsigned | Tidak | FK → `periods.id` | Periode terkait |
| `category_id` | bigint unsigned | Tidak | FK → `categories.id` | Kategori terkait |
| `allocated_amount` | decimal(15,2) | Tidak | — | Dana yang dialokasikan |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |

### `transactions` — `[Rencana]`

| Kolom | Tipe | Nullable | Kunci/Default | Keterangan |
|---|---|---|---|---|
| `id` | bigint unsigned | Tidak | PK, auto-increment | Identitas transaksi |
| `period_id` | bigint unsigned | Tidak | FK → `periods.id` | Periode terkait |
| `category_id` | bigint unsigned | Tidak | FK → `categories.id` | Kategori terkait |
| `amount` | decimal(15,2) | Tidak | — | Nominal transaksi |
| `type` | enum (`income`, `expense`) | Tidak | — | Tipe transaksi |
| `transaction_date` | date | Tidak | — | Tanggal transaksi |
| `description` | text | Ya | — | Keterangan opsional |
| `created_at` / `updated_at` | timestamp | Ya | `timestamps()` | Jejak waktu |
