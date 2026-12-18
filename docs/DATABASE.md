# Database — Personal Finance Management

## Gambaran Umum

Database yang digunakan adalah **MySQL** dengan nama database target `finance_db`. Namun, konfigurasi default Laravel menggunakan **SQLite** untuk development (`database/database.sqlite`). Untuk menggunakan MySQL, ubah environment variable di file `.env` backend.

Konfigurasi database ada di `finance-backend/config/database.php`:

```php
'mysql' => [
    'driver' => 'mysql',
    'host' => env('DB_HOST', '127.0.0.1'),
    'port' => env('DB_PORT', '3306'),
    'database' => env('DB_DATABASE', 'laravel'),
    'username' => env('DB_USERNAME', 'root'),
    'password' => env('DB_PASSWORD', ''),
    'charset' => 'utf8mb4',
    'collation' => 'utf8mb4_unicode_ci',
],
```

Default connection: `sqlite` (dari `env('DB_CONNECTION', 'sqlite')`).

## Tabel Database yang Tersedia

Berikut adalah semua tabel yang tersedia berdasarkan file migration di `finance-backend/database/migrations/`:

### 1. users

**File migration:** `0001_01_01_000000_create_users_table.php`

**Fungsi:** Menyimpan data pengguna aplikasi.

| Kolom | Tipe Data | Nullable | Primary Key | Default | Keterangan |
|-------|-----------|----------|-------------|---------|------------|
| `id` | bigInteger (unsigned) | ❌ | ✅ | Auto-increment | Primary key |
| `name` | string | ❌ | ❌ | — | Nama lengkap pengguna |
| `email` | string | ❌ | ❌ | Unique | Alamat email (unik) |
| `email_verified_at` | timestamp | ✅ | ❌ | null | Waktu verifikasi email |
| `password` | string | ❌ | ❌ | — | Password yang di-hash |
| `remember_token` | string | ✅ | ❌ | null | Token "remember me" |
| `created_at` | timestamp | ✅ | ❌ | null | Waktu pembuatan record |
| `updated_at` | timestamp | ✅ | ❌ | null | Waktu pembaruan terakhir |

**Cast model (`User.php`):**
- `email_verified_at` → `datetime`
- `password` → `hashed`

**Fillable:** `name`, `email`, `password`

**Hidden:** `password`, `remember_token`

---

### 2. password_reset_tokens

**File migration:** `0001_01_01_000000_create_users_table.php`

**Fungsi:** Menyimpan token untuk reset password.

| Kolom | Tipe Data | Nullable | Primary Key | Default | Keterangan |
|-------|-----------|----------|-------------|---------|------------|
| `email` | string | ❌ | ✅ | — | Primary key (email pengguna) |
| `token` | string | ❌ | ❌ | — | Token reset password |
| `created_at` | timestamp | ✅ | ❌ | null | Waktu pembuatan token |

---

### 3. sessions

**File migration:** `0001_01_01_000000_create_users_table.php`

**Fungsi:** Menyimpan data sesi pengguna (session driver database).

| Kolom | Tipe Data | Nullable | Primary Key | Default | Keterangan |
|-------|-----------|----------|-------------|---------|------------|
| `id` | string | ❌ | ✅ | — | ID sesi (primary key) |
| `user_id` | bigInteger (unsigned) | ✅ | ❌ | Index | FK ke tabel users (nullable) |
| `ip_address` | string(45) | ✅ | ❌ | — | Alamat IP pengguna |
| `user_agent` | text | ✅ | ❌ | — | User agent browser |
| `payload` | longText | ❌ | ❌ | — | Data sesi (terenkripsi/serialized) |
| `last_activity` | integer | ❌ | ❌ | Index | Aktivitas terakhir (timestamp) |

**Foreign Key:** `user_id` → `users.id` (nullable, tidak ada cascade yang didefinisikan secara eksplisit dalam migration)

---

### 4. personal_access_tokens

**File migration:** `2026_12_18_055314_create_personal_access_tokens_table.php`

**Fungsi:** Menyimpan token akses personal untuk autentikasi Laravel Sanctum.

| Kolom | Tipe Data | Nullable | Primary Key | Default | Keterangan |
|-------|-----------|----------|-------------|---------|------------|
| `id` | bigInteger (unsigned) | ❌ | ✅ | Auto-increment | Primary key |
| `tokenable_type` | string | ❌ | ❌ | Polymorphic | Tipe model pemilik token |
| `tokenable_id` | bigInteger (unsigned) | ❌ | ❌ | Polymorphic | ID model pemilik token |
| `name` | text | ❌ | ❌ | — | Nama token |
| `token` | string(64) | ❌ | ❌ | Unique | Nilai token (hash) |
| `abilities` | text | ✅ | ❌ | null | Kemampuan token (JSON array) |
| `last_used_at` | timestamp | ✅ | ❌ | null | Waktu terakhir token digunakan |
| `expires_at` | timestamp | ✅ | ❌ | Index | Waktu kedaluwarsa token |
| `created_at` | timestamp | ✅ | ❌ | null | Waktu pembuatan token |
| `updated_at` | timestamp | ✅ | ❌ | null | Waktu pembaruan terakhir |

**Polymorphic Relation:** `tokenable_type` + `tokenable_id` merujuk ke model pemilik (biasanya `App\Models\User`)

**Index:** `expires_at` (terindex untuk query kedaluwarsa)

---

### 5. cache

**File migration:** `0001_01_01_000001_create_cache_table.php`

**Fungsi:** Menyimpan data cache aplikasi.

| Kolom | Tipe Data | Nullable | Primary Key | Default | Keterangan |
|-------|-----------|----------|-------------|---------|------------|
| `key` | string | ❌ | ✅ | — | Kunci cache (primary key) |
| `value` | mediumText | ❌ | ❌ | — | Nilai cache |
| `expiration` | bigInteger | ❌ | ❌ | Index | Waktu kedaluwarsa cache |

---

### 6. cache_locks

**File migration:** `0001_01_01_000001_create_cache_table.php`

**Fungsi:** Menyimpan lock untuk cache.

| Kolom | Tipe Data | Nullable | Primary Key | Default | Keterangan |
|-------|-----------|----------|-------------|---------|------------|
| `key` | string | ❌ | ✅ | — | Kunci lock (primary key) |
| `owner` | string | ❌ | ❌ | — | Pemilik lock |
| `expiration` | bigInteger | ❌ | ❌ | Index | Waktu kedaluwarsa lock |

---

### 7. jobs

**File migration:** `0001_01_01_000002_create_jobs_table.php`

**Fungsi:** Menyimpan pekerja antrean (queue jobs).

| Kolom | Tipe Data | Nullable | Primary Key | Default | Keterangan |
|-------|-----------|----------|-------------|---------|------------|
| `id` | bigInteger (unsigned) | ❌ | ✅ | Auto-increment | Primary key |
| `queue` | string | ❌ | ❌ | Index | Nama antrean |
| `payload` | longText | ❌ | ❌ | — | Data pekerja (serialized) |
| `attempts` | unsignedSmallInteger | ❌ | ❌ | — | Jumlah percobaan |
| `reserved_at` | unsignedInteger | ✅ | ❌ | null | Waktu reservasi pekerja |
| `available_at` | unsignedInteger | ❌ | ❌ | — | Waktu pekerja tersedia |
| `created_at` | unsignedInteger | ❌ | ❌ | — | Waktu pembuatan pekerja |

---

### 8. job_batches

**File migration:** `0001_01_01_000002_create_jobs_table.php`

**Fungsi:** Menyimpan batch pekerja.

| Kolom | Tipe Data | Nullable | Primary Key | Default | Keterangan |
|-------|-----------|----------|-------------|---------|------------|
| `id` | string | ❌ | ✅ | — | ID batch (primary key) |
| `name` | string | ❌ | ❌ | — | Nama batch |
| `total_jobs` | integer | ❌ | ❌ | — | Total pekerja |
| `pending_jobs` | integer | ❌ | ❌ | — | Pekerja tertunda |
| `failed_jobs` | integer | ❌ | ❌ | — | Pekerja gagal |
| `failed_job_ids` | longText | ❌ | ❌ | — | ID pekerja yang gagal |
| `options` | mediumText | ✅ | ❌ | null | Opsi batch |
| `cancelled_at` | integer | ✅ | ❌ | null | Waktu pembatalan |
| `created_at` | integer | ❌ | ❌ | — | Waktu pembuatan |
| `finished_at` | integer | ✅ | ❌ | null | Waktu selesai |

---

### 9. failed_jobs

**File migration:** `0001_01_01_000002_create_jobs_table.php`

**Fungsi:** Menyimpan pekerja yang gagal dieksekusi.

| Kolom | Tipe Data | Nullable | Primary Key | Default | Keterangan |
|-------|-----------|----------|-------------|---------|------------|
| `id` | bigInteger (unsigned) | ❌ | ✅ | Auto-increment | Primary key |
| `uuid` | string | ❌ | ❌ | Unique | UUID pekerja |
| `connection` | string | ❌ | ❌ | — | Nama koneksi queue |
| `queue` | string | ❌ | ❌ | — | Nama antrean |
| `payload` | longText | ❌ | ❌ | — | Data pekerja |
| `exception` | longText | ❌ | ❌ | — | Detail exception |
| `failed_at` | timestamp | ❌ | ❌ | useCurrent | Waktu kegagalan |

**Index:** `['connection', 'queue', 'failed_at']`

## Tabel yang Belum Tersedia (Planned)

Berikut adalah tabel yang diharapkan berdasarkan spesifikasi awal namun **belum ada migration** di source code:

| Tabel | Fungsi | Status |
|-------|--------|--------|
| `categories` | Kategori transaksi (pemasukan/pengeluaran) | Belum diimplementasikan |
| `transactions` | Data transaksi pemasukan dan pengeluaran | Belum diimplementasikan |
| `budgets` | Data anggaran pengguna | Belum diimplementasikan |

## ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    users ||--o{ personal_access_tokens : "has many tokens"
    users ||--o{ sessions : "has many sessions"
    users ||--o{ categories : "has many categories" : planned
    users ||--o{ transactions : "has many transactions" : planned
    categories ||--o{ transactions : "has many transactions" : planned

    users {
        bigInteger id PK
        string name
        string email UK
        timestamp email_verified_at NULL
        string password
        string remember_token NULL
        timestamps
    }

    personal_access_tokens {
        bigInteger id PK
        string tokenable_type
        bigInteger tokenable_id
        text name
        string token(64) UK
        text abilities NULL
        timestamp last_used_at NULL
        timestamp expires_at NULL
        timestamps
    }

    sessions {
        string id PK
        bigInteger user_id NULL FK
        string ip_address(45) NULL
        text user_agent NULL
        longText payload
        integer last_activity
        timestamps
    }

    categories {
        bigInteger id PK
        bigInteger user_id FK
        string name
        string type "income/expense"
        timestamps
    } : planned

    transactions {
        bigInteger id PK
        bigInteger user_id FK
        bigInteger category_id FK
        decimal amount
        string type "income/expense"
        date transaction_date
        text description NULL
        timestamps
    } : planned
```

## Relasi dan Cascade Behavior

### Relasi yang Tersedia

1. **users → personal_access_tokens** (1:N, polymorphic)
   - Model `User` menggunakan trait `HasFactory` dan `Notifiable`
   - Laravel Sanctum secara otomatis mengelola relasi ini melalui model `PersonalAccessToken`
   - Tidak ada cascade behavior yang didefinisikan secara eksplisit dalam migration

2. **users → sessions** (1:N)
   - `sessions.user_id` adalah foreign key nullable ke `users.id`
   - Tidak ada `onDelete` atau `onUpdate` cascade yang didefinisikan dalam migration

### Relasi yang Planned (Belum diimplementasikan)

Berdasarkan spesifikasi awal, relasi berikut direncanakan:

1. **users → categories** (1:N): Satu pengguna memiliki banyak kategori
2. **users → transactions** (1:N): Satu pengguna memiliki banyak transaksi
3. **categories → transactions** (1:N): Satu kategori memiliki banyak transaksi
4. **Cascade behavior yang disarankan:** `onDelete('cascade')` pada `user_id` dan `category_id` dalam tabel `transactions`

## Index yang Tersedia

| Tabel | Kolom | Tipe Index | Keterangan |
|-------|-------|------------|------------|
| `users` | `email` | Unique | Memastikan email unik |
| `users` | `id` | Primary | Primary key |
| `password_reset_tokens` | `email` | Primary | Primary key |
| `sessions` | `id` | Primary | Primary key |
| `sessions` | `user_id` | Index | Untuk query berdasarkan user |
| `sessions` | `last_activity` | Index | Untuk pembersihan sesi lama |
| `personal_access_tokens` | `id` | Primary | Primary key |
| `personal_access_tokens` | `token` | Unique | Memastikan token unik |
| `personal_access_tokens` | `expires_at` | Index | Untuk query kedaluwarsa token |
| `personal_access_tokens` | `tokenable_type`, `tokenable_id` | Polymorphic | Relasi morf |
| `cache` | `key` | Primary | Primary key |
| `cache` | `expiration` | Index | Untuk pembersihan cache |
| `cache_locks` | `key` | Primary | Primary key |
| `cache_locks` | `expiration` | Index | Untuk pembersihan lock |
| `jobs` | `id` | Primary | Primary key |
| `jobs` | `queue` | Index | Untuk query antrean |
| `jobs` | `connection`, `queue`, `failed_at` | Composite Index | (pada failed_jobs) |

## Perbedaan Spesifikasi Awal vs Implementasi Aktual

| Aspek | Spesifikasi Awal | Implementasi Aktual |
|-------|-----------------|---------------------|
| Database | MySQL `finance_db` | Konfigurasi tersedia, default SQLite |
| Tabel transaksi | Tabel `transactions` | Belum ada migration |
| Tabel kategori | Tabel `categories` | Belum ada migration |
| Tabel anggaran | Tabel `budgets` | Belum ada migration |
| Relasi user-transaksi | Didefinisikan | Belum ada |

## Catatan Penting

- File `.env` **tidak tersedia** di `finance-backend/`, sehingga konfigurasi database sebenarnya belum dapat diverifikasi tanpa membuat file `.env` terlebih dahulu.
- Untuk menjalankan migration, diperlukan file `.env` dengan kredensial database yang valid.
- Tidak ada seeder untuk data awal (seeders hanya mencoba membuat satu user test).