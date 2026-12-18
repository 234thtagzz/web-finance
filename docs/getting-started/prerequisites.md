# Prasyarat

Perangkat lunak berikut wajib tersedia sebelum instalasi. Versi diambil dari manifest aktual (`finance-backend/composer.json`, `finance-frontend/package.json`).

| Perangkat Lunak | Versi Minimum | Kegunaan |
|---|---|---|
| PHP | 8.3 (`"php": "^8.3"`) | Backend Laravel |
| Composer | terbaru | Dependensi PHP |
| Node.js | 22.18+ (disarankan 24 LTS atau lebih baru; Next.js 16 butuh 20.9+, `npm test` butuh type stripping bawaan) | Frontend Next.js (`@types/node ^20`) |
| npm (bawaan Node.js) | terbaru | Dependensi frontend; yarn/pnpm/bun juga dapat dipakai |
| MySQL | 8.x disarankan | Database `finance_db` (di Windows gunakan Laragon) |
| Git | terbaru | Version control |

## Environment Windows (Laragon)

1. Instal Laragon dan jalankan aplikasi.
2. Klik **Start All** agar Apache/Nginx (bila dipakai) dan MySQL menyala; proyek ini sendiri dijalankan lewat `php artisan serve` dan `npm run dev`, jadi web server Laragon tidak wajib.
3. Pastikan port berikut bebas: `3000` (frontend), `8000` (backend), `3306` (MySQL).

## Memeriksa Instalasi

Jalankan di terminal (PowerShell/git-bash) dan pastikan perintah tidak error:

```powershell
php -v
composer -v
node -v
npm -v
mysql --version
```

Hasil yang diharapkan: PHP 8.3.x, Node 22.18+ (24 LTS disarankan), MySQL terdeteksi. Jika `mysql` tidak ada di PATH (umum pada Laragon), MySQL tetap dapat memakai dari menu Laragon/phpMyAdmin; konfigurasi koneksi hanya bergantung pada host/port/username di `.env`.
