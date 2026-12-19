# Pengenalan Proyek

Personal Finance Management adalah aplikasi web untuk mengelola keuangan pribadi: mencatat pemasukan dan pengeluaran, mengelola kategori, merencanakan anggaran per periode fleksibel, menghitung rekomendasi alokasi dengan analisis AI (fallback deterministik bila AI tidak tersedia), dan memantau sisa dana serta batas belanja harian.

## Untuk Siapa

- Individu/mahasiswa yang ingin merencanakan dan memantau keuangan pribadi.
- Developer yang ingin mempelajari/melanjutkan proyek full-stack Next.js + Laravel.

## Kondisi Aktual (Penting Dibaca Dulu)

Repository ini telah menyelesaikan **Fase 1 (Fondasi Autentikasi)**, **Fase 2 (Inti Keuangan: Kategori + Transaksi)**, dan **Fase 3 (Perencanaan & Pemantauan Anggaran)**. Yang benar-benar sudah ada:

| Komponen | Bukti |
|---|---|
| Frontend Next.js App Router bergaya Neo-Brutalism dengan halaman `/login`, `/register`, `/dashboard`, `/categories`, `/transactions`, `/profile`, `/budget-periods`, `/budget-periods/[id]`, dan `/budget-periods/[id]/monitor` | `finance-frontend/app/**`, `components/**`, `app/globals.css` |
| BFF Next.js `/api/auth/*`, `/api/categories*`, `/api/transactions*`, dan `/api/budget-periods/**` (10 route) dengan cookie `HttpOnly` | `finance-frontend/app/api/**`, `lib/auth/`, `lib/api/finance-proxy.ts` |
| Backend Laravel: auth + profil (Sanctum, kedaluwarsa token, rate limit, error JSON), isolasi data per pengguna | `finance-backend/routes/api.php`, `app/Http/Controllers/Api/`, `app/Http/Requests/` |
| CRUD kategori dan transaksi (filter/urut/paginasi) dengan isolasi `user_id` | `CategoryController`, `TransactionController`, `TransactionFilter`, `Models/{Category,Transaction}.php` |
| Periode anggaran fleksibel (`draft|active|completed`), persetujuan/aktivasi/penyelesaian, satu periode aktif | `BudgetPeriodController`, `Services/Budget/BudgetPeriodService.php`, `Models/BudgetPeriod.php` |
| Alokasi anggaran per kategori pengeluaran, batas total ≤ dana awal, riwayat revisi | `BudgetController`, `Services/Budget/BudgetAllocationService.php`, `Models/{Budget,BudgetRevision}.php` |
| Rekomendasi berbasis AI dengan validasi server dan fallback deterministik (tidak otomatis disimpan) & pemantauan server-side/batas belanja harian | `Services/Budget/BudgetRecommendationService.php`, `Services/Budget/BudgetRecommendationAiClient.php`, `Services/Budget/BudgetMonitoringService.php`, `Support/Money.php` |
| 29 operasi API + 14 tabel dari 9 migration (9 tabel bawaan Laravel + `categories` + `transactions` + `budget_periods` + `budgets` + `budget_revisions`) | `routes/api.php`, `database/migrations/` |
| Konfigurasi Sanctum, CORS & provider AI | `config/sanctum.php`, `config/cors.php`, `config/services.php` |
| Test backend (**108 test, 1044 assertion**) dan frontend (**64 test**) | `finance-backend/tests/**`, `finance-frontend/tests/*.test.mjs` |

Yang **belum ada**: ringkasan saldo/agregasi lintas periode di dashboard, grafik tren bulanan lintas periode (Recharts sudah dipakai untuk grafik pemantauan anggaran di halaman monitor), ekspor laporan CSV/PDF, verifikasi email & reset kata sandi, manajemen sesi perangkat, serta ubah profil/ganti kata sandi. Spesifikasi produk lengkapnya ada di [requirements.md](../project/requirements.md); status terperinci di [status.md](../project/status.md).

## Cara Menggunakan Dokumentasi Ini

- Baru di proyek ini? Ikuti berurutan: [prerequisites.md](./prerequisites.md) → [installation.md](./installation.md) → [environment-setup.md](./environment-setup.md) → [first-run.md](./first-run.md).
- Ingin paham sistem? Baca [architecture/overview.md](../architecture/overview.md), [ADR-0004](../architecture/decisions/ADR-0004-budget-lifecycle-and-monitoring.md), dan [ADR-0005](../architecture/decisions/ADR-0005-ai-budget-recommendations.md).
- Ingin memanggil API? Baca [api/README.md](../api/README.md).
- Ingin berkontribusi? Baca [../../CONTRIBUTING.md](../../CONTRIBUTING.md).
