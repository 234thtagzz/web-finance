# Pengenalan Proyek

Personal Finance Management adalah aplikasi web untuk mengelola keuangan pribadi: mencatat uang saku, mengalokasikan dana per kategori, memantau saldo, dan melihat sisa aman per hari sampai jatah uang saku habis.

## Untuk Siapa

- Mahasiswa yang menerima uang saku dalam periode tertentu dan ingin mengelola alokasi dana agar tidak habis sebelum periode berakhir.
- Developer yang ingin mempelajari/melanjutkan proyek full-stack Next.js + Laravel.

## Kondisi Aktual (Penting Dibaca Dulu)

Repository ini berada pada tahap **inisialisasi (boilerplate)**. Yang benar-benar sudah ada:

| Komponen | Bukti |
|---|---|
| Frontend Next.js App Router: halaman landing bawaan | `finance-frontend/app/page.tsx`, `app/layout.tsx`, `app/globals.css` |
| Backend Laravel: route `GET /api/user` (`auth:sanctum`), model `User` | `finance-backend/routes/api.php`, `app/Models/User.php` |
| Migrasi bawaan Laravel (9 tabel: users, sessions, personal_access_tokens, cache, dll.) | `finance-backend/database/migrations/` |
| Konfigurasi Sanctum & CORS | `finance-backend/config/sanctum.php`, `config/cors.php` |

Yang **belum ada**: endpoint register/login/logout, halaman dashboard/transaksi/kategori/periode/budget, komponen UI, service API, tabel periode/kategori/transaksi/budget, dan semua fitur manajemen keuangan mahasiswa. Spesifikasi produk lengkapnya ada di [requirements.md](../project/requirements.md); status terperinci di [status.md](../project/status.md).

## Cara Menggunakan Dokumentasi Ini

- Baru di proyek ini? Ikuti berurutan: [prerequisites.md](./prerequisites.md) → [installation.md](./installation.md) → [environment-setup.md](./environment-setup.md) → [first-run.md](./first-run.md).
- Ingin paham sistem? Baca [architecture/overview.md](../architecture/overview.md).
- Ingin memanggil API? Baca [api/README.md](../api/README.md).
- Ingin berkontribusi? Baca [../../CONTRIBUTING.md](../../CONTRIBUTING.md).
