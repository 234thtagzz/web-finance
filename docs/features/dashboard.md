# Fitur: Dashboard

| Aspek | Isi |
|---|---|
| Tujuan (rencana produk) | Ringkasan saldo, total pemasukan/pengeluaran, daftar transaksi terbaru, dan grafik tren bulanan |
| Status | **Kerangka terproteksi tersedia; ringkasan keuangan belum diimplementasikan** |
| Frontend | `/dashboard` (Server Component terproteksi) menampilkan profil pengguna dan daftar fitur yang direncanakan |
| Backend | Belum ada route ringkasan/dashboard di `routes/api.php` |
| Tabel | Belum ada tabel transaksi/kategori sumber data |
| Dependensi siap | `recharts` terpasang (`package.json`) tetapi belum dipakai di kode mana pun |

## Yang Sudah Berjalan

- Route `/dashboard` dilindungi dua lapis: `proxy.ts` (redirect cepat bila cookie `finance_session` tidak ada) dan validasi server di `app/dashboard/page.tsx` lewat `GET /api/user`. Token tidak valid/kedaluwarsa mengalihkan pengguna ke `/login`; backend tidak dapat dihubungi menampilkan state "Dashboard belum dapat dimuat" tanpa merusak sesi.
- Data profil yang ditampilkan (nama, email, ID, tanggal terdaftar) berasal dari API Laravel, bukan data palsu.
- Tombol "Keluar" memanggil `/api/auth/logout`, membersihkan cookie, lalu mengalihkan ke `/login`.
- Tidak ada angka atau grafik keuangan yang ditampilkan karena fitur keuangan belum dibangun.

## Kebutuhan Sebelum Ringkasan Keuangan Dapat Dibangun

Endpoint agregasi terproteksi (`auth:sanctum`) yang menghitung dari tabel `transactions` milik pengguna login, komponen visual Recharts di frontend, dan test isolasi data antar-pengguna. Lihat [../project/roadmap.md](../project/roadmap.md) dan [../project/status.md](../project/status.md).
