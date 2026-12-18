# Installation — Personal Finance Management

Panduan instalasi langkah demi langkah untuk developer yang ingin menjalankan proyek Personal Finance Management di komputer lokal.

## Prasyarat Software

Sebelum memulai, pastikan perangkat lunak berikut terinstal:

| Perangkat Lunak | Versi Minimum | Keterangan |
|-----------------|---------------|------------|
| PHP | 8.3+ | Backend Laravel |
| Composer | Latest | Dependency manager PHP |
| Node.js | 20+ | Frontend Next.js |
| npm / yarn / pnpm / bun | Latest | Package manager Node.js |
| MySQL | 8.0+ | Database (contoh: Laragon di Windows) |
| Git | Latest | Version control (opsional) |

> Catatan: Spesifikasi awal menyebutkan Laragon sebagai lokal development environment untuk MySQL di Windows.

## Langkah Instalasi

Semua perintah dijalankan dari direktori yang sesuai. Pastikan Anda berada di direktori yang benar sebelum menjalankan perintah.

### Langkah 1: Clone Repository (jika menggunakan Git)

Dari direktori root `web-finance/`:

```bash
# Jika belum memiliki repository
git clone <repository-url> web-finance
cd web-finance
```

Jika sudah memiliki repository, pastikan Anda berada di root `web-finance/`.

---

### Langkah 2: Instalasi Dependency Backend (Laravel)

Dari direktori `finance-backend/`:

```bash
cd finance-backend

# Instal dependency PHP via Composer
composer install
```

Tunggu hingga proses selesai. Composer akan mengundang dependency yang terdaftar di `composer.json`.

---

### Langkah 3: Instalasi Dependency Frontend (Next.js)

Dari direktori `finance-frontend/`:

```bash
cd finance-frontend

# Instal dependency Node.js via npm
npm install
```

Atau menggunakan yarn/pnpm/bun:

```bash
yarn install
# atau
pnpm install
# atau
bun install
```

---

### Langkah 4: Pembuatan Database MySQL

Pastikan MySQL server berjalan (misalnya melalui Laragon di Windows).

1. Buka MySQL client (misalnya phpMyAdmin, MySQL Workbench, atau command line)
2. Buat database baru:

```sql
CREATE DATABASE finance_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. Catat kredensial database (host, port, username, password) untuk digunakan di langkah berikutnya.

---

### Langkah 5: Konfigurasi Environment Backend

Dari direktori `finance-backend/`:

1. Buat file `.env` (tidak ada file `.env.example` di repository):

```bash
# Buat file .env secara manual
# Atau jika ada .env.example:
cp .env.example .env
```

2. Edit file `.env` dan sesuaikan dengan konfigurasi Anda:

```env
APP_NAME="Personal Finance"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

APP_TIMEZONE=UTC

LOG_CHANNEL=stack
LOG_DEPRECATIONS_CHANNEL=null
LOG_LEVEL=debug

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=finance_db
DB_USERNAME=root
DB_PASSWORD=

BROADCAST_DRIVER=log
CACHE_DRIVER=database
FILESYSTEM_DISK=local
QUEUE_CONNECTION=database
SESSION_DRIVER=database
SESSION_LIFETIME=120

MEMCACHED_HOST=127.0.0.1

REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379

MAIL_MAILER=log
MAIL_HOST=127.0.0.1
MAIL_PORT=2525
MAIL_USERNAME=null
MAIL_PASSWORD=null
MAIL_ENCRYPTION=null
MAIL_FROM_ADDRESS="hello@example.com"
MAIL_FROM_NAME="${APP_NAME}"

AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=
AWS_URL=

SANCTUM_STATEFUL_DOMAINS=localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1
```

> **Peringatan:** Jangan menampilkan atau membagikan nilai `APP_KEY`, `DB_PASSWORD`, atau kredensial sensitif lainnya.

---

### Langkah 6: Generate Application Key

Dari direktori `finance-backend/`:

```bash
php artisan key:generate
```

Command ini akan menghasilkan `APP_KEY` secara otomatis dan menulisnya ke file `.env`.

---

### Langkah 7: Jalankan Migration

Dari direktori `finance-backend/`:

```bash
php artisan migrate
```

Migration akan membuat tabel-tabel berikut di database `finance_db`:

- `users`
- `password_reset_tokens`
- `sessions`
- `personal_access_tokens`
- `cache`
- `cache_locks`
- `jobs`
- `job_batches`
- `failed_jobs`

> Catatan: Tidak ada migration untuk tabel `categories`, `transactions`, atau `budgets` karena fitur tersebut belum diimplementasikan.

---

### Langkah 8: Menjalankan Backend

Dari direktori `finance-backend/`:

```bash
php artisan serve
```

Backend akan berjalan di: `http://localhost:8000`

Untuk menggunakan port berbeda:

```bash
php artisan serve --port=8001
```

---

### Langkah 9: Menjalankan Frontend

Dari direktori `finance-frontend/`:

```bash
npm run dev
```

Frontend akan berjalan di: `http://localhost:3000`

Untuk menggunakan port berbeda, edit `package.json` atau gunakan:

```bash
npm run dev -- -p 3001
```

---

### Langkah 10: Verifikasi Koneksi Frontend dan Backend

1. Pastikan backend berjalan di `http://localhost:8000`
2. Pastikan frontend berjalan di `http://localhost:3000`
3. Buka browser dan akses `http://localhost:3000`
4. Akses endpoint backend untuk verifikasi:

```bash
# Tanpa autentikasi (harus mengembalikan 401)
curl -i http://localhost:8000/api/user

# Dengan autentikasi (perlukan token yang valid)
curl -i http://localhost:8000/api/user \
  -H "Authorization: Bearer <token>"
```

5. Jika halaman frontend muncul dan endpoint backend merespons, instalasi berhasil.

## Ringkasan Lokasi Direktori untuk Perintah

| Direktori | Tujuan | Contoh Command |
|-----------|--------|----------------|
| `web-finance/` | Root monorepo | `cd web-finance` |
| `web-finance/finance-backend/` | Backend Laravel | `composer install`, `php artisan serve` |
| `web-finance/finance-frontend/` | Frontend Next.js | `npm install`, `npm run dev` |

## Troubleshooting Instalasi

Lihat [docs/TROUBLESHOOTING.md](./TROUBLESHOOTING.md) untuk solusi masalah umum selama instalasi.

## Perbedaan dengan Spesifikasi Awal

| Item | Spesifikasi Awal | Kondisi Aktual |
|------|-----------------|----------------|
| File `.env.example` | Tersedia | **Tidak ditemukan** di `finance-backend/` |
| Database | MySQL `finance_db` | Konfigurasi tersedia, default Laravel SQLite |
| Migration lengkap | Semua tabel fitur keuangan | Hanya tabel default Laravel |
| Backend running | `http://localhost:8000` | ✅ Sesuai |
| Frontend running | `http://localhost:3000` | ✅ Sesuai |