# Pemeliharaan

## Rutinitas

| Frekuensi | Kegiatan |
|---|---|
| Setiap perubahan kontrak | Perbarui dokumentasi terkait pada commit yang sama ([../../CONTRIBUTING.md](../../CONTRIBUTING.md)) |
| Sebelum merge | `php artisan test` (backend), `npm run lint` &amp; `npm run build` bila frontend tersentuh |
| Berkala | Perbarui dependensi secara terencana (`composer update`, `npm update`) dan baca changelog rilis upstream; commit lockfile hasilnya |

## Menjaga Dokumentasi Tetap Benar

- Satu-satunya sumber status fitur: [../project/status.md](../project/status.md). Dokumen lain menaut, bukan menyalin status.
- Setiap endpoint baru wajib tercatat di [../api/openapi.yaml](../api/openapi.yaml); setiap tabel baru di [../database/schema.md](../database/schema.md) dan [../database/data-dictionary.md](../database/data-dictionary.md).
- Jangan pernah menuliskan nilai `.env`, token, atau kredensial ke dokumentasi maupun commit.

## Utang Struktural yang Diketahui

1. Gitlink frontend/backend tanpa `.gitmodules` (lihat [../development/workflow.md](../development/workflow.md)).
2. Dependensi frontend terpasang namun belum dipakai (`axios`, `lucide-react`, `recharts`) — pakai dalam fitur nyata atau pertimbangkan pencabutan saat dependensi ditata ulang.
3. `expiration` Sanctum `null` — tetapkan kebijakan kedaluwarsa token saat endpoint login dibangun ([../security/threat-model.md](../security/threat-model.md)).
