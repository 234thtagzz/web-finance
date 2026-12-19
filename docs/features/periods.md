# Fitur: Periode Uang Saku

| Aspek | Isi |
|---|---|
| Tujuan (rencana produk) | Tetapkan tanggal mulai dan tanggal akhir jatah uang saku (periode fleksibel, bukan selalu tanggal 1), serta total dana yang diterima |
| Status | **Belum diimplementasikan** |
| Frontend | Tidak ada halaman/form periode |
| Backend | Tidak ada model `Period`, controller, route, atau Form Request |
| Tabel | Tidak ada tabel `periods` pada migration mana pun |

## Prasyarat Implementasi

1. Migration + model `Period` dengan `user_id`, `name`, `total_amount`, `start_date`, `end_date`, `status` (usulan skema: [../database/relationships.md](../database/relationships.md)).
2. Validasi: `end_date` harus setelah `start_date`, satu periode aktif per pengguna.
3. Route terproteksi `auth:sanctum`, lalu perbarui [../api/openapi.yaml](../api/openapi.yaml).
4. Halaman frontend untuk membuat dan mengelola periode.
