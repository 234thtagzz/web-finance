# Debugging

## Backend (Laravel)

1. Baca log: `storage/logs/laravel.log` (driver `stack` bawaan).
2. Periksa respons JSON untuk path `api/*` — exception dirender JSON (`bootstrap/app.php`); pelanggaran aturan anggaran dirender oleh `BudgetRuleViolation` sebagai `{message, code, errors?}`.
3. Untuk masalah autentikasi: pastikan header `Authorization: Bearer <token>`, token ada di `personal_access_tokens`, dan origin ada di daftar `stateful` Sanctum (lihat [../api/authentication.md](../api/authentication.md)).
4. Untuk masalah database: `php artisan migrate:status`, lalu periksa `DB_*` di `.env` — ingat template `.env.example` memakai SQLite, sedangkan target proyek MySQL.
5. Untuk aturan anggaran: telusuri `app/Services/Budget/*` (transisi status di `BudgetPeriodService`, batas alokasi/revisi di `BudgetAllocationService`, bobot & pembagian sen di `BudgetRecommendationService`/`Money`, rumus ringkasan di `BudgetMonitoringService`). Jangan menambal angka di controller/klien.
6. Untuk ringkasan yang terasa salah: cek `transactions.date` (inklusif dalam rentang periode), tipe kategori transaksi (`income`/`expense` dari `categories.type`), dan status periode/kepemilikan pengguna.

## Frontend (Next.js)

1. Terminal `npm run dev` menampilkan error kompilasi/HMR; konsol browser (F12) untuk error runtime.
2. Error jaringan API: pastikan backend menyala di `:8000`, `API_BASE_URL` benar, dan origin `:3000` diizinkan CORS (`config/cors.php`).
3. Masalah build: `npm run build` dari `finance-frontend/` dan periksa `next.config.ts` (Turbopack CSS rule aktif).
4. Untuk BFF `/api/budget-periods/**`: error `404 NOT_FOUND` pada ID non-numerik berasal dari validasi BFF; `403 FORBIDDEN` dari cek `Origin`; `400 INVALID_REQUEST` bila body bukan objek JSON; aksi tanpa body (approve/activate/complete) memakai `allowEmptyBody` sehingga body kosong sah.
5. Untuk error domain anggaran di UI, periksa `lib/utils/errors.ts` dan `code` dari backend; pesan per field tersedia di `errors`.

## Masalah Umum

Kasus-kasus spesifik (port bentrok, CORS, 401/404/422 termasuk kode aturan anggaran, error migration, token Sanctum) beserta penyebab & solusinya ada di [../operations/troubleshooting.md](../operations/troubleshooting.md).
