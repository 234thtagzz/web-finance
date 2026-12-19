# Fitur: Transaksi (Pemasukan & Pengeluaran)

| Aspek | Isi |
|---|---|
| Tujuan | CRUD transaksi keuangan milik pengguna: jumlah, kategori (penentu tipe), tanggal, keterangan |
| Status | **Terimplementasi (Fase 2)** |
| Frontend | Halaman `/transactions` (filter tersinkron URL, daftar, paginasi, dialog tambah/ubah, konfirmasi hapus, banner) + BFF `/api/transactions*` |
| Backend | Model `Transaction`, `TransactionController`, Form Request (`List/Store/UpdateTransactionRequest` + `TransactionRequest`), `TransactionResource`, route `/api/transactions*` |
| Tabel | `transactions` (migration `2026_12_19_000002_create_transactions_table`) |

## Kontrak & Perilaku

- Tidak ada kolom/field `type` pada transaksi; tipe diturunkan dari `category.type`.
- `GET /api/transactions` — daftar milik pengguna dengan eager load `category`; envelope `{message, data, links, meta}`; `per_page` default 15, maks 100; urutan default `date desc` + tie-breaker `id desc`.
  - Filter: `search` (LIKE pada `description`, maks 100), `category_id`, `type` (`income`|`expense` lewat relasi kategori), `start_date`, `end_date` (inklusif; `end_date < start_date` → `422` pada `errors.end_date`), `month` (`YYYY-MM`), `year` (1900–2100).
  - Urutan: `sort_by` (`date`|`amount`|`created_at`) dan `sort_direction` (`asc`|`desc`).
- `POST /api/transactions` — `category_id` wajib milik pengguna yang sama (`422` pada `errors.category_id` bila asing/tidak ada); `amount` string angka positif maks 13 digit bulat + maks 2 desimal (`^\d{1,13}(\.\d{1,2})?$`, `> 0`), integer/float JSON dinormalisasi ke string, disimpan `DECIMAL(15,2)`; `description` opsional maks 255, di-trim, kosong → `null`; `date` tanggal valid `YYYY-MM-DD`. `201` + `Location` + `{message, data}`.
- `GET /api/transactions/{id}` — dengan `category`; milik orang lain/tidak ada → `404 NOT_FOUND` generik.
- `PUT /api/transactions/{id}` — kepemilikan dicek di `prepareForValidation()` sebelum validasi (`404` untuk milik orang lain/tidak ada, bahkan bila payload tidak valid); payload lengkap; `200 {message, data}`.
- `DELETE /api/transactions/{id}` — `204` tanpa body; milik orang lain → `404`.
- `user_id` di body diabaikan; semua query dibatasi `$request->user()->transactions()`. Route di bawah `auth:sanctum` + `throttle:finance`.
- **Integrasi anggaran**: transaksi tidak memiliki kolom `budget_period_id`; ringkasan periode anggaran (`GET /api/budget-periods/{id}/summary`) memetakan transaksi berdasarkan `date` inklusif pada rentang periode, sehingga transaksi bertanggal mundur/baru otomatis tercermin tanpa mengubah rencana periode selesai. Kategori yang masih dirujuk transaksi tidak dapat dihapus (`CATEGORY_IN_USE`).

## Frontend

- `app/transactions/page.tsx` (Server Component terproteksi) merender `ProtectedContent` → `AppShell` → `TransactionsView`.
- Filter (`search`, `type`, `category_id`, `month`, `start_date`, `end_date`, `sort_by`, `sort_direction`, `page`) diparse dari dan ditulis ke query string URL (`lib/finance/transaction-query.ts`) sehingga dapat dibagikan/dimuat ulang; panel filter di-remount via `key` saat URL berubah.
- Daftar menampilkan kategori, tipe berwarna, nominal terformat, tanggal, dan aksi ubah/hapus; paginasi memakai `links`/`meta`. Bila transaksi terakhir di halaman lebih dari 1 dihapus, tampilan mundur ke halaman sebelumnya (termasuk saat filter aktif) agar tidak menyisakan halaman kosong.
- Spesifikasi mesin: [../api/openapi.yaml](../api/openapi.yaml); detail error: [../api/errors.md](../api/errors.md).
