# Roadmap (Usulan)

Roadmap ini menyusun rencana fitur berdasarkan visi baru (mahasiswa & uang saku) terhadap kesenjangan dengan source code aktual. Semua item di bawah adalah **rencana**, belum diimplementasikan. Status aktual selalu merujuk ke [status.md](./status.md).

## Fase 1 — Fondasi & Autentikasi (Belum Dimulai)

- Rapikan struktur gitlink frontend/backend (jika perlu)
- Endpoint autentikasi: `POST /api/register`, `POST /api/login`, `POST /api/logout`, `GET /api/user` (Sudah ada hanya `GET /api/user`)
- Rate limiting dan error JSON seragam
- Halaman login/register bergaya Neo-Brutalism
- Test auth & dokumentasi OpenAPI/arsitektur/keamanan

## Fase 2 — Inti Keuangan Mahasiswa (Belum Dimulai)

- Migration & model `Period` (periode uang saku: user_id, total_amount, start_date, end_date, status)
- Migration & model `Category` (user_id, name, type, color, is_default)
- Migration & model `Transaction` (period_id, category_id, amount, type, date, description)
- Migration & model `Budget` (period_id, category_id, allocated_amount)
- Endpoint CRUD periode, kategori, transaksi, budget dengan isolasi `user_id`
- Validasi Form Request, API Resource/OpenAPI, test Feature (termasuk isolasi antar-pengguna)
- Halaman frontend: daftar periode, kategori, transaksi, profil

## Fase 3 — Sisa Aman Per Hari & Peringatan (Belum Dimulai)

- Endpoint ringkasan periode: total dana, terpakai, tersisa, sisa aman per hari
- Perhitungan sisa aman per hari = dana tersisa / hari yang tersisa dalam periode
- Peringatan kategori yang mendekati atau melewati alokasi budget
- Dashboard Neo-Brutalism: ringkasan periode, amplop anggaran, progres alokasi, transaksi terbaru
- Grafik pemasukan vs pengeluaran (Recharts sudah terpasang)

## Fase 4 — Kesiapan Produksi (Belum Dimulai)

- `APP_DEBUG=false`, HTTPS + cookie `Secure`, trusted proxy
- Backup terjadwal, logging & monitoring dasar
- Verifikasi email, reset kata sandi, manajemen sesi perangkat
- Proses rilis berversi & `CHANGELOG.md` per rilis
- Konfigurasi deployment/CI (Dockerfile, GitHub Actions)
