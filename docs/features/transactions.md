# Fitur: Transaksi (Pemasukan & Pengeluaran)

| Aspek | Isi |
|---|---|
| Tujuan (rencana produk) | CRUD transaksi keuangan milik pengguna: jumlah, tipe (income/expense), kategori, tanggal, keterangan, terikat pada periode uang saku |
| Status | **Belum diimplementasikan** |
| Frontend | Tidak ada halaman/form/daftar transaksi |
| Backend | Tidak ada model `Transaction`, controller, route, atau Form Request |
| Tabel | Tidak ada tabel `transactions` pada migration mana pun |

## Prasyarat Implementasi

1. Migration + model `Transaction` dengan `period_id`, `category_id`, `user_id` (usulan skema: [../database/relationships.md](../database/relationships.md)).
2. Form Request validasi dan query yang selalu terfilter pemilik.
3. Route terproteksi `auth:sanctum`, lalu perbarui [../api/openapi.yaml](../api/openapi.yaml).
4. Halaman frontend + service API dengan Bearer Token.

Detail status ada di [../project/status.md](../project/status.md); standar pengerjaannya di [../development/backend.md](../development/backend.md).
