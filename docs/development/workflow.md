# Workflow Pengembangan

## Struktur Monorepo

```text
web-finance/
├── finance-frontend/   # Next.js App Router (UI + BFF /api/auth/*)
├── finance-backend/    # Laravel REST API
├── docs/
└── README.md, CONTRIBUTING.md, CHANGELOG.md, SECURITY.md
```

**Kondisi Git aktual:** gitlink lama untuk `finance-frontend` dan `finance-backend` sudah diratakan menjadi folder biasa yang dilacak langsung oleh repo root (ADR-0002). Jangan membuat repo `.git` bersarang baru di dalam folder aplikasi. Berkas ter-ignore per aplikasi (`.env`, `vendor/`, `node_modules/`, `.next/`) tetap tidak ikut ter-stage.

## Workflow Harian

1. Jalankan backend (`php artisan serve` di `finance-backend/`) dan frontend (`npm run dev` di `finance-frontend/`) di dua terminal terpisah.
2. Kerjakan satu perubahan kecil per satuan kerja; commit mengikuti [../../CONTRIBUTING.md](../../CONTRIBUTING.md).
3. Verifikasi:
   - Backend: `php artisan test` dari `finance-backend/`.
   - Frontend: `npm run lint`, `npm run typecheck`, `npm test`, dan `npm run build` dari `finance-frontend/`.
   - Checklist integrasi manual di [testing.md](./testing.md).
4. Bila kontrak berubah (API/DB/auth), perbarui dokumentasi terkait pada commit yang sama.

## Urutan Kerja yang Disarankan untuk Fitur Baru

Backend contracts first, frontend second: migration → model → validasi → route/controller → perbarui OpenAPI &amp; test → route BFF Next.js → komponen/halaman → test &amp; dokumentasi fitur/status.
