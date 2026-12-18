# Pengenalan Proyek

Personal Finance Management adalah aplikasi web untuk mengelola keuangan pribadi: mencatat pemasukan dan pengeluaran, mengelola kategori, memantau saldo, dan (sebagai rencana produk) menampilkan laporan keuangan melalui dashboard.

## Untuk Siapa

- Individu yang ingin mencatat dan memahami arus keuangan pribadi.
- Developer yang ingin mempelajari/melanjutkan proyek full-stack Next.js + Laravel.

## Kondisi Aktual (Penting Dibaca Dulu)

Repository ini telah menyelesaikan **Fase 1: Fondasi yang Dapat Dijalankan**. Yang benar-benar sudah ada:

| Komponen | Bukti |
|---|---|
| Frontend Next.js App Router dengan halaman `/login`, `/register`, `/dashboard` terproteksi bergaya Neo-Brutalism | `finance-frontend/app/(auth)/*`, `app/dashboard/page.tsx`, `components/`, `app/globals.css` |
| BFF Next.js `/api/auth/*` dengan cookie `HttpOnly` | `finance-frontend/app/api/auth/*/route.ts`, `lib/auth/` |
| Backend Laravel: register, login, logout, profil pengguna (`GET /api/user`) dengan Sanctum, rate limit, dan error JSON | `finance-backend/routes/api.php`, `app/Http/Controllers/Api/`, `app/Http/Requests/Auth/` |
| Model `User` + 9 tabel bawaan Laravel (termasuk `personal_access_tokens`) | `app/Models/User.php`, `database/migrations/` |
| Konfigurasi Sanctum &amp; CORS | `config/sanctum.php`, `config/cors.php` |
| Test backend (23 test) dan frontend (22 test) | `finance-backend/tests/Feature/Auth/*`, `finance-frontend/tests/*.test.mjs` |

Yang **belum ada**: controller/model/migration transaksi, kategori, anggaran; ringkasan/grafik keuangan di dashboard; verifikasi email &amp; reset kata sandi. Spesifikasi produk lengkapnya ada di [requirements.md](../project/requirements.md); status terperinci di [status.md](../project/status.md).

## Cara Menggunakan Dokumentasi Ini

- Baru di proyek ini? Ikuti berurutan: [prerequisites.md](./prerequisites.md) → [installation.md](./installation.md) → [environment-setup.md](./environment-setup.md) → [first-run.md](./first-run.md).
- Ingin paham sistem? Baca [architecture/overview.md](../architecture/overview.md).
- Ingin memanggil API? Baca [api/README.md](../api/README.md).
- Ingin berkontribusi? Baca [../../CONTRIBUTING.md](../../CONTRIBUTING.md).
