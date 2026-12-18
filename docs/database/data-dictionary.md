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

## `cache` &amp; `cache_locks` — `0001_01_01_000001_create_cache_table`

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
| `job_batches` | `options`, `cancelled_at`, `finished_at` | mediumtext/int | Ya | — | Opsi &amp; waktu |
| `job_batches` | `created_at` | int | Tidak | — | Waktu dibuat |
| `failed_jobs` | `id` | bigint | Tidak | PK | — |
| `failed_jobs` | `uuid` | varchar | Tidak | UNIQUE | Identitas kegagalan |
| `failed_jobs` | `connection`, `queue` | varchar | Tidak | INDEX komposit | Sumber pekerjaan |
| `failed_jobs` | `payload`, `exception` | longtext | Tidak | — | Data &amp; jejak error |
| `failed_jobs` | `failed_at` | timestamp | Tidak | `useCurrent()` | Waktu gagal; index komposit `(connection, queue, failed_at)` |
