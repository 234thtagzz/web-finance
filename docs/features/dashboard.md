# Fitur: Dashboard

| Aspek | Isi |
|---|---|
| Tujuan (rencana produk) | Menampilkan ringkasan periode uang saku, total dana, terpakai, tersisa, sisa aman per hari, dan visualisasi data keuangan |
| Status | **Belum diimplementasikan** |
| Frontend | Tidak ada halaman dashboard (`app/` hanya landing bawaan) |
| Backend | Tidak ada route dashboard di `routes/api.php` |
| Tabel | Belum ada tabel period/category/transaction/budget sumber data |
| Dependensi siap | `recharts` terpasang (`package.json`) tetapi belum dipakai di kode mana pun |

## Kebutuhan Sebelum Dapat Dibangun

Endpoint agregasi terproteksi (`auth:sanctum`) yang menghitung dari tabel `periods`, `transactions`, dan `budgets` milik pengguna login, dan halaman frontend yang memanggilnya. Sampai itu ada, dashboard tidak boleh diklaim sebagai fitur yang berjalan — lihat [../project/roadmap.md](../project/roadmap.md).
