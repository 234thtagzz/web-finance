# Fitur: Kategori Transaksi

| Aspek | Isi |
|---|---|
| Tujuan (rencana produk) | CRUD kategori klasifikasi transaksi, dibatasi per pengguna (makanan, transportasi, kos, hiburan, akademik, darurat) |
| Status | **Belum diimplementasikan** |
| Frontend | Tidak ada halaman/komponen kategori |
| Backend | Tidak ada model `Category`, controller, maupun route |
| Tabel | Tidak ada tabel `categories` pada migration mana pun |

## Prasyarat Implementasi

Sama dengan transaksi: migration & model dengan `user_id`, endpoint CRUD terproteksi `auth:sanctum`, validasi, OpenAPI, lalu UI. Aturan isolasi: pengguna hanya boleh membaca/mengubah kategori miliknya sendiri (lihat [../security/data-protection.md](../security/data-protection.md)). Usulan skema ada di [../database/relationships.md](../database/relationships.md).
