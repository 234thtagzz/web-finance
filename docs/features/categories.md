# Fitur: Kategori Transaksi

| Aspek | Isi |
|---|---|
| Tujuan | CRUD kategori klasifikasi transaksi, dibatasi per pengguna |
| Status | **Terimplementasi (Fase 2)**; integrasi proteksi hapus dengan anggaran ditambahkan pada Fase 3 |
| Frontend | Halaman `/categories` (daftar dikelompokkan per tipe, dialog tambah/ubah, konfirmasi hapus, banner umpan balik) + BFF `/api/categories*` |
| Backend | Model `Category`, `CategoryController`, Form Request (`List/Store/UpdateCategoryRequest`), `CategoryResource`, route `/api/categories*` |
| Tabel | `categories` (migration `2026_12_19_000001_create_categories_table`); dirujuk oleh `transactions.category_id` dan `budgets.category_id` |

## Kontrak & Perilaku

- `GET /api/categories` — daftar milik pengguna, urut `type`, `name`, `id`; filter `type=income|expense`; paginasi `per_page` default 50, maks 100; envelope `{message, data, links, meta}`.
- `POST /api/categories` — `name` (string 2–50 setelah trim) dan `type` (`income`|`expense`); nama unik tanpa membedakan huruf besar/kecil per `(user_id, type)`; `201` + `Location` + `{message, data}`.
- `GET /api/categories/{id}` — hanya milik pengguna; selain itu `404 NOT_FOUND` generik.
- `PUT /api/categories/{id}` — kepemilikan dicek sebelum validasi (`404` untuk milik orang lain/tidak ada); nama duplikat → `422` pada `errors.name`; mengubah `type` kategori yang sudah memiliki transaksi → `422` pada `errors.type`.
- `DELETE /api/categories/{id}` — ditolak `422 CATEGORY_IN_USE` bila masih dirujuk transaksi **atau** alokasi anggaran (`budgets`); bila tidak → `204` tanpa body. Pesan/`errors.category` mengikuti sumber pemakaian (transaksi atau anggaran).
- Kategori yang dapat dianggarkan hanyalah kategori bertipe `expense`; kategori `income` ditolak saat dipakai di alokasi (`CATEGORY_NOT_EXPENSE`) atau rekomendasi (`CATEGORY_NOT_ELIGIBLE`).
- `user_id` tidak pernah diterima dari body; semua query dibatasi `$request->user()->categories()`.
- Route berada di bawah `auth:sanctum` + `throttle:finance` (120/menit per pengguna).

## Frontend

- `app/categories/page.tsx` (Server Component terproteksi) merender `ProtectedContent` → `AppShell` → `CategoriesView`.
- `CategoriesView` memuat daftar lewat BFF, mengelompokkan pemasukan/pengeluaran, menyediakan dialog form (validasi klien + error server per field), konfirmasi hapus, dan banner sukses/gagal. Kategori yang masih dipakai transaksi atau alokasi anggaran menampilkan pesan `CATEGORY_IN_USE` dari server.
- Spesifikasi mesin: [../api/openapi.yaml](../api/openapi.yaml); detail error: [../api/errors.md](../api/errors.md).
