# Deployment

## Kondisi Dokumentasi Deployment

Repository saat ini **tidak memiliki** konfigurasi deployment apa pun: tidak ada Dockerfile, berkas CI/CD (`.github/workflows`), atau skrip deploy. Yang terdokumentasi di sini adalah asumsi dan jalur minimal berdasarkan konfigurasi yang ada — bukan konfigurasi yang sudah terpasang.

## Asumsi Runtime (Dari Konfigurasi Aktual)

| Aspek | Nilai |
|---|---|
| Frontend | Node.js 20+, `npm run build` lalu `npm run start` (`next start`), port 3000 |
| Backend | PHP 8.3+ dengan web server yang mengarah ke `finance-backend/public/`; development memakai `php artisan serve` (port 8000) |
| Database | MySQL 8, database `finance_db` dibuat manual, skema via `php artisan migrate` |
| Environment | `.env` backend dan `.env.local` frontend per server — tidak ikut repository |

## Langkah Deploy Minimal (Usulan, Belum Diotomatisasi)

1. Siapkan server dengan PHP 8.3, Composer, Node.js 20+, dan MySQL 8.
2. Checkout kode; jalankan `composer install --no-dev` di `finance-backend/` dan `npm ci && npm run build` di `finance-frontend/`.
3. Salin `.env.example` menjadi `.env` production, isi `APP_URL`, `DB_CONNECTION=mysql` + `DB_*`, `APP_ENV=production`, `APP_DEBUG=false`, `FRONTEND_URL=https://domain-anda`, `SANCTUM_EXPIRATION` sesuai kebijakan; jalankan `php artisan key:generate` dan `php artisan migrate --force`.
4. Arahkan web server (Nginx/Apache) ke `finance-backend/public/`; jalankan frontend sebagai proses Node terpisah (mis. systemd/PM2 — pilihan implementasi di luar repo).
5. Isi `.env.local` frontend (atau environment process manager): `API_BASE_URL=https://api.domain-anda/api`.
6. Karena cookie sesi BFF bertanda `Secure` saat `NODE_ENV=production`, sajikan frontend melalui HTTPS. Reverse proxy harus meneruskan header `Host` dan `Origin` dengan benar agar pengecekan origin same-origin BFF berfungsi.

## Catatan

- CORS backend hanya mengizinkan origin `FRONTEND_URL` dengan `supports_credentials=false` (Bearer server-ke-server).
- `proxy.ts` Next.js dan Server Component membutuhkan mixed content yang aman: bila frontend HTTPS, `API_BASE_URL` juga harus HTTPS.
- Struktur gitlink sudah dirapikan (lihat [ADR-0002](./decisions/ADR-0002-flatten-monorepo.md)), sehingga checkout biasa langsung mengisi kedua folder aplikasi.
