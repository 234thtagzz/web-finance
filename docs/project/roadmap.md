# Roadmap (Usulan)

Roadmap ini **usulan**, disusun dari kesenjangan spesifikasi awal terhadap source code. Belum ada keputusan resmi maintainer; urutan dapat berubah.

## Fase 1 — Fondasi yang Dapat Dijalankan

- Rapikan struktur gitlink frontend/backend (`git submodule` sungguhan atau flatten).
- Endpoint autentikasi: register, login (terbit Sanctum token dengan kedaluwarsa), logout (pencabutan token), rate limiting.
- Halaman login/register + service Axios &amp; penyimpanan token di frontend.

## Fase 2 — Inti Keuangan

- Migration/model/controller `Category` dan `Transaction` dengan isolasi `user_id`.
- Validasi Form Request, API Resource/OpenAPI, test Feature (termasuk isolasi antar-pengguna).
- Halaman daftar/form transaksi &amp; kategori.

## Fase 3 — Dashboard &amp; Pelaporan

- Endpoint ringkasan saldo + grafik bulanan memakai Recharts (sudah terpasang).
- Halaman dashboard.
- Anggaran (budgeting) dan ekspor laporan bila masih diinginkan produk.

## Fase 4 — Kesiapan Produksi

- `APP_DEBUG=false`, CORS/origin production, HTTPS, backup terjadwal, logging &amp; monitoring dasar.
- Proses rilis berversion &amp; `CHANGELOG.md` per rilis.
