# PERSONAL FINANCE MANAGEMENT

<div style="border: 6px solid #000000; background: #ffffff; padding: 1.5rem; margin: 1rem 0; box-shadow: 8px 8px 0px #000000; font-family: 'Courier New', Courier, monospace;">

Aplikasi web manajemen keuangan pribadi untuk mencatat pemasukan dan pengeluaran, mengelola kategori transaksi, memantau saldo, dan melihat laporan keuangan melalui dashboard interaktif.

<p style="margin-top: 1rem; color: #ff0000; font-weight: 900; text-transform: uppercase; border: 3px solid #ff0000; padding: 0.5rem; display: inline-block;">
STATUS: FASE 1 SELESAI — FONDASI AUTENTIKASI BERJALAN; FITUR KEUANGAN BELUM DIIMPLEMENTASIKAN
</p>

<p style="margin-top: 1rem; font-size: 0.9rem;">
Backend Laravel menyediakan API register, login, logout, dan profil pengguna (Sanctum, token kedaluwarsa, rate limit). Frontend Next.js bergaya Neo-Brutalism menyediakan halaman <code>/login</code>, <code>/register</code>, dan <code>/dashboard</code> terproteksi melalui BFF cookie <code>HttpOnly</code>. Detailnya di <a href="./docs/project/status.md">docs/project/status.md</a>.
</p>

</div>

## Fitur Utama (Rencana Produk)

| Fitur | Status |
|---|---|
| Autentikasi pengguna (Sanctum Bearer Token + BFF cookie HttpOnly) | **Terimplementasi (Fase 1)** — register, login, logout, profil, rate limit |
| Dashboard terproteksi | **Kerangka tersedia** — profil pengguna nyata + roadmap fitur; ringkasan keuangan belum ada |
| Manajemen pemasukan &amp; pengeluaran | Belum diimplementasikan |
| Manajemen kategori transaksi | Belum diimplementasikan |
| Grafik keuangan bulanan | Belum diimplementasikan |
| Anggaran (budgeting) &amp; ekspor laporan | Belum diimplementasikan |

## Teknologi

| Layer | Teknologi | Versi (`package.json`/`composer.json`) |
|---|---|---|
| Frontend | Next.js (App Router), React, TypeScript | Next.js 16.5.3, React 19.3.1, TS ^5 |
| Styling | Tailwind CSS + design system Neo-Brutalism | 4.3.3 |
| Backend | Laravel, PHP | ^13.17, ^8.3 |
| Auth API | Laravel Sanctum | ^4.0 |
| Database | MySQL (`finance_db`), SQLite untuk template development | — |
| Library frontend | Axios, Lucide React (terpakai); Recharts (terpasang, belum dipakai) | ^1.22.0, ^1.94.0, ^3.11.3 |

## Arsitektur Singkat

Monorepo terdekopling (decoupled monorepo): `finance-frontend/` (Next.js, port 3000) berkomunikasi dengan `finance-backend/` (Laravel REST API, port 8000). Browser hanya memanggil BFF same-origin `/api/auth/*`; token Sanctum disimpan server Next.js di cookie `HttpOnly` dan dikirim server-ke-server sebagai Bearer Token. Penjelasan lengkap: [docs/architecture/overview.md](./docs/architecture/overview.md).

```mermaid
flowchart LR
    U[Pengguna] --> FE[Frontend Next.js :3000<br/>UI + BFF /api/auth/*]
    FE -->|"REST API + Bearer Token<br/>server-ke-server"| BE[Backend Laravel :8000]
    BE --> DB[(MySQL<br/>finance_db)]
```

## Struktur Repository

```text
web-finance/
├── finance-frontend/   # Next.js App Router + BFF /api/auth/*
├── finance-backend/    # Laravel REST API
├── docs/               # Dokumentasi (Diátaxis)
├── README.md
├── CONTRIBUTING.md
├── CHANGELOG.md
└── SECURITY.md
```

## Prasyarat

PHP 8.3+, Composer, Node.js 22.18+ (disarankan 24 LTS atau lebih baru), dan MySQL (mis. Laragon di Windows). Detail: [docs/getting-started/prerequisites.md](./docs/getting-started/prerequisites.md).

## Quick Start

Backend (dari `finance-backend/`):

```bash
composer install
cp .env.example .env        # sesuaikan DB_* untuk MySQL, FRONTEND_URL, SANCTUM_EXPIRATION
php artisan key:generate
php artisan migrate
php artisan serve           # http://localhost:8000
```

Frontend (dari `finance-frontend/`):

```bash
npm install
cp .env.example .env.local  # API_BASE_URL=http://127.0.0.1:8000/api
npm run dev                 # http://localhost:3000
```

Buka `http://localhost:3000` lalu daftar di `/register`. Panduan lengkap: [docs/getting-started/installation.md](./docs/getting-started/installation.md) dan [environment-setup.md](./docs/getting-started/environment-setup.md).

## Environment

Variabel utama backend: `APP_NAME`, `APP_ENV`, `APP_DEBUG`, `APP_URL`, `APP_KEY`, `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `FRONTEND_URL`, `SANCTUM_EXPIRATION`. Frontend: `API_BASE_URL` (server-side, bukan `NEXT_PUBLIC_*`). Daftar lengkap di [docs/operations/configuration.md](./docs/operations/configuration.md). Jangan pernah meng-commit berkas `.env`/`.env.local`.

## Database

Database target: MySQL `finance_db` (dibuat manual). Template `.env.example` bawaan Laravel memakai SQLite, jadi ubah `DB_CONNECTION=mysql` dan `DB_*` di `.env` sebelum migration. Skema aktual (9 tabel bawaan Laravel): [docs/database/schema.md](./docs/database/schema.md).

## Perintah Pengembangan

| Aplikasi | Perintah | Fungsi |
|---|---|---|
| Frontend | `npm run dev` / `npm run build` / `npm run start` | Dev server, build, production server |
| Frontend | `npm run lint` / `npm run typecheck` / `npm test` | ESLint, cek TypeScript, unit test Node |
| Backend | `php artisan serve` / `php artisan migrate` / `php artisan test` | Dev server, migration, test PHPUnit |

## Pengujian

Backend: `php artisan test` (PHPUnit, SQLite `:memory:`) — 23 test, 141 assertion mencakup registrasi, login, logout, profil, kedaluwarsa token, dan rate limit. Frontend: `npm test` (Node test runner bawaan, 22 test) mencakup validasi, normalisasi error, dan helper auth/BFF; ditambah `npm run lint`, `npm run typecheck`, dan `npm run build`. Belum ada suite browser otomatis. Lihat [docs/development/testing.md](./docs/development/testing.md).

## Dokumentasi

Indeks lengkap per kategori Diátaxis: [docs/README.md](./docs/README.md).

Portal dokumentasi dengan desain UI Brutalisme: [docs/index.html](./docs/index.html) (halaman web mentah, kontras tinggi, border tebal).

- Tutorial: [getting-started](./docs/getting-started/introduction.md)
- How-to: [development](./docs/development/workflow.md), [operations](./docs/operations/troubleshooting.md)
- Referensi teknis: [api](./docs/api/README.md) (`openapi.yaml`), [database](./docs/database/data-dictionary.md)
- Penjelasan: [architecture](./docs/architecture/overview.md), [security](./docs/security/security-overview.md)

## Kontribusi

Baca [CONTRIBUTING.md](./CONTRIBUTING.md) untuk standar branch, commit, dan pull request.

## Pelaporan Keamanan

Jangan laporkan kerentanan melalui issue publik. Ikuti [SECURITY.md](./SECURITY.md).

## Lisensi

Belum ada berkas `LICENSE` di repository ini. Seluruh hak dilindungi kecuali dinyatakan lain oleh pemilik proyek.
