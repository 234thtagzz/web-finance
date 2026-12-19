# Relasi & Perilaku Hapus

## Relasi Aktual (Dari Migration & Model)

| Relasi | Jenis | Bukti | Perilaku Hapus |
|---|---|---|---|
| `users` → `personal_access_tokens` | 1:N polimorfik (`tokenable`) | Migration `personal_access_tokens`, trait Sanctum | Migration tidak mendefinisikan `onDelete`; pembersihan token adalah tanggung jawab aplikasi |
| `users` → `sessions` | 1:N via `sessions.user_id` (nullable, terindeks) | Migration `...create_users_table` | Tidak ada cascade terdefinisi |
| `users` → `password_reset_tokens` | Implisit via `email` (PK tabel token) | Migration yang sama | Token kedaluwarsa menurut broker (`expire` 60 menit di `config/auth.php`) |

Model `User` saat ini tidak mendefinisikan relasi Eloquent kustom apa pun.

## Relasi Rencana (BELUM ADA Migration)

Berdasarkan visi mahasiswa, relasi berikut direncanakan:

| Relasi | Jenis | Perilaku yang Direkomendasikan |
|---|---|---|
| `users` → `periods` | 1:N | `onDelete('cascade')` |
| `users` → `categories` | 1:N | `onDelete('cascade')` |
| `periods` → `transactions` | 1:N | `onDelete('cascade')` |
| `periods` → `budgets` | 1:N | `onDelete('cascade')` |
| `categories` → `transactions` | 1:N | `onDelete('restrict')` |
| `categories` → `budgets` | 1:N | `onDelete('restrict')` |

## Isolasi Data Per Pengguna (Wajib)

Setiap tabel fitur mahasiswa harus memiliki `user_id` dan semua query harus difilter oleh `$request->user()->id` (atau relasi Eloquent melalui user yang login). Tidak ada data yang boleh bocong ke pengguna lain.

## ERD Rencana

Lihat skema rencana di [schema.md](./schema.md) bagian 2.
