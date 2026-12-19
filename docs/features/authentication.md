# Fitur: Autentikasi

| Aspek | Isi |
|---|---|
| Tujuan | Mengautentikasi pengguna dan melindungi data pribadi |
| Status | **Terimplementasi (Fase 1)** |
| Endpoint backend | `POST /api/register`, `POST /api/login`, `POST /api/logout`, `GET /api/user` |
| Endpoint BFF | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Tabel | `users`, `personal_access_tokens`, `sessions` |
| Frontend | Halaman `/login` dan `/register`, `AuthProvider`/`useAuth`, semua halaman terproteksi melalui validasi server + shell bersama |

## Yang Sudah Berjalan

- **Registrasi** (`POST /api/register`): validasi Form Request (`name` 2–255, `email` unik, `password` min 8 + huruf + angka + `confirmed`), buat user, terbitkan token Sanctum, `201`. Rate limit 10/menit per IP.
- **Login** (`POST /api/login`): kredensial salah selalu `401 INVALID_CREDENTIALS` dengan pesan generik; sukses menerbitkan token dengan `expires_at` sesuai `SANCTUM_EXPIRATION`. Rate limit 10/menit per email+IP dan 30/menit per IP.
- **Logout** (`POST /api/logout`): mencabut token yang sedang dipakai; token lain milik pengguna tidak ikut dicabut.
- **Profil** (`GET /api/user`): `UserResource` dalam envelope `{data: user}`; `password`/`remember_token` tersembunyi.
- **Kedaluwarsa token**: `config/sanctum.php` `expiration` dapat diatur via `SANCTUM_EXPIRATION` (default 1440 menit); token dibuat dengan `expires_at` eksplisit.
- **BFF Next.js**: route handler `/api/auth/*` menyimpan token Sanctum di cookie `finance_session` (`HttpOnly`, `SameSite=Lax`, `Secure` di production, `Max-Age` mengikuti `expires_in`), tidak pernah mengembalikan token ke browser, dan memverifikasi origin same-origin pada request `POST`.
- **UI**: halaman masuk/daftar bergaya Neo-Brutalism berbahasa Indonesia, validasi klien saat blur/submit, pesan error terhubung ke field (`aria-describedby`, `role="alert"`), tombol tampilkan/sembunyikan kata sandi, serta `AuthProvider` yang memulihkan sesi lewat `/api/auth/me`.
- **Halaman terproteksi**: `proxy.ts` mengalihkan halaman terproteksi ke `/login` bila cookie sesi tidak ada; Server Component (`/dashboard`, `/categories`, `/transactions`, `/profile`, `/budget-periods`, `/budget-periods/[id]`, `/budget-periods/[id]/monitor`) memvalidasi token ke backend dan mengalihkan ke `/login` bila tidak valid. Data keuangan nyata (termasuk ringkasan periode anggaran aktif) dimuat lewat endpoint terproteksi.

## Yang Belum Ada (Batasan)

- Verifikasi email dan alur lupa/reset kata sandi belum diimplementasikan.
- Belum ada pengaturan profil, ganti kata sandi, atau manajemen sesi/perangkat.
- Logout hanya mencabut token aktif; sesi lain tetap berlaku sampai kedaluwarsa.
- Belum ada fitur "ingat saya" maupun refresh token otomatis.
- Profil `/profile` masih read-only.

Rancangan kontrak API ada di [../api/authentication.md](../api/authentication.md) dan [../architecture/authentication-flow.md](../architecture/authentication-flow.md). Status lengkap: [../project/status.md](../project/status.md).
