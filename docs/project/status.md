# Status Proyek

Satu-satunya sumber kebenaran status implementasi. Diperbarui berdasarkan inspeksi source code (manifest, route, model, migration, direktori `app/` dan `finance-frontend/`). Terakhir diverifikasi: 19 Desember 2026.

> Semua fitur periode uang saku, alokasi kategori, transaksi, dan sisa aman per hari adalah **rencana (planned)**, belum ada di source code.

## Ringkasan

| Area | Status |
|---|---|
| Fondasi monorepo | Tersedia — `finance-frontend/` (Next.js) & `finance-backend/` (Laravel) dalam satu repo |
| Autentikasi | **Terbatas** — hanya endpoint `GET /api/user` dengan middleware `auth:sanctum`; register/login/logout belum ada |
| Fitur mahasiswa (periode, kategori, transaksi, budget, sisa aman) | **Belum diimplementasikan** |
| Dashboard & laporan | **Belum diimplementasikan** |
| Frontend halaman produk | **Belum diimplementasikan** — hanya halaman landing bawaan Next.js |

## Detail per Area

### Frontend (`finance-frontend/`)

| Item | Status | Bukti |
|---|---|---|
| Next.js 16.5.3 App Router, React 19.3.1, TS strict, Tailwind v4 | Ada | `package.json`, `tsconfig.json`, `next.config.ts` |
| Root layout & halaman landing bawaan | Ada | `app/layout.tsx`, `app/page.tsx`, `app/globals.css` |
| Halaman login/register/dashboard/transaksi/kategori/profil | Belum ada | Tidak ada file di `app/` selain landing |
| Komponen UI (Neo-Brutalism) | Belum ada | Tidak ada direktori `components/` |
| Service API (Axios) | Belum ada | Tidak ada direktori `services/` atau `lib/` |
| Hook custom | Belum ada | Tidak ada direktori `hooks/` |
| `axios`, `lucide-react`, `recharts` | Terpasang, belum dipakai | `package.json`; nol impor di source |
| Test frontend | Belum ada | Hanya skrip `lint` |

### Backend (`finance-backend/`)

| Item | Status | Bukti |
|---|---|---|
| Laravel ^13.17, PHP ^8.3, Sanctum ^4.0 | Ada | `composer.json`, `config/sanctum.php` |
| Route `GET /api/user` (`auth:sanctum`) | Ada | `routes/api.php` |
| Route web `GET /` | Ada | `routes/web.php` |
| Model `User` | Ada | `app/Models/User.php` |
| Base `Controller` | Ada (kosong) | `app/Http/Controllers/Controller.php` |
| Endpoint auth (register/login/logout) | Belum ada | Tidak ada di `routes/api.php` |
| Model/migration `Category`, `Transaction`, `Period`, `Budget` | Belum ada | Tidak ada di `app/Models/` dan `database/migrations/` |
| Test backend | Contoh bawaan saja | `tests/Feature/ExampleTest.php`, `tests/Unit/ExampleTest.php` |

### Database & API

| Item | Status | Bukti |
|---|---|---|
| Tabel bawaan Laravel (users, sessions, personal_access_tokens, cache, jobs, dll.) | Ada (migration) | `database/migrations/` |
| Tabel `periods`, `categories`, `transactions`, `budgets` | Belum ada | Tidak ada migration |
| Endpoint keuangan (`/api/periods*`, `/api/categories*`, `/api/transactions*`, `/api/budgets*`) | Belum ada | Tidak ada di `routes/api.php` |
| OpenAPI 3.1 | Ada (hanya `GET /api/user`) | `docs/api/openapi.yaml` |
| `.env` backend, `.env.local` frontend | Ada di lokal (nilai tidak didokumentasikan) | ter-ignore; kunci `DB_*`, `NEXT_PUBLIC_API_URL` |

## Yang Belum Ada / Keterbatasan Diketahui

- Endpoint autentikasi lengkap (register, login, logout) belum ada
- Tabel database untuk periode, kategori, transaksi, budget belum ada
- Endpoint dan halaman keuangan belum ada
- Sisa aman per hari dan peringatan anggaran belum ada
- Verifikasi email dan reset kata sandi belum ada
- Belum ada konfigurasi deployment/CI (Dockerfile, GitHub Actions)
- Pengujian browser otomatis (Playwright/Cypress) belum ada

## Ketidaksesuaian Spesifikasi Awal vs Source Code

| Spesifikasi Awal | Kondisi Aktual |
|---|---|
| Fitur keuangan lengkap untuk mahasiswa | Baru scaffold; fitur produk belum dibangun |
| "Recharts / Chart.js" untuk grafik | Hanya Recharts terpasang, belum dipakai; Chart.js tidak ada |
| Database MySQL `finance_db` | Target proyek; template `.env.example` bawaan masih memakai SQLite |
| Monorepo terdekopling | Tersedia sebagai struktur folder, keduanya dalam satu repo |
