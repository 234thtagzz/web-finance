# Workflow Pengembangan

## Struktur Monorepo &amp; Catatan Git Penting

```text
web-finance/
├── finance-frontend/   # repo nested/terikat sebagai gitlink di repo root
├── finance-backend/    # repo nested/terikat sebagai gitlink di repo root
└── docs/
```

**Kondisi aktual yang harus diketahui developer:** kedua folder aplikasi terekam di repo root sebagai gitlink tanpa berkas `.gitmodules`, sehingga `git submodule update` tidak berfungsi (fatal: no submodule mapping). Akibat praktisnya:

- Perubahan di dalam `finance-frontend/`/`finance-backend/` tampil sebagai "modified content" pada repo root, bukan sebagai diff berkas biasa.
- Sebelum mempercayai remote, maintainer perlu memutuskan satu model: (a) konversi menjadi submodule sungguhan dengan `.gitmodules`, atau (b) flatten menjadi folder biasa dalam satu repo. Perubahan ini bersifat struktural dan **belum dilakukan** — dokumentasikan keputusannya sebagai ADR bila dieksekusi.

## Workflow Harian

1. Jalankan backend (`php artisan serve` di `finance-backend/`) dan frontend (`npm run dev` di `finance-frontend/`) di dua terminal terpisah.
2. Kerjakan satu perubahan kecil per satuan kerja; commit mengikuti [../../CONTRIBUTING.md](../../CONTRIBUTING.md).
3. Verifikasi: `php artisan test`, `npm run lint`, dan checklist di [testing.md](./testing.md).
4. Bila kontrak berubah (API/DB/auth), perbarui dokumentasi terkait pada commit yang sama.

## Urutan Kerja yang Disarankan untuk Fitur Baru

Backend contracts first, frontend second: migration → model → validasi → route/controller → perbarui OpenAPI → service frontend → halaman → test &amp; dokumentasi fitur/status.
