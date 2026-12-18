# Personal Finance Management

Website manajemen keuangan pribadi untuk membantu pengguna mengelola pemasukan (income), pengeluaran (expense), kategori transaksi, saldo, dan laporan keuangan melalui dashboard interaktif.

## Deskripsi Singkat

Aplikasi manajemen keuangan pribadi berbasis full-stack decoupled monorepo. Frontend dibangun dengan Next.js (App Router) dan backend dengan Laravel REST API. Komunikasi antar lapisan melalui HTTP REST API dengan autentikasi Bearer Token menggunakan Laravel Sanctum.

> **Catatan Penting:** Implementasi saat ini masih dalam tahap inisialisasi (boilerplate). Backend hanya menyediakan endpoint autentikasi dasar (`GET /user` dengan middleware `auth:sanctum`) dan frontend hanya menampilkan halaman landing default Next.js. Fitur manajemen keuangan (transaksi, kategori, dashboard, dll.) belum diimplementasikan. Lihat [docs/PROJECT_STATUS.md](./docs/PROJECT_STATUS.md) untuk detail status implementasi.

## Fitur Utama

- Autentikasi pengguna (registrasi, login, logout) — *backend only, endpoint terbatas*
- Manajemen profil pengguna — *terbatas pada endpoint `/user`*
- Manajemen pemasukan dan pengeluaran — *belum diimplementasikan*
- Manajemen kategori transaksi — *belum diimplementasikan*
- Dashboard dan laporan keuangan — *belum diimplementasikan*

## Technology Stack

| Layer | Teknologi | Versi |
|-------|-----------|-------|
| Frontend | Next.js (App Router) | 16.5.3 |
| Frontend | React | 19.3.1 |
| Frontend | TypeScript | ^5 |
| Frontend | Tailwind CSS | 4.3.3 |
| Frontend | Axios | ^1.22.0 |
| Frontend | Lucide React | ^1.94.0 |
| Frontend | Recharts | ^3.11.3 |
| Backend | Laravel Framework | ^13.17 |
| Backend | PHP | 8.3 |
| Backend | Laravel Sanctum | ^4.0 |
| Database | MySQL | `finance_db` (dikonfigurasi, belum dibuat) |
| Cache/Queue | SQLite (default dev) | — |

## Arsitektur Singkat

Proyek menggunakan arsitektur **Full-Stack Decoupled Monorepo**:

- `finance-frontend/` — Next.js App Router, berjalan di `http://localhost:3000`
- `finance-backend/` — Laravel REST API, berjalan di `http://localhost:8000`
- Komunikasi melalui HTTP REST API (JSON), autentikasi Bearer Token via Laravel Sanctum
- CORS dikonfigurasi untuk mengizinkan akses dari `http://localhost:3000`

## Struktur Monorepo

```text
web-finance/
├── finance-frontend/    # Next.js Frontend (App Router)
├── finance-backend/     # Laravel REST API Backend
├── docs/                # Dokumentasi proyek
├── README.md            # Dokumentasi utama (file ini)
├── AGENTS.md            # Panduan agent AI proyek
└── skills-lock.json     # Konfigurasi skills
```

## Prasyarat Instalasi

Sebelum menjalankan proyek, pastikan perangkat lunak berikut terinstal:

- **PHP** 8.3+
- **Composer** (dependency manager PHP)
- **Node.js** 20+ dan **npm** (atau yarn/pnpm/bun)
- **MySQL** (untuk database production/development, contoh: Laragon di Windows)

## Cara Menjalankan

### Backend (Laravel)

Dari direktori `finance-backend/`:

```bash
# 1. Instal dependency PHP
composer install

# 2. Salin contoh environment (jika .env.example tersedia)
cp .env.example .env
# atau buat file .env secara manual

# 3. Generate application key
php artisan key:generate

# 4. Konfigurasi database di file .env (DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD)

# 5. Jalankan migration
php artisan migrate

# 6. Jalankan development server
php artisan serve
```

Backend akan berjalan di `http://localhost:8000`.

### Frontend (Next.js)

Dari direktori `finance-frontend/`:

```bash
# 1. Instal dependency Node.js
npm install

# 2. Buat file .env.local jika diperlukan
# (tidak ada .env.example, buat sesuai kebutuhan)

# 3. Jalankan development server
npm run dev
```

Frontend akan berjalan di `http://localhost:3000`.

### Verifikasi Koneksi

1. Pastikan backend berjalan di `http://localhost:8000`
2. Pastikan frontend berjalan di `http://localhost:3000`
3. Buka `http://localhost:3000` di browser
4. Coba akses endpoint backend: `http://localhost:8000/api/user` (memerlukan autentikasi)

## Konfigurasi Database

Nama database yang ditargetkan: `finance_db`

Konfigurasi database ada di `finance-backend/config/database.php` dan diatur melalui environment variable di file `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=finance_db
DB_USERNAME=root
DB_PASSWORD=
```

> Default Laravel menggunakan SQLite (`database/database.sqlite`) untuk development. Ubah ke MySQL melalui `.env` jika diperlukan.

## Environment Variables yang Diperlukan

### Backend (`.env` di `finance-backend/`)

| Variabel | Deskripsi | Contoh |
|----------|-----------|--------|
| `APP_NAME` | Nama aplikasi | `Personal Finance` |
| `APP_ENV` | Environment | `local` |
| `APP_DEBUG` | Debug mode | `true` |
| `APP_URL` | URL aplikasi | `http://localhost:8000` |
| `DB_CONNECTION` | Driver database | `mysql` |
| `DB_HOST` | Host database | `127.0.0.1` |
| `DB_PORT` | Port database | `3306` |
| `DB_DATABASE` | Nama database | `finance_db` |
| `DB_USERNAME` | Username database | `root` |
| `DB_PASSWORD` | Password database | *(kosong untuk dev lokal)* |
| `SANCTUM_STATEFUL_DOMAINS` | Domain stateful Sanctum | `localhost,localhost:3000` |
| `FRONTEND_URL` | URL frontend | `http://localhost:3000` |

### Frontend (`.env.local` di `finance-frontend/`)

| Variabel | Deskripsi | Contoh |
|----------|-----------|--------|
| `NEXT_PUBLIC_API_URL` | URL backend API | `http://localhost:8000/api` |

## Navigasi Dokumentasi

| Dokumen | Deskripsi |
|---------|-----------|
| [docs/README.md](./docs/README.md) | Panduan navigasi dokumentasi |
| [docs/PROJECT_OVERVIEW.md](./docs/PROJECT_OVERVIEW.md) | Latar belakang, tujuan, dan ruang lingkup proyek |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Arsitektur sistem dan diagram |
| [docs/DATABASE.md](./docs/DATABASE.md) | Struktur database MySQL dan ERD |
| [docs/API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) | Referensi REST API |
| [docs/AUTHENTICATION.md](./docs/AUTHENTICATION.md) | Mekanisme autentikasi dan Sanctum |
| [docs/FRONTEND_GUIDE.md](./docs/FRONTEND_GUIDE.md) | Panduan pengembangan frontend |
| [docs/BACKEND_GUIDE.md](./docs/BACKEND_GUIDE.md) | Panduan pengembangan backend |
| [docs/INSTALLATION.md](./docs/INSTALLATION.md) | Panduan instalasi lengkap |
| [docs/DEVELOPMENT_GUIDE.md](./docs/DEVELOPMENT_GUIDE.md) | Panduan pengembangan dan pemeliharaan |
| [docs/FEATURES.md](./docs/FEATURES.md) | Daftar fitur dan status implementasi |
| [docs/SECURITY.md](./docs/SECURITY.md) | Dokumentasi keamanan |
| [docs/PROJECT_STATUS.md](./docs/PROJECT_STATUS.md) | Status pengembangan proyek |
| [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) | Pemecahan masalah umum |

## Status Pengembangan

Proyek masih dalam tahap **inisialisasi / boilerplate**. Fitur manajemen keuangan inti belum diimplementasikan. Lihat [docs/PROJECT_STATUS.md](./docs/PROJECT_STATUS.md) untuk detail lengkap.

## Lisensi

Proyek ini dikembangkan untuk keperluan pengelolaan keuangan pribadi dan dokumentasi akademik.