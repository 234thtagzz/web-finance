# Deployment

## Kondisi Dokumentasi Deployment

Repository saat ini **tidak memiliki** konfigurasi deployment apa pun: tidak ada Dockerfile, berkas CI/CD (`.github/workflows`), atau skrip deploy. Yang terdokumentasi di sini adalah asumsi dan jalur minimal berdasarkan konfigurasi yang ada — bukan konfigurasi yang sudah terpasang.

## Asumsi Runtime (Dari Konfigurasi Aktual)

| Aspek | Nilai |
|---|---|
| Frontend | Node.js 20+, `npm run build` lalu `npm run start` (`next start`), port 3000 |
| Backend | PHP 8.3+ dengan web server yang mengarah ke `finance-backend/public/`; development memakai `php artisan serve` (port 8000) |
| Database | MySQL 8, database `finance_db` dibuat manual, skema via `php artisan migrate` |
| Environment | `.env` per server — tidak ikut repository |

## Langkah Deploy Minimal (Usulan, Belum Diotomatisasi)

1. Siapkan server dengan PHP 8.3, Composer, Node.js 20, MySQL 8.
2. Checkout kode; jalankan `composer install --no-dev` di `finance-backend/` dan `npm ci && npm run build` di `finance-frontend/`.
3. Salin `.env.example` menjadi `.env` production, isi `APP_URL`, `DB_*` (MySQL), `APP_ENV=production`, `APP_DEBUG=false`; jalankan `php artisan key:generate` dan `php artisan migrate`.
4. Arahkan web server (Nginx/Apache) ke `finance-backend/public/`; jalankan frontend sebagai proses Node terpisah (mis. systemd/PM2 — pilihan implementasi di luar repo).
5. Sesuaikan `allowed_origins` CORS dan `SANCTUM_STATEFUL_DOMAINS` dengan domain production.

## Catatan

Karena `finance-frontend/` dan `finance-backend/` masih berstatus gitlink tanpa `.gitmodules` di repo root, proses checkout/deploy di server harus memastikan kedua folder benar-benar terisi sebelum build. Perbaikan struktur repo ini adalah prasyarat otomatisasi deploy (lihat [../project/roadmap.md](../project/roadmap.md)).
