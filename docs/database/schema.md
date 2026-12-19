# Skema Database Aktual

Dokumen ini hanya memuat tabel yang dibuat oleh migration yang benar-benar ada di `finance-backend/database/migrations/`.

## ERD Aktual (dari Migration)

```mermaid
erDiagram
    users ||--o{ personal_access_tokens : "tokenable (polimorfik)"
    users ||--o{ sessions : "user_id (nullable, terindeks)"
    users ||--o{ categories : "user_id (cascade)"
    users ||--o{ transactions : "user_id (cascade)"
    categories ||--o{ transactions : "category_id (restrict)"
    users ||--o{ budget_periods : "user_id (cascade)"
    budget_periods ||--o{ budgets : "budget_period_id (cascade)"
    categories ||--o{ budgets : "category_id (restrict)"
    users ||--o{ budget_revisions : "user_id (cascade)"
    budget_periods ||--o{ budget_revisions : "budget_period_id (cascade)"
    budgets ||--o{ budget_revisions : "budget_id (nullable, nullOnDelete)"
    categories ||--o{ budget_revisions : "category_id (nullable, nullOnDelete)"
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
    categories {
        bigint id PK
        bigint user_id FK
        varchar name
        enum type
        timestamp created_at
        timestamp updated_at
    }
    transactions {
        bigint id PK
        bigint user_id FK
        bigint category_id FK
        decimal amount
        varchar description
        date date
        timestamp created_at
        timestamp updated_at
    }
    budget_periods {
        bigint id PK
        bigint user_id FK
        varchar name
        date start_date
        date end_date
        decimal initial_amount
        enum status
        timestamp approved_at
        timestamp activated_at
        timestamp completed_at
        timestamp created_at
        timestamp updated_at
    }
    budgets {
        bigint id PK
        bigint budget_period_id FK
        bigint category_id FK
        decimal planned_amount
        decimal alert_threshold
        timestamp created_at
        timestamp updated_at
    }
    budget_revisions {
        bigint id PK
        bigint budget_period_id FK
        bigint budget_id FK "nullable"
        bigint user_id FK
        bigint category_id FK "nullable"
        varchar category_name
        varchar action
        decimal planned_amount_before "nullable"
        decimal planned_amount_after "nullable"
        decimal alert_threshold_before "nullable"
        decimal alert_threshold_after "nullable"
        timestamp created_at
        timestamp updated_at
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

## Ringkasan per Tabel

| Tabel | PK | Unique | Index penting |
|---|---|---|---|
| `users` | `id` | `email` | — |
| `password_reset_tokens` | `email` | — | — |
| `sessions` | `id` | — | `user_id`, `last_activity` |
| `personal_access_tokens` | `id` | `token` | `expires_at`; `(tokenable_type, tokenable_id)` polimorfik |
| `categories` | `id` | `(user_id, type, name)` | FK `user_id` cascade |
| `transactions` | `id` | — | `(user_id, date)`, `(user_id, category_id, date)`, `(category_id, date)` |
| `budget_periods` | `id` | — | `(user_id, status)`, `(user_id, start_date, end_date)` |
| `budgets` | `id` | `(budget_period_id, category_id)` (unique) | `category_id`; unique index juga mencegah alokasi ganda kategori per periode |
| `budget_revisions` | `id` | — | `(budget_period_id, created_at)` |
| `cache` | `key` | — | `expiration` |
| `cache_locks` | `key` | — | `expiration` |
| `jobs` | `id` | — | `queue` |
| `job_batches` | `id` | — | — |
| `failed_jobs` | `id`, `uuid` unique | `uuid` | komposit `(connection, queue, failed_at)` |

Total 14 tabel dari 9 berkas migration. Transaksi **tidak** memiliki kolom `type`; tipe transaksi diturunkan dari `categories.type`. Detail kolom, nullabilitas, dan default: [data-dictionary.md](./data-dictionary.md).

Tidak ada tabel rencana produk yang belum memiliki migration; fitur anggaran diimplementasikan dengan tabel `budget_periods`, `budgets`, dan `budget_revisions`.
