# Troubleshooting

## Koneksi MySQL Gagal

**Gejala:** `php artisan migrate` gagal dengan error koneksi/`Access denied`. **Penyebab umum:** MySQL belum menyala (Laragon belum di-Start All), database `finance_db` belum dibuat, atau `.env` masih memakai default template SQLite. **Solusi:** nyalakan MySQL, buat database, set `DB_CONNECTION=mysql` dan `DB_*` di `.env`, jalankan ulang migration. Lihat [../getting-started/environment-setup.md](../getting-started/environment-setup.md).

## Migration Error

Periksa dengan `php artisan migrate:status` dari `finance-backend/`. Bila `.env` belum benar, migration bisa menyentuh database yang salah — perbaiki `.env` dulu, baru `php artisan migrate`. Hindari `migrate:fresh` pada data penting ([../database/migrations.md](../database/migrations.md)).

## CORS Error di Browser

Origin frontend (`http://localhost:3000`) harus ada di `allowed_origins` (`config/cors.php` — sudah terdaftar). Bila frontend pindah port, tambahkan origin baru; bila backend tidak merespons sama sekali, masalahnya bukan CORS melainkan server belum menyala.

## Axios Network Error

Pastikan (1) backend menyala di `:8000`, (2) `NEXT_PUBLIC_API_URL` menunjuk `http://localhost:8000/api`, (3) tidak ada firewall yang memblokir. Uji backend langsung: `curl http://localhost:8000/api/user`.

## 401 Unauthorized

Respons `401 {"message":"Unauthenticated."}` pada `GET /api/user` **tanpa token adalah perilaku benar**. Dengan token: periksa format `Authorization: Bearer <token>`, keberadaan token di `personal_access_tokens`, dan domain stateful di `config/sanctum.php`.

## 404 Not Found

Hanya ada satu endpoint API (`GET /api/user`). Path seperti `/api/login` atau `/api/transactions` memang belum ada — 404 pada path tersebut bukan bug konfigurasi, melainkan fitur yang belum diimplementasikan (lihat [../project/status.md](../project/status.md)).

## 422 Validation Error

Belum dapat muncul dari kode saat ini karena belum ada endpoint yang menerima body. Bila muncul di masa depan, periksa aturan pada Form Request endpoint terkait.

## Token Sanctum Tidak Diterima

Jalankan migration (tabel `personal_access_tokens`), pastikan frontend mengirim header dengan benar, dan periksa `SANCTUM_STATEFUL_DOMAINS`/daftar default `stateful` mencakup `localhost:3000`.

## Build Next.js Gagal

Dari `finance-frontend/`: jalankan `npm install` terlebih dahulu, lalu `npm run build`. Periksa pesan Turbopack/TypeScript di terminal; konfigurasi CSS Turbopack ada di `next.config.ts`.

## Port Sudah Dipakai

Backend `:8000`, frontend `:3000`, MySQL `:3306`. Bila bentrok: hentikan proses lama, atau jalankan backend dengan `php artisan serve --port=8001` dan frontend dengan `npm run dev -- -p 3001` (lalu sesuaikan `NEXT_PUBLIC_API_URL`, CORS, dan `APP_URL`).

## `.env` Hilang

Backend: `cp .env.example .env` dari `finance-backend/`, lalu `php artisan key:generate`. Frontend: buat `.env.local` berisi `NEXT_PUBLIC_API_URL`.
