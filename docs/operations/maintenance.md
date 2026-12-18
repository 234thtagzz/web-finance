# Pemeliharaan

## Rutinitas

| Frekuensi | Kegiatan |
|---|---|
| Setiap perubahan kontrak | Perbarui dokumentasi terkait pada commit yang sama ([../../CONTRIBUTING.md](../../CONTRIBUTING.md)) |
| Sebelum merge | `php artisan test` (backend); `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` bila frontend tersentuh |
| Berkala | Perbarui dependensi secara terencana (`composer update`, `npm update`) dan baca changelog rilis upstream; commit lockfile hasilnya |
| Operasional auth | Tinjau `SANCTUM_EXPIRATION` dan bersihkan token kedaluwarsa di `personal_access_tokens` bila perlu |

## Menjaga Dokumentasi Tetap Benar

- Satu-satunya sumber status fitur: [../project/status.md](../project/status.md). Dokumen lain menaut, bukan menyalin status.
- Setiap endpoint baru wajib tercatat di [../api/openapi.yaml](../api/openapi.yaml); setiap tabel baru di [../database/schema.md](../database/schema.md) dan [../database/data-dictionary.md](../database/data-dictionary.md).
- Jangan pernah menuliskan nilai `.env`, token, atau kredensial ke dokumentasi maupun commit.

## Utang Teknis yang Diketahui

1. `recharts` terpasang namun belum dipakai — akan dipakai pada Fase 3 (grafik) atau pertimbangkan pencabutan bila rencana berubah.
2. Belum ada verifikasi email, reset kata sandi, rotasi token, maupun manajemen sesi perangkat.
3. Belum ada konfigurasi CI/CD, Dockerfile, atau test browser otomatis (Playwright/Cypress).
4. `finance-backend/.env.example` masih memakai template SQLite; MySQL perlu diatur manual di `.env` lokal.
