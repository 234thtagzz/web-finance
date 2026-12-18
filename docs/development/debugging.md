# Debugging

## Backend (Laravel)

1. Baca log: `storage/logs/laravel.log` (driver `stack` bawaan).
2. Periksa respons JSON untuk path `api/*` — exception dirender JSON (`bootstrap/app.php`) dengan kode `UNAUTHENTICATED`, `VALIDATION_ERROR`, `TOO_MANY_REQUESTS`.
3. Untuk masalah autentikasi: pastikan header `Authorization: Bearer <token>`, token ada di `personal_access_tokens` dan belum melewati `expires_at`, serta `SANCTUM_EXPIRATION` sesuai harapan.
4. Untuk rate limit yang tidak terduga: periksa limiter `login`/`register` di `AppServiceProvider`; saat menguji dari satu IP, batas 30 login/menit per IP dapat tercapai lebih dulu.
5. Untuk masalah database: `php artisan migrate:status`, lalu periksa `DB_*` di `.env` — ingat template `.env.example` memakai SQLite, sedangkan target proyek MySQL.

## Frontend (Next.js)

1. Terminal `npm run dev` menampilkan error kompilasi/HMR; konsol browser (F12) untuk error runtime.
2. Error jaringan API: pastikan backend menyala di `:8000`, `API_BASE_URL` di `.env.local` menunjuk `http://127.0.0.1:8000/api`, dan `FRONTEND_URL` di `.env` backend cocok dengan origin frontend (`http://localhost:3000`).
3. `401` pada `/api/auth/me` saat belum login adalah normal (dipakai `AuthProvider` untuk menentukan status `unauthenticated`); browser juga mencatatnya sebagai respons jaringan 401.
4. `403 FORBIDDEN` pada `POST /api/auth/*`: header `Origin` tidak cocok dengan `Host` — pastikan membuka aplikasi dari origin yang benar (mis. `http://localhost:3000`, bukan mencampur `127.0.0.1` dan `localhost`).
5. `503 SERVICE_UNAVAILABLE`: backend tidak berjalan atau `API_BASE_URL` salah/timeout (10 detik).
6. Masalah build: `npm run build` dari `finance-frontend/` dan periksa `next.config.ts` (rule CSS Turbopack aktif). `cookies()`/fetch dinamis di Server Component harus berada di dalam `<Suspense>` karena `cacheComponents` aktif.

## Masalah Umum

Kasus-kasus spesifik (port bentrok, CORS, 401/403/404/422/429/503, error migration) beserta penyebab &amp; solusinya ada di [../operations/troubleshooting.md](../operations/troubleshooting.md).
