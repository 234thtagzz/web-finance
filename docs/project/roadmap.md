# Roadmap (Usulan)

Roadmap ini menyusun rencana fitur berdasarkan visi awal terhadap kesenjangan dengan source code aktual. Status aktual selalu merujuk ke [status.md](./status.md).

## Fase 1 — Fondasi & Autentikasi (Selesai)

- [x] Endpoint autentikasi: register, login (Sanctum token dengan kedaluwarsa), logout (pencabutan token), rate limiting, error JSON seragam, test Feature.
- [x] Halaman login/register bergaya Neo-Brutalism + BFF Next.js dengan cookie HttpOnly, Axios, state auth, dan dashboard terproteksi.
- [x] Test frontend (Node test runner) + dokumentasi OpenAPI/arsitektur/keamanan disinkronkan.

## Fase 2 — Inti Keuangan: Kategori & Transaksi (Selesai)

- [x] Migration & model `Category` (`user_id`, `name`, `type`, unique per pengguna+tipe) dan `Transaction` (`user_id`, `category_id`, `amount` DECIMAL(15,2), `description`, `date`, tanpa kolom `type`).
- [x] Endpoint CRUD kategori dan transaksi dengan isolasi `user_id`, `throttle:finance`, validasi Form Request, API Resource/OpenAPI.
- [x] Pembatasan hapus kategori terpakai (`CATEGORY_IN_USE`) dan larangan ubah tipe kategori terpakai.
- [x] Test Feature termasuk isolasi antar-pengguna.
- [x] BFF route handlers Next.js untuk kategori & transaksi (token tetap server-side, cek origin mutasi, sanitasi payload).
- [x] Halaman `/categories` (dikelompokkan per tipe), `/transactions` (filter tersinkron URL, sort, paginasi), `/profile`, dan shell/navigasi bersama (`AppShell`, `AppNav`, `ProtectedContent`).

## Fase 3 — Perencanaan & Pemantauan Anggaran (Selesai)

- [x] Migration & model `BudgetPeriod`, `Budget`, `BudgetRevision` dengan nominal `DECIMAL(15,2)`, unique `(budget_period_id, category_id)`, aturan hapus yang eksplisit, dan helper uang integer sen (`App\Support\Money`).
- [x] Periode anggaran fleksibel (`draft`/`active`/`completed`, `initial_amount`, rentang tanggal tanpa tumpang tindih per pengguna, hanya satu periode aktif) + endpoint CRUD, setujui, aktifkan, selesaikan.
- [x] Alokasi manual per kategori pengeluaran dengan batas total ≤ dana awal, validasi `1–100` untuk ambang peringatan, pembatalan persetujuan saat draf diubah, serta riwayat revisi setelah periode aktif.
- [x] Rekomendasi anggaran berbasis AI (provider OpenAI-compatible, konteks agregat, validasi server & penskalaan total ≤ dana awal) dengan fallback deterministik (tidak otomatis disimpan) berbasis hingga tiga periode selesai sebelumnya/estimasi, bobot prioritas ×2, alokasi proporsional pembulatan largest-remainder.
- [x] Ringkasan & pemantauan server-side: sisa dana, dana belum dialokasikan, batas belanja harian (`remaining_days`, `daily_spending_limit`, status `available|deficit|no_funds|period_ended`), status kategori `safe|near_limit|exceeded|unallocated`, peringatan, seri `daily_spending[]` (harian & kumulatif).
- [x] BFF `/api/budget-periods/**` (10 route handler) + halaman `/budget-periods`, `/budget-periods/[id]`, `/budget-periods/[id]/monitor` bergaya Neo-Brutalism + panel anggaran aktif di `/dashboard`.
- [x] Grafik pemantauan Recharts di `/budget-periods/[id]/monitor`: donut alokasi dana (rencana per kategori + belum dialokasikan), rencana vs aktual per kategori, tren pengeluaran harian/kumulatif, utilisasi kategori dengan status server; state loading/empty/error, legenda & tooltip, tabel data, animasi dinonaktifkan.
- [x] Test backend (total 108 test, 1044 assertion) dan frontend (total 64 test) + dokumentasi OpenAPI 0.5.0/arsitektur/skema/ADR disinkronkan.

## Fase 4 — Dashboard Pelaporan & Kesiapan Produksi (Belum Dimulai)

- Endpoint ringkasan saldo total & grafik tren bulanan lintas periode di dashboard memakai `recharts` (sudah dipakai untuk grafik pemantauan per periode di halaman monitor).
- Ekspor laporan (CSV/PDF) bila masih diinginkan produk.
- `APP_DEBUG=false`, HTTPS + cookie `Secure`, `FRONTEND_URL`/`API_BASE_URL` production, trusted proxy, backup terjadwal, logging & monitoring dasar.
- Verifikasi email, reset kata sandi, dan manajemen sesi perangkat.
- Pengujian browser otomatis dan pipeline CI; proses rilis berversi & `CHANGELOG.md` per rilis.
