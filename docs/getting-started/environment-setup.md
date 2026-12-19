# Setup Environment

## Backend — `finance-backend/.env`

Templat tersedia di `.env.example`. Isi yang wajib disesuaikan untuk proyek ini:

```env
APP_NAME="Personal Finance"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=finance_db
DB_USERNAME=root
DB_PASSWORD=<password-lokal-anda>

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database

FRONTEND_URL=http://localhost:3000
SANCTUM_EXPIRATION=1440
```

Catatan penting:

- Template `.env.example` bawaan Laravel memakai `DB_CONNECTION=sqlite` dan tidak memuat `DB_HOST`/`DB_PORT`/`DB_DATABASE`/`DB_USERNAME`/`DB_PASSWORD`. Tambahkan kelimanya secara manual untuk MySQL.
- `FRONTEND_URL` mengatur `allowed_origins` CORS (`config/cors.php`); `SANCTUM_EXPIRATION` mengatur masa berlaku token Sanctum dalam menit (`config/sanctum.php`, default `1440` = 24 jam; nilai `<= 0` menonaktifkan kedaluwarsa).
- `APP_KEY` diisi otomatis oleh `php artisan key:generate` — jangan diisi manual dan jangan pernah dibagikan.
- Kredensial di atas adalah contoh placeholder; nilai nyata hanya di komputer lokal developer.

## Frontend — `finance-frontend/.env.local`

Variabel yang dipakai frontend (contoh tersedia di `.env.example`):

```env
API_BASE_URL=http://127.0.0.1:8000/api
```

- `API_BASE_URL` dibaca **hanya di server** (route handler BFF `/api/auth/*`, `/api/categories*`, `/api/transactions*`, `/api/budget-periods/**`, dan Server Component terproteksi) untuk memanggil Laravel. Variabel ini tidak memakai awalan `NEXT_PUBLIC_`, sehingga tidak terekspos ke browser. Gunakan `127.0.0.1` (bukan `localhost`) agar tidak bergantung pada resolusi IPv6 `localhost` saat `php artisan serve` hanya mendengarkan IPv4.
- Bila backend berjalan di port/host lain, sesuaikan nilainya. Jangan pernah menaruh secret di variabel `NEXT_PUBLIC_*`.

## Variabel Terkait Sanctum/CORS (Opsional)

- `SANCTUM_STATEFUL_DOMAINS` — default di `config/sanctum.php` sudah mencakup `localhost:3000`; ubah hanya bila domain berubah.
- `SANCTUM_TOKEN_PREFIX` — default kosong.
- `SANCTUM_EXPIRATION` — masa berlaku token dalam menit (default 1440).

## Aturan Keamanan

- `.env` dan `.env.local` ter-ignore oleh Git (`.gitignore` per aplikasi) — jangan paksa commit. `.env.example` frontend sengaja di-commit tanpa nilai rahasia.
- Dokumentasikan nama variabel, bukan nilainya (praktik yang dipakai di seluruh dokumentasi ini).
