# Changelog

Format berdasarkan [Keep a Changelog](https://keepachangelog.com/). Proyek belum memiliki rilis berversi; entri di bawah dicatat dari riwayat commit yang ada, tanpa nomor versi karangan.

## [Unreleased]

### Added

- Dokumentasi proyek lengkap (commit `6586685`): overview, arsitektur, database, API, autentikasi, panduan frontend/backend, instalasi, fitur, keamanan, status, dan troubleshooting di `docs/`.
- Refactor dokumentasi ke struktur Diátaxis (tutorial, how-to, referensi, penjelasan): `docs/getting-started/`, `docs/architecture/` (termasuk C4 dan ADR), `docs/api/` (termasuk `openapi.yaml` OpenAPI 3.1), `docs/database/`, `docs/development/`, `docs/features/`, `docs/operations/`, `docs/security/`, `docs/project/`.
- Desain UI Brutalisme: `docs/assets/css/brutalist.css` (stylesheet mentah, kontras tinggi, border tebal, tipografi monospace), `docs/index.html` (portal dokumentasi brutalis), dan elemen HTML brutalis pada `README.md` root serta `docs/README.md`.
- `CONTRIBUTING.md` dan `SECURITY.md` di root repository.

### Changed

- `README.md` root ditulis ulang mengikuti konvensi repository profesional dan menunjuk ke struktur dokumentasi baru.
- Dokumen datar lama (`docs/ARCHITECTURE.md`, `docs/DATABASE.md`, dst.) digantikan dokumen per-topik yang terpisah untuk menghilangkan duplikasi.

### Fixed

- Koreksi klaim dokumentasi lama bahwa `.env`/`.env.example` tidak ada; kedua berkas tersebut tersedia dan frontend memiliki `.env.local` dengan `NEXT_PUBLIC_API_URL`.
- Perbaikan artefak teks rusak pada checklist keamanan lama.

### Removed

- Berkas dokumentasi datar lama yang isinya telah dipindahkan ke struktur Diátaxis.

## Initial commit — backend dan frontend (`d81867f`)

### Added

- Scaffold aplikasi Laravel (`finance-backend/`) dengan konfigurasi Sanctum dan migration bawaan.
- Scaffold aplikasi Next.js (`finance-frontend/`) dengan App Router.
