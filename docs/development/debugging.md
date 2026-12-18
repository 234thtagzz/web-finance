# Debugging

## Backend (Laravel)

1. Baca log: `storage/logs/laravel.log` (driver `stack` bawaan).
2. Periksa respons JSON untuk path `api/*` — exception dirender JSON (`bootstrap/app.php`).
3. Untuk masalah autentikasi: pastikan header `Authorization: Bearer <token>`, token ada di `personal_access_tokens`, dan origin ada di daftar `stateful` Sanctum (lihat [../api/authentication.md](../api/authentication.md)).
4. Untuk masalah database: `php artisan migrate:status`, lalu periksa `DB_*` di `.env` — ingat template `.env.example` memakai SQLite, sedangkan target proyek MySQL.

## Frontend (Next.js)

1. Terminal `npm run dev` menampilkan error kompilasi/HMR; konsol browser (F12) untuk error runtime.
2. Error jaringan API: pastikan backend menyala di `:8000`, `NEXT_PUBLIC_API_URL` benar, dan origin `:3000` diizinkan CORS (`config/cors.php`).
3. Masalah build: `npm run build` dari `finance-frontend/` dan periksa `next.config.ts` (Turbopack CSS rule aktif).

## Masalah Umum

Kasus-kasus spesifik (port bentrok, CORS, 401/404/422, error migration, token Sanctum) beserta penyebab &amp; solusinya ada di [../operations/troubleshooting.md](../operations/troubleshooting.md).
