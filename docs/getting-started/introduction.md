# Pengenalan Proyek

Personal Finance Management adalah aplikasi web untuk mengelola keuangan pribadi: mencatat pemasukan dan pengeluaran, mengelola kategori, memantau saldo, dan (sebagai rencana produk) menampilkan laporan keuangan melalui dashboard.

## Untuk Siapa

- Individu yang ingin mencatat dan memahami arus keuangan pribadi.
- Developer yang ingin mempelajari/melanjutkan proyek full-stack Next.js + Laravel.

## Kondisi Aktual (Penting Dibaca Dulu)

Repository ini berada pada tahap **inisialisasi**. Yang benar-benar sudah ada:

| Komponen | Bukti |
|---|---|
| Frontend Next.js App Router dengan landing page bawaan | `finance-frontend/app/page.tsx`, `layout.tsx`, `globals.css` |
| Backend Laravel dengan route `GET /api/user` (`auth:sanctum`) | `finance-backend/routes/api.php` |
| Model `User` + 9 tabel bawaan Laravel (termasuk `personal_access_tokens`) | `app/Models/User.php`, `database/migrations/` |
| Konfigurasi Sanctum & CORS untuk `localhost:3000` | `config/sanctum.php`, `config/cors.php` |

Yang **belum ada**: endpoint login/register/logout, controller/model/migration transaksi & kategori, halaman dashboard/transaksi/kategori, service API frontend. Spesifikasi produk lengkapnya ada di [requirements.md](../project/requirements.md); status terperinci di [status.md](../project/status.md).

## Cara Menggunakan Dokumentasi Ini

- Baru di proyek ini? Ikuti berurutan: [prerequisites.md](./prerequisites.md) → [installation.md](./installation.md) → [environment-setup.md](./environment-setup.md) → [first-run.md](./first-run.md).
- Ingin paham sistem? Baca [architecture/overview.md](../architecture/overview.md).
- Ingin memanggil API? Baca [api/README.md](../api/README.md).
- Ingin berkontribusi? Baca [../../CONTRIBUTING.md](../../CONTRIBUTING.md).
