# Kebijakan Keamanan

## Cara Melaporkan Kerentanan

Jangan membuka issue publik untuk kerentanan keamanan. Laporkan secara privat kepada maintainer repository melalui kanal kontak yang tertera di profil repository (mis. GitHub Private Vulnerability Reporting bila diaktifkan), dengan menyertakan:

- Deskripsi kerentanan dan dampaknya.
- Langkah reproduksi.
- Endpoint/komponen yang terdampak.
- Bukti konsep bila ada (tanpa data sensitif nyata).

Penanganan tindak lanjut (target awal): konfirmasi dalam beberapa hari kerja, perbaikan, dan pengumuman setelah patch tersedia.

## Ruang Lingkup

Kebijakan ini berlaku untuk `finance-backend/` (Laravel REST API), `finance-frontend/` (Next.js), dan konfigurasi database MySQL.

## Prinsip Dasar

- Password di-hash bcrypt oleh Laravel; token akses memakai Laravel Sanctum (`expiration` global `null`, kedaluwarsa per token via `expires_at`); rate limiting pada login/register adalah rencana (belum ada endpoint login).
- BFF Next.js dengan cookie HttpOnly adalah rencana arsitektur, belum diimplementasikan; token saat ini hanya melalui header `Authorization: Bearer`.
- Berkas `.env`/`.env.local` beserta seluruh nilainya tidak boleh di-commit, dibagikan, atau didokumentasikan.
- Setiap endpoint finansial (bila diimplementasikan) wajib menerapkan isolasi data per pengguna dan validasi input.

Rincian teknis dan threat model: [docs/security/security-overview.md](./docs/security/security-overview.md).

## Versi yang Didukung

Belum ada rilis berversi. Perbaikan keamanan selamanya diterapkan di branch `main` sampai skema versioning ditetapkan.
