# Gambaran Fitur

Dokumen ini adalah peta fitur berdasarkan source code aktual. Status terperinci (dengan bukti berkas) berada di satu tempat: [../project/status.md](../project/status.md).

| Modul | Dokumen | Status ringkas |
|---|---|---|
| Autentikasi | [authentication.md](./authentication.md) | Terimplementasi (Fase 1) — register, login, logout, profil, sesi BFF |
| Dashboard | [dashboard.md](./dashboard.md) | Terimplementasi (dasar) — profil, pintasan, dan panel ringkasan periode anggaran aktif; grafik tren bulanan belum ada |
| Transaksi | [transactions.md](./transactions.md) | Terimplementasi (Fase 2) — CRUD, filter, urutan, paginasi, isolasi pengguna |
| Kategori | [categories.md](./categories.md) | Terimplementasi (Fase 2) — CRUD per pengguna, proteksi kategori terpakai (transaksi/alokasi anggaran) |
| Periode anggaran | [periods.md](./periods.md) | Terimplementasi (Fase 3) — rentang fleksibel, status `draft|active|completed`, persetujuan/aktivasi/penyelesaian, BFF, halaman `/budget-periods`, `/budget-periods/[id]` |
| Alokasi & rekomendasi anggaran | [budgeting.md](./budgeting.md) | Terimplementasi (Fase 3) — alokasi per kategori pengeluaran, batas dana awal, rekomendasi berbasis AI dengan validasi server dan fallback deterministik (tidak otomatis disimpan), riwayat revisi |
| Pemantauan & sisa aman per hari | [daily-safe-amount.md](./daily-safe-amount.md) | Terimplementasi (Fase 3) — ringkasan server-side, batas belanja harian, status kategori, peringatan, seri `daily_spending`, grafik Recharts (alokasi, rencana vs aktual, tren pengeluaran, utilisasi), halaman `/budget-periods/[id]/monitor` |
| Profil | [authentication.md](./authentication.md) | Halaman `/profile` read-only menampilkan data pengguna dari `/api/user` |

Fitur yang belum ada: agregasi saldo total lintas periode, grafik tren bulanan lintas periode di dashboard, ekspor laporan CSV/PDF, verifikasi email/reset kata sandi, manajemen sesi perangkat, dan ubah profil.
