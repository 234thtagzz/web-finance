# Project Status — Personal Finance Management

Dokumen ini mencatat status pengembangan proyek berdasarkan hasil inspeksi terhadap source code aktual di repository `web-finance`. Status ditetapkan berdasarkan bukti implementasi yang ada, bukan berdasarkan spekulasi atau spesifikasi awal.

## Kategori Status

| Kategori | Keterangan |
|----------|------------|
| **Completed** | Fitur telah diimplementasikan dan terlihat dalam source code |
| **In Progress** | Fitur sedang dikembangkan (ada kode parsial) |
| **Planned** | Fitur direncanakan dalam spesifikasi awal tetapi belum ada kode |
| **Not Implemented** | Fitur tidak ada sama sekali dalam source code |

## Status per Layer

### Frontend (Next.js)

| Fitur | Status | Bukti di Source Code |
|-------|--------|---------------------|
| App Router | Completed | `app/layout.tsx`, `app/page.tsx`, `app/globals.css` |
| Landing Page Default | Completed | `app/page.tsx` menampilkan halaman default Next.js |
| Halaman Login | Not Implemented | Tidak ada file di `app/` untuk login |
| Halaman Register | Not Implemented | Tidak ada file di `app/` untuk register |
| Halaman Dashboard | Not Implemented | Tidak ada file di `app/` untuk dashboard |
| Halaman Transaksi | Not Implemented | Tidak ada file di `app/` untuk transaksi |
| Halaman Kategori | Not Implemented | Tidak ada file di `app/` untuk kategori |
| Komponen UI | Not Implemented | Tidak ada folder `components/` |
| Service API (Axios) | Not Implemented | Tidak ada file di `services/` atau `lib/` |
| Custom Hooks | Not Implemented | Tidak ada folder `hooks/` |
| State Management | Not Implemented | Tidak ada library state management |
| Form Validation | Not Implemented | Tidak ada library validasi |
| Charts (Recharts) | Installed but Not Used | `recharts` ada di `package.json` tetapi tidak digunakan |
| Lucide React Icons | Installed but Not Used | `lucide-react` ada di `package.json` tetapi tidak digunakan |
| TypeScript | Completed | `tsconfig.json` tersedia, file `.tsx` menggunakan TypeScript |
| Tailwind CSS | Completed | `tailwindcss` 4.3.3 diinstal, `globals.css` mengimpor Tailwind |

### Backend (Laravel)

| Fitur | Status | Bukti di Source Code |
|-------|--------|---------------------|
| Laravel Framework | Completed | `composer.json` mendeklarasikan `laravel/framework: ^13.17` |
| PHP 8.3 | Completed | `composer.json` mendeklarasikan `php: ^8.3` |
| Laravel Sanctum | Completed | `composer.json` mendeklarasikan `laravel/sanctum: ^4.0`, `config/sanctum.php` tersedia |
| Route API (`GET /api/user`) | Completed | `routes/api.php` mendefinisikan route ini dengan middleware `auth:sanctum` |
| Route Web (`GET /`) | Completed | `routes/web.php` mengembalikan view `welcome` |
| Model User | Completed | `app/Models/User.php` tersedia |
| Controller Base | Completed | `app/Http/Controllers/Controller.php` tersedia (kosong) |
| Controller Transaksi | Not Implemented | Tidak ada file controller untuk transaksi |
| Controller Kategori | Not Implemented | Tidak ada file controller untuk kategori |
| Form Request | Not Implemented | Tidak ada folder `app/Http/Requests/` |
| API Resource | Not Implemented | Tidak ada folder `app/Http/Resources/` |
| Middleware Kustom | Not Implemented | Tidak ada middleware kustom di `app/Http/Middleware/` |
| CORS Configuration | Completed | `config/cors.php` tersedia, mengizinkan `http://localhost:3000` |
| Auth Configuration | Completed | `config/auth.php` tersedia |
| Session Configuration | Completed | `config/session.php` tersedia |

### Database (MySQL)

| Tabel | Status | Bukti di Source Code |
|-------|--------|---------------------|
| `users` | Completed | Migration `0001_01_01_000000_create_users_table.php` |
| `password_reset_tokens` | Completed | Migration `0001_01_01_000000_create_users_table.php` |
| `sessions` | Completed | Migration `0001_01_01_000000_create_users_table.php` |
| `personal_access_tokens` | Completed | Migration `2026_12_18_055314_create_personal_access_tokens_table.php` |
| `cache` | Completed | Migration `0001_01_01_000001_create_cache_table.php` |
| `cache_locks` | Completed | Migration `0001_01_01_000001_create_cache_table.php` |
| `jobs` | Completed | Migration `0001_01_01_000002_create_jobs_table.php` |
| `job_batches` | Completed | Migration `0001_01_01_000002_create_jobs_table.php` |
| `failed_jobs` | Completed | Migration `0001_01_01_000002_create_jobs_table.php` |
| `categories` | Not Implemented | Tidak ada migration |
| `transactions` | Not Implemented | Tidak ada migration |
| `budgets` | Not Implemented | Tidak ada migration |

### Authentication

| Fitur | Status | Bukti di Source Code |
|-------|--------|---------------------|
| Konfigurasi Sanctum | Completed | `config/sanctum.php` tersedia |
| Middleware `auth:sanctum` | Completed | Digunakan di `routes/api.php` |
| Endpoint `/api/user` | Completed | Tersedia di `routes/api.php` |
| Endpoint `/api/register` | Not Implemented | Tidak ada di `routes/api.php` |
| Endpoint `/api/login` | Not Implemented | Tidak ada di `routes/api.php` |
| Endpoint `/api/logout` | Not Implemented | Tidak ada di `routes/api.php` |
| Penyimpanan Token di Frontend | Not Implemented | Tidak ada kode frontend untuk menyimpan token |

### API

| Endpoint | Method | Status | File |
|----------|--------|--------|------|
| `/api/user` | GET | Completed | `routes/api.php` |
| `/api/register` | POST | Not Implemented | Tidak ada |
| `/api/login` | POST | Not Implemented | Tidak ada |
| `/api/logout` | POST | Not Implemented | Tidak ada |
| `/api/categories` | GET/POST/PUT/DELETE | Not Implemented | Tidak ada |
| `/api/transactions` | GET/POST/PUT/DELETE | Not Implemented | Tidak ada |
| `/api/dashboard/*` | GET | Not Implemented | Tidak ada |
| `/api/budgets/*` | GET/POST | Not Implemented | Tidak ada |

### Fitur Aplikasi

| Fitur | Status | Keterangan |
|-------|--------|------------|
| Registrasi pengguna | Not Implemented | Tidak ada endpoint atau halaman |
| Login pengguna | Not Implemented | Tidak ada endpoint atau halaman |
| Logout pengguna | Not Implemented | Tidak ada endpoint atau halaman |
| Profil pengguna | Partial | Endpoint `GET /api/user` tersedia, tapi tidak ada halaman frontend |
| Catat pemasukan | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Catat pengeluaran | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Edit transaksi | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Hapus transaksi | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Daftar transaksi | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Buat kategori | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Edit kategori | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Hapus kategori | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Daftar kategori | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Dashboard saldo | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Grafik bulanan | Not Implemented | Recharts diinstal tapi tidak digunakan |
| Pengaturan anggaran | Not Implemented | Tidak ada endpoint, tabel, atau halaman |
| Ekspor laporan | Not Implemented | Tidak ada endpoint atau halaman |

## Ringkasan Statistik

| Kategori | Jumlah |
|----------|--------|
| Completed | ~15 item (boilerplate dasar Laravel + Next.js) |
| In Progress | 0 item |
| Planned | 0 item (tidak ada fitur yang ditandai sebagai planned dalam source code) |
| Not Implemented | ~30 item (semua fitur manajemen keuangan inti) |

## Perbedaan Spesifikasi Awal vs Implementasi Aktual

| Aspek | Spesifikasi Awal | Implementasi Aktual | Selisih |
|-------|-----------------|---------------------|---------|
| Fitur autentikasi lengkap | Register, login, logout | Hanya `GET /api/user` | Login/register/logout belum ada |
| Dashboard interaktiv | Saldo, grafik, laporan | Tidak ada | Belum diimplementasikan |
| Manajemen transaksi | CRUD pemasukan/pengeluaran | Tidak ada | Belum diimplementasikan |
| Manajemen kategori | CRUD kategori | Tidak ada | Belum diimplementasikan |
| Tabel database keuangan | transactions, categories, budgets | Tidak ada | Belum ada migration |
| Frontend service API | Axios service | Tidak ada | Belum diimplementasikan |
| Komponen UI finance | Form, tabel, card | Tidak ada | Belum diimplementasikan |
| Database | MySQL `finance_db` | Konfigurasi tersedia, default SQLite | File `.env` tidak ada |

## Item yang Perlu Dikerjakan (Prioritas Tinggi)

1. Buat file `.env` di `finance-backend/` dengan konfigurasi database
2. Implementasi endpoint autentikasi (`/api/register`, `/api/login`, `/api/logout`)
3. Buat migration dan model untuk `categories` dan `transactions`
4. Buat controller dan route API untuk transaksi dan kategori
5. Buat halaman frontend untuk login, dashboard, transaksi, dan kategori
6. Buat service API (Axios) di frontend
7. Implementasi validasi input melalui Form Request
8. Implementasi API Resource untuk respons JSON konsisten

## File yang Terlibat dalam Status Ini

- `finance-backend/routes/api.php` — Hanya `GET /api/user`
- `finance-backend/routes/web.php` — Hanya `GET /`
- `finance-backend/app/Models/User.php` — Hanya model User
- `finance-backend/database/migrations/` — Hanya migration default Laravel
- `finance-frontend/app/page.tsx` — Hanya landing default Next.js
- `finance-frontend/app/layout.tsx` — Root layout
- `finance-frontend/app/globals.css` — Gaya global
- `finance-frontend/package.json` — Dependency (axios, lucide-react, recharts tersedia tapi tidak digunakan)