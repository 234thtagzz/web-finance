# Pemeliharaan

## Rutinitas

| Frekuensi | Kegiatan |
|---|---|
| Setiap perubahan kontrak | Perbarui dokumentasi terkait pada commit yang sama ([../../CONTRIBUTING.md](../../CONTRIBUTING.md)) |
| Sebelum merge | `php artisan test` (backend); `npm test`, `npm run lint`, `npm run typecheck`, dan `npm run build` bila frontend tersentuh |
| Berkala | Perbarui dependensi secara terencana (`composer update`, `npm update`) dan baca changelog rilis upstream; commit lockfile hasilnya |
| Operasional auth | Tinjau `SANCTUM_EXPIRATION` dan bersihkan token kedaluwarsa di `personal_access_tokens` bila perlu |
| Operasional anggaran | Pantau pertumbuhan `budget_revisions` dan `transactions`; bila ringkasan mulai lambat, pertimbangkan indeks/agregasi tanpa mengubah rumus `BudgetMonitoringService` |

## Menjaga Dokumentasi Tetap Benar

- Satu-satunya sumber status fitur: [../project/status.md](../project/status.md). Dokumen lain menaut, bukan menyalin status.
- Setiap endpoint baru wajib tercatat di [../api/openapi.yaml](../api/openapi.yaml); setiap tabel baru di [../database/schema.md](../database/schema.md) dan [../database/data-dictionary.md](../database/data-dictionary.md).
- Jangan pernah menuliskan nilai `.env`, token, atau kredensial ke dokumentasi maupun commit.

## Utang Teknis yang Diketahui

1. `recharts` sudah dipakai untuk grafik pemantauan per periode di `/budget-periods/[id]/monitor`; grafik tren bulanan lintas periode di dashboard belum ada.
2. Belum ada verifikasi email, reset kata sandi, rotasi token, maupun manajemen sesi perangkat.
3. Belum ada konfigurasi CI/CD, Dockerfile, atau test browser otomatis (Playwright/Cypress).
4. `finance-backend/.env.example` masih memakai template SQLite; MySQL perlu diatur manual di `.env` lokal.
5. Halaman `/profile` masih read-only; belum ada agregasi saldo lintas periode, ekspor laporan, maupun notifikasi terjadwal.
6. Ringkasan anggaran (`BudgetMonitoringService`) menghitung ulang dari transaksi per request dan belum ada tabel cache/agregat.

## Sebelum Merge Fitur Keuangan Baru

- Pastikan query memakai relasi `$request->user()` atau resource yang sudah diverifikasi kepemilikannya.
- Tambah test isolasi antar-pengguna (termasuk payload tidak valid untuk resource asing).
- Perbarui `lib/finance/payload.ts` bila ada field sensitif baru dan `lib/api/request.ts` bila ada bentuk body baru.
- Untuk aturan nominal/anggaran, gunakan `App\Support\Money` (integer sen), jangan floating point.
- Perbarui `docs/api/openapi.yaml` dan dokumen terkait pada commit yang sama.
