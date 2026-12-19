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

- Password di-hash bcrypt oleh Laravel; token akses memakai Laravel Sanctum dengan `expires_at` eksplisit per token (default 24 jam via `SANCTUM_EXPIRATION`); rate limiting aktif pada login (10/menit per email+IP & 30/menit per IP), register (10/menit per IP), dan fitur keuangan (120/menit per pengguna).
- BFF Next.js dengan cookie `HttpOnly` (`finance_session`) sudah diimplementasikan untuk `/api/auth/*`, `/api/categories*`, dan `/api/transactions*`; token Sanctum tidak pernah dikirim ke browser dan hanya diteruskan server-ke-server sebagai Bearer Token. Mutasi BFF memeriksa `Origin` terhadap `Host`.
- Berkas `.env`/`.env.local` beserta seluruh nilainya tidak boleh di-commit, dibagikan, atau didokumentasikan.
- Setiap endpoint kategori dan transaksi wajib menerapkan isolasi data per pengguna dan validasi input.

Rincian teknis dan threat model: [docs/security/security-overview.md](./docs/security/security-overview.md).

## Versi yang Didukung

Belum ada rilis berversi. Perbaikan keamanan selamanya diterapkan di branch `main` sampai skema versioning ditetapkan.
