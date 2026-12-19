# Gambaran Fitur

Dokumen ini adalah peta fitur berdasarkan source code aktual. Status terperinci (dengan bukti berkas) berada di satu tempat: [../project/status.md](../project/status.md).

> Semua fitur periode uang saku, alokasi kategori, transaksi, dan sisa aman per hari adalah **rencana**, belum diimplementasikan.

| Modul | Dokumen | Status ringkas |
|---|---|---|
| Autentikasi | [authentication.md](./authentication.md) | Terbatas — hanya `GET /api/user` dengan `auth:sanctum` |
| Dashboard | [dashboard.md](./dashboard.md) | Belum diimplementasikan |
| Transaksi | [transactions.md](./transactions.md) | Belum diimplementasikan |
| Kategori | [categories.md](./categories.md) | Belum diimplementasikan |
| Periode uang saku | [periods.md](./periods.md) | Belum diimplementasikan |
| Anggaran | [budgeting.md](./budgeting.md) | Belum diimplementasikan |
| Sisa aman per hari | [daily-safe-amount.md](./daily-safe-amount.md) | Belum diimplementasikan |
| Profil | — | Endpoint `GET /api/user` tersedia; halaman profil belum ada |

Fitur ekspor laporan dan grafik keuangan yang disebut pada spesifikasi awal juga belum memiliki endpoint, halaman, maupun dependensi yang mendukungnya (Recharts terpasang tetapi belum dipakai).
