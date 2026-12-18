# Skema Database Aktual

Dokumen ini hanya memuat tabel yang dibuat oleh migration yang benar-benar ada. Tabel rencana produk ada di [relationships.md](./relationships.md) dengan label "Usulan".

## ERD Aktual (dari Migration)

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

## Ringkasan per Tabel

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

Detail kolom, nullabilitas, dan default: [data-dictionary.md](./data-dictionary.md).
