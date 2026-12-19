# Fitur: Anggaran (Budgeting)

| Aspek | Isi |
|---|---|
| Tujuan (rencana produk) | Alokasi dana per kategori dalam satu periode, serta peringatan jika pengeluaran mendekati atau melewati alokasi |
| Status | **Belum diimplementasikan** |
| Frontend | Tidak ada halaman anggaran |
| Backend | Tidak ada model `Budget`, controller, route |
| Tabel | Tidak ada tabel `budgets` pada migration |

## Prasyarat Implementasi

Bergantung pada periode dan kategori yang sudah ada. Migration `budgets` dengan `period_id`, `category_id`, `allocated_amount`; endpoint CRUD terproteksi `auth:sanctum`; perhitungan sisa per kategori; peringatan saat mendekati batas.

Detail status ada di [../project/status.md](../project/status.md); usulan skema ada di [../database/relationships.md](../database/relationships.md).
