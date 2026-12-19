# Workflow Pengembangan

## Struktur Monorepo

```text
web-finance/
├── finance-frontend/   # Next.js App Router (port 3000)
├── finance-backend/    # Laravel REST API (port 8000)
└── docs/
```

Kedua folder aplikasi dilacak langsung sebagai folder biasa dalam satu repo root (gitlink sudah diratakan sesuai [ADR-0002](../architecture/decisions/ADR-0002-flatten-monorepo.md)). Tidak ada submodule; diff dan commit mencakup berkas di kedua aplikasi.

## Workflow Harian

1. Jalankan backend (`php artisan serve` di `finance-backend/`) dan frontend (`npm run dev` di `finance-frontend/`) di dua terminal terpisah.
2. Kerjakan satu perubahan kecil per satuan kerja; commit mengikuti [../../CONTRIBUTING.md](../../CONTRIBUTING.md).
3. Verifikasi: `php artisan test`, `npm test`, `npm run lint`, `npm run typecheck`, dan `npm run build` bila frontend tersentuh; checklist di [testing.md](./testing.md).
4. Bila kontrak berubah (API/DB/auth/aturan anggaran), perbarui dokumentasi terkait pada commit yang sama.

## Urutan Kerja yang Disarankan untuk Fitur Baru

Backend contracts first, frontend second: migration → model → validasi → route/controller/service → perbarui OpenAPI → service frontend/hook → halaman & komponen → test & dokumentasi fitur/status. Untuk aturan uang, gunakan `App\Support\Money` dan tambahkan test batas/presisi desimal.
