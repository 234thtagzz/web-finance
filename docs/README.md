# INDEKS DOKUMENTASI

<div style="border: 6px solid #000000; background: #ffffff; padding: 1.5rem; margin: 1rem 0; box-shadow: 8px 8px 0px #000000; font-family: 'Courier New', Courier, monospace;">

Dokumentasi proyek **Personal Finance Management** disusun mengikuti kerangka [Diátaxis](https://diataxis.fr/): tutorial (belajar), panduan how-to (menyelesaikan tugas), referensi teknis (fakta presisi), dan penjelasan (konsep & keputusan). Seluruh isi ditulis dalam Bahasa Indonesia dan **diverifikasi terhadap source code aktual**.

<p style="margin-top: 1rem; color: #b91c1c; font-weight: 900; text-transform: uppercase; border: 3px solid #b91c1c; padding: 0.5rem; display: inline-block;">
FASE 1 (AUTENTIKASI), FASE 2 (KATEGORI + TRANSAKSI), DAN FASE 3 (PERIODE ANGGARAN, REKOMENDASI, PEMANTAUAN) SELESAI — GRAFIK/AGREGASI DASHBOARD LANJUTAN DAN EKSPOR BELUM DIIMPLEMENTASIKAN
</p>

<p style="margin-top: 1rem; font-size: 0.9rem;">
Lihat [project/status.md](./project/status.md) sebagai satu-satunya sumber kebenaran status implementasi. Fase 1 (autentikasi), Fase 2 (kategori + transaksi), dan Fase 3 (periode anggaran, alokasi manual, rekomendasi berbasis AI dengan fallback deterministik, persetujuan/aktivasi, riwayat revisi, ringkasan/pemantauan harian, panel anggaran aktif di dashboard) sudah terimplementasi. Grafik tren bulanan, ekspor laporan, dan fitur operasional produksi masih rencana.
</p>

</div>

## Tutorial — Belajar & Memulai

| Dokumen | Isi |
|---|---|
| [getting-started/introduction.md](./getting-started/introduction.md) | Pengenalan proyek dan visi mahasiswa |
| [getting-started/prerequisites.md](./getting-started/prerequisites.md) | Perangkat lunak yang wajib ada |
| [getting-started/installation.md](./getting-started/installation.md) | Instalasi langkah demi langkah (Windows/Laragon) |
| [getting-started/environment-setup.md](./getting-started/environment-setup.md) | Konfigurasi `.env` backend & frontend |
| [getting-started/first-run.md](./getting-started/first-run.md) | Menjalankan pertama kali dan verifikasi koneksi |

## How-to — Menyelesaikan Tugas Spesifik

| Dokumen | Isi |
|---|---|
| [development/workflow.md](./development/workflow.md) | Workflow monorepo dan Git |
| [development/debugging.md](./development/debugging.md) | Strategi debugging frontend/backend |
| [operations/troubleshooting.md](./operations/troubleshooting.md) | Solusi masalah umum |
| [operations/backup-and-recovery.md](./operations/backup-and-recovery.md) | Backup & pemulihan database |
| [database/migrations.md](./database/migrations.md) | Membuat dan menjalankan migration |

## Referensi Teknis

| Dokumen | Isi |
|---|---|
| [api/README.md](./api/README.md) | Ringkasan API & cara membaca spesifikasi |
| [api/openapi.yaml](./api/openapi.yaml) | Spesifikasi OpenAPI 3.1 (29 operasi endpoint aktual) |
| [api/errors.md](./api/errors.md) | Format error & kode status |
| [api/conventions.md](./api/conventions.md) | Konvensi request/response |
| [database/data-dictionary.md](./database/data-dictionary.md) | Kamus data per tabel/kolom aktual (14 tabel) |
| [database/schema.md](./database/schema.md) | Skema aktual + ERD aktual |
| [operations/configuration.md](./operations/configuration.md) | Referensi variabel environment & konfigurasi |

## Penjelasan — Konsep & Arsitektur

| Dokumen | Isi |
|---|---|
| [architecture/overview.md](./architecture/overview.md) | Gambaran arsitektur & batas sistem |
| [architecture/system-context.md](./architecture/system-context.md) | C4 Level 1 — System Context |
| [architecture/container-architecture.md](./architecture/container-architecture.md) | C4 Level 2 — Container |
| [architecture/component-architecture.md](./architecture/component-architecture.md) | C4 Level 3 — Component |
| [architecture/data-flow.md](./architecture/data-flow.md) | Alur data & lifecycle request |
| [architecture/authentication-flow.md](./architecture/authentication-flow.md) | Alur autentikasi Sanctum (diagram dinamis) |
| [architecture/deployment.md](./architecture/deployment.md) | Asumsi deployment |
| [architecture/decisions/README.md](./architecture/decisions/README.md) | Architecture Decision Records |

## Area Tematik

| Area | Isi |
|---|---|
| [development/](./development/frontend.md) | Panduan frontend, backend, standar kode, pengujian |
| [features/](./features/overview.md) | Daftar fitur & status per modul (aktual vs rencana) |
| [security/](./security/security-overview.md) | Keamanan, otorisasi, perlindungan data, threat model |
| [project/](./project/requirements.md) | Kebutuhan, roadmap, status, glosarium |
