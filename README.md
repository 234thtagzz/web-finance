# PERSONAL FINANCE MANAGEMENT

<div style="border: 6px solid #000000; background: #ffffff; padding: 1.5rem; margin: 1rem 0; box-shadow: 8px 8px 0px #000000; font-family: 'Courier New', Courier, monospace;">

Aplikasi web manajemen keuangan pribadi untuk mahasiswa: mencatat uang saku, mengalokasikan dana per kategori, dan melihat sisa aman per hari sampai jatah uang saku habis.

<p style="margin-top: 1rem; color: #ff0000; font-weight: 900; text-transform: uppercase; border: 3px solid #ff0000; padding: 0.5rem; display: inline-block;">
STATUS: TAHAP INISIALISASI (BOILERPLATE) — FITUR KEUANGAN UNTUK MAHASISWA BELUM DIIMPLEMENTASIKAN
</p>

<p style="margin-top: 1rem; font-size: 0.9rem;">
Backend Laravel saat ini hanya menyediakan satu endpoint API terproteksi (`GET /api/user`). Frontend Next.js masih menampilkan halaman landing bawaan. Fitur periode uang saku fleksibel, alokasi kategori, pencatatan transaksi, dan sisa aman per hari adalah **rencana produk**, belum ada di source code. Detailnya di [docs/project/status.md](./docs/project/status.md).
</p>

</div>

## Visi Produk (Mahasiswa & Uang Saku)

Proyek ini dirancang untuk membantu mahasiswa mengelola uang saku sehingga tidak habis sebelum masa jatah selesai:

| Fitur | Deskripsi | Status |
|---|---|---|
| Periode uang saku fleksibel | Tetapkan tanggal mulai dan tanggal akhir jatah uang saku (bukan selalu tanggal 1) | Direncanakan |
| Alokasi dana per kategori | Bagi uang saku ke kategori: makanan, transportasi, kos, hiburan, akademik, darurat | Direncanakan |
| Pencatatan transaksi | Catat pemasukan dan pengeluaran terikat pada periode dan kategori | Direncanakan |
| Sisa aman per hari | Dana tersisa dibagi hari yang masih berjalan dalam periode | Direncanakan |
| Peringatan anggaran | Peringatan jika kategori mendekati atau melewati alokasi | Direncanakan |

## Teknologi

| Layer | Teknologi | Versi (`package.json`/`composer.json`) |
|---|---|---|
| Frontend | Next.js (App Router), React, TypeScript | Next.js 16.5.3, React 19.3.1, TS ^5 |
| Styling | Tailwind CSS + design system Neo-Brutalism | 4.3.3 |
| Backend | Laravel, PHP | ^13.17, ^8.3 |
| Auth API | Laravel Sanctum | ^4.0 |
| Database | MySQL (`finance_db`) | — |
| Library frontend | Axios, Lucide React (terpasang, belum dipakai); Recharts (terpasang, belum dipakai) | ^1.22.0, ^1.94.0, ^3.11.3 |

## Kondisi Source Code Aktual (Jujur)

| Komponen | Yang Ada | Yang Belum Ada |
|---|---|---|
| Backend | Laravel scaffold, route `GET /api/user` (`auth:sanctum`), model `User`, migrasi bawaan (users, sessions, personal_access_tokens, dll.) | Controller auth (register/login/logout), model/migration `categories`, `transactions`, `periods`, `budgets`, endpoint keuangan |
| Frontend | Next.js App Router, halaman landing bawaan (`app/page.tsx`), `globals.css` | Halaman login/register/dashboard/transaksi/kategori, komponen UI, service API (Axios), hook |

## Arsitektur Singkat

Monorepo terdekopling (decoupled monorepo): `finance-frontend/` (Next.js, port 3000) dan `finance-backend/` (Laravel REST API, port 8000) berkomunikasi melalui REST API/JSON.

```mermaid
flowchart LR
    U[Pengguna / Mahasiswa] --> FE[Frontend Next.js :3000<br/>UI (landing bawaan)]
    FE -.->|"REST API + Bearer Token<br/>(belum ada kode pemanggil)"| BE[Backend Laravel :8000<br/>GET /api/user (auth:sanctum)]
    BE --> DB[(MySQL<br/>finance_db<br/>users, periods, categories, budgets, transactions)]
```

## Struktur Repository

```text
web-finance/
├── finance-frontend/   # Next.js App Router (port 3000)
├── finance-backend/    # Laravel REST API (port 8000)
├── docs/               # Dokumentasi (Diátaxis + Neo-Brutalism)
├── README.md
├── CONTRIBUTING.md
├── CHANGELOG.md
└── SECURITY.md
```

## Prasyarat

PHP 8.3+, Composer, Node.js 20+, dan MySQL (mis. Laragon di Windows). Detail: [docs/getting-started/prerequisites.md](./docs/getting-started/prerequisites.md).

## Quick Start

Backend (dari `finance-backend/`):

```bash
composer install
cp .env.example .env        # sesuaikan DB_* untuk MySQL
php artisan key:generate
php artisan migrate
php artisan serve           # http://localhost:8000
```

Frontend (dari `finance-frontend/`):

```bash
npm install
npm run dev                 # http://localhost:3000
```

Panduan lengkap: [docs/getting-started/installation.md](./docs/getting-started/installation.md) dan [environment-setup.md](./docs/getting-started/environment-setup.md).

## Environment

Variabel utama backend: `APP_NAME`, `APP_ENV`, `APP_DEBUG`, `APP_URL`, `APP_KEY`, `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`. Frontend: `NEXT_PUBLIC_API_URL`. Daftar lengkap di [docs/operations/configuration.md](./docs/operations/configuration.md). Jangan pernah meng-commit berkas `.env`.

## Database

Database target: MySQL `finance_db` (dibuat manual). Template `.env.example` bawaan Laravel memakai SQLite, jadi ubah `DB_CONNECTION=mysql` dan `DB_*` di `.env` sebelum migration. Skema aktual (hanya tabel bawaan Laravel: users, sessions, personal_access_tokens, cache, dll.): [docs/database/schema.md](./docs/database/schema.md). Tabel untuk periode, kategori, budget, dan transaksi adalah **rencana**.

## Perintah Pengembangan

| Aplikasi | Perintah | Fungsi |
|---|---|---|
| Frontend | `npm run dev` / `npm run build` / `npm run start` / `npm run lint` | Dev server, build, production server, lint |
| Backend | `php artisan serve` / `php artisan migrate` / `php artisan test` | Dev server, migration, test |

## Pengujian

Backend: `php artisan test` (PHPUnit, SQLite `:memory:`). Frontend: hanya `npm run lint` dan `npm run build`; belum ada test frontend. Lihat [docs/development/testing.md](./docs/development/testing.md).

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