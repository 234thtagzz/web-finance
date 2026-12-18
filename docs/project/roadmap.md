# Roadmap (Usulan)

Roadmap ini disusun dari kesenjangan spesifikasi awal terhadap source code. Status aktual selalu merujuk ke [status.md](./status.md).

## Fase 1 — Fondasi yang Dapat Dijalankan (Selesai)

- [x] Rapikan struktur gitlink frontend/backend menjadi folder biasa dalam satu repo (ADR-0002).
- [x] Endpoint autentikasi: register, login (Sanctum token dengan kedaluwarsa), logout (pencabutan token), rate limiting, error JSON seragam, test Feature.
- [x] Halaman login/register bergaya Neo-Brutalism + BFF Next.js dengan cookie HttpOnly (ADR-0003), Axios, state auth, dan dashboard terproteksi.
- [x] Test frontend (Node test runner) + dokumentasi OpenAPI/arsitektur/keamanan disinkronkan.

## Fase 2 — Inti Keuangan (Berikutnya, belum dimulai)

- Migration/model/controller `Category` dan `Transaction` dengan isolasi `user_id`.
- Validasi Form Request, API Resource/OpenAPI, test Feature (termasuk isolasi antar-pengguna).
- BFF route handlers Next.js untuk transaksi &amp; kategori (token tetap server-side).
- Halaman daftar/form transaksi &amp; kategori.

## Fase 3 — Dashboard &amp; Pelaporan

- Endpoint ringkasan saldo + grafik bulanan memakai Recharts (sudah terpasang).
- Ringkasan keuangan di halaman `/dashboard`.
- Anggaran (budgeting) dan ekspor laporan bila masih diinginkan produk.

## Fase 4 — Kesiapan Produksi

- `APP_DEBUG=false`, HTTPS + cookie `Secure`, `FRONTEND_URL`/`API_BASE_URL` production, trusted proxy, backup terjadwal, logging &amp; monitoring dasar.
- Verifikasi email, reset kata sandi, dan manajemen sesi perangkat.
- Proses rilis berversi &amp; `CHANGELOG.md` per rilis.
