# Skema Database Aktual & Rencana

Dokumen ini memuat dua bagian terpisah:

1. **Skema Aktual** — tabel yang dibuat oleh migration yang benar-benar ada.
2. **Skema Rencana** — tabel untuk fitur mahasiswa (periode, kategori, transaksi, budget) yang **belum ada** migration-nya.

---

## 1. Skema Aktual (dari Migration)

```mermaid
erDiagram
    users ||--o{ personal_access_tokens : "tokenable (polimorfik)"
    users ||--o{ sessions : "user_id (nullable, terindeks)"
    users {
        bigint id PK
        varchar name
        varchar email UK
        timestamp email_verified_at
        varchar password
        varchar remember_token
        timestamp created_at
        timestamp updated_at
    }
    password_reset_tokens {
        varchar email PK
        varchar token
        timestamp created_at
    }
    sessions {
        varchar id PK
        bigint user_id FK
        varchar ip_address
        text user_agent
        longtext payload
        int last_activity
    }
    personal_access_tokens {
        bigint id PK
        varchar tokenable_type
        bigint tokenable_id
        text name
        varchar token UK
        text abilities
        timestamp last_used_at
        timestamp expires_at
    }
    cache {
        varchar key PK
        mediumtext value
        bigint expiration
    }
    cache_locks {
        varchar key PK
        varchar owner
        bigint expiration
    }
    jobs {
        bigint id PK
        varchar queue
        longtext payload
        smallint attempts
        int reserved_at
        int available_at
        int created_at
    }
    job_batches {
        varchar id PK
        varchar name
        int total_jobs
        int pending_jobs
        int failed_jobs
        longtext failed_job_ids
        mediumtext options
        int cancelled_at
        int created_at
        int finished_at
    }
    failed_jobs {
        bigint id PK
        varchar uuid UK
        varchar connection
        varchar queue
        longtext payload
        longtext exception
        timestamp failed_at
    }
```

### Ringkasan Tabel Aktual

| Tabel | PK | Unique | Index penting |
|---|---|---|---|
| `users` | `id` | `email` | — |
| `password_reset_tokens` | `email` | — | — |
| `sessions` | `id` | — | `user_id`, `last_activity` |
| `personal_access_tokens` | `id` | `token` | `expires_at`; `(tokenable_type, tokenable_id)` polimorfik |
| `cache` | `key` | — | `expiration` |
| `cache_locks` | `key` | — | `expiration` |
| `jobs` | `id` | — | `queue` |
| `job_batches` | `id` | — | — |
| `failed_jobs` | `id`, `uuid` unique | `uuid` | komposit `(connection, queue, failed_at)` |

---

## 2. Skema Rencana (BELUM ADA Migration)

Tabel berikut adalah **rencana** untuk fitur mahasiswa. Tidak ada migration, model, maupun endpoint yang mendukungnya. Jangan menganggap skema ini sudah berlaku.

```mermaid
erDiagram
    users ||--o{ periods : "user_id (cascade)"
    users ||--o{ categories : "user_id (cascade)"
    users ||--o{ transactions : "user_id (cascade)"
    periods ||--o{ transactions : "period_id (cascade)"
    periods ||--o{ budgets : "period_id (cascade)"
    categories ||--o{ transactions : "category_id (restrict)"
    categories ||--o{ budgets : "category_id (restrict)"
    budgets ||--o{ transactions : "digunakan untuk perhitungan sisa"
    periods {
        bigint id PK
        bigint user_id FK
        varchar name
        decimal total_amount
        date start_date
        date end_date
        enum status
        timestamp created_at
        timestamp updated_at
    }
    categories {
        bigint id PK
        bigint user_id FK
        varchar name
        enum type "income/expense"
        varchar color
        boolean is_default
        timestamp created_at
        timestamp updated_at
    }
    budgets {
        bigint id PK
        bigint period_id FK
        bigint category_id FK
        decimal allocated_amount
        timestamp created_at
        timestamp updated_at
    }
    transactions {
        bigint id PK
        bigint period_id FK
        bigint category_id FK
        decimal amount
        enum type "income/expense"
        date transaction_date
        text description
        timestamp created_at
        timestamp updated_at
    }
```

### Rekomendasi Perilaku Hapus (Rencana)

| Relasi | Perilaku yang Direkomendasikan | Alasan |
|---|---|---|
| `users` → `periods` | `onDelete('cascade')` | Periode milik pengguna, ikut terhapus |
| `users` → `categories` | `onDelete('cascade')` | Kategori milik pengguna |
| `periods` → `transactions` | `onDelete('cascade')` | Transaksi terikat periode |
| `periods` → `budgets` | `onDelete('cascade')` | Budget terikat periode |
| `categories` → `transactions` | `onDelete('restrict')` | Tidak bisa hapus kategori yang masih pakai |
| `categories` → `budgets` | `onDelete('restrict')` | Tidak bisa hapus kategori yang masih pakai |

Detail kolom, nullabilitas, dan default: [data-dictionary.md](./data-dictionary.md).
