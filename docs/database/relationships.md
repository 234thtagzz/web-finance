# Relasi &amp; Perilaku Hapus

## Relasi Aktual (Dari Migration &amp; Model)

| Relasi | Jenis | Bukti | Perilaku hapus |
|---|---|---|---|
| `users` → `personal_access_tokens` | 1:N polimorfik (`tokenable`) | Migration `personal_access_tokens`, trait Sanctum pada model auth bawaan | Migration tidak mendefinisikan `onDelete`; pembersihan token adalah tanggung jawab aplikasi |
| `users` → `sessions` | 1:N via `sessions.user_id` (nullable, terindeks) | Migration `...create_users_table` | Tidak ada cascade terdefinisi; baris sesi dibersihkan oleh mekanisme sesi Laravel |
| `users` → `password_reset_tokens` | implisit via `email` (PK tabel token) | Migration yang sama | Token kedaluwarsa menurut broker (`expire` 60 menit di `config/auth.php`) |

Tidak ada foreign key constraint eksplisit lain di migration (di luar `sessions.user_id` yang hanya berupa kolom terindeks). Model `User` saat ini tidak mendefinisikan relasi Eloquent kustom apa pun.

## Usulan Skema Fitur Keuangan (BELUM DIIMPLEMENTASIKAN)

Berdasarkan spesifikasi produk awal, tabel berikut **diusulkan** — belum ada migration, model, maupun endpoint-nya. Jangan menganggap skema ini sudah berlaku.

```mermaid
erDiagram
    users ||--o{ categories : "dimiliki (usulan)"
    users ||--o{ transactions : "dimiliki (usulan)"
    categories ||--o{ transactions : "mengklasifikasi (usulan)"
    categories {
        bigint id PK
        bigint user_id FK
        varchar name
        varchar type
        timestamp created_at
        timestamp updated_at
    }
    transactions {
        bigint id PK
        bigint user_id FK
        bigint category_id FK
        decimal amount
        varchar type
        date transaction_date
        text description
        timestamp created_at
        timestamp updated_at
    }
```

Rekomendasi perilaku hapus untuk usulan ini: `onDelete('cascade')` pada `user_id` di kedua tabel dan pada `category_id` di `transactions`, agar data anak ikut bersih ketika induk dihapus. Isolasi per pengguna wajib ditegakkan lewat `user_id` pada setiap query (lihat [../security/data-protection.md](../security/data-protection.md)).
