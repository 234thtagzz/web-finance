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
```

Catatan penting:

- Template `.env.example` bawaan Laravel memakai `DB_CONNECTION=sqlite` dan tidak memuat `DB_HOST`/`DB_PORT`/`DB_DATABASE`/`DB_USERNAME`/`DB_PASSWORD`. Tambahkan kelimanya secara manual untuk MySQL.
- `APP_KEY` diisi otomatis oleh `php artisan key:generate` — jangan diisi manual dan jangan pernah dibagikan.
- Kredensial di atas adalah contoh placeholder; nilai nyata hanya di komputer lokal developer.

## Frontend — `finance-frontend/.env.local`

Variabel terdaftar yang dipakai frontend:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Awalan `NEXT_PUBLIC_` membuat variabel ini terekspos ke browser — jangan pernah menaruh secret di variabel `NEXT_PUBLIC_*`.

## Variabel Terkait Sanctum/CORS (Opsional)

- `SANCTUM_STATEFUL_DOMAINS` — default di `config/sanctum.php` sudah mencakup `localhost:3000`; ubah hanya bila domain berubah.
- `SANCTUM_TOKEN_PREFIX` — default kosong.

## Aturan Keamanan

- `.env` dan `.env.local` ter-ignore oleh Git (`.gitignore` per aplikasi) — jangan paksa commit.
- Dokumentasikan nama variabel, bukan nilainya (praktik yang dipakai di seluruh dokumentasi ini).
