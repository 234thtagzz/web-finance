# Fitur: Periode Uang Saku / Periode Anggaran

| Aspek | Isi |
|---|---|
| Tujuan | Menetapkan rentang tanggal fleksibel (bukan selalu awal bulan) beserta dana awal yang direncanakan, lalu mengelola siklus persetujuan dan aktivasinya |
| Status | **Terimplementasi (Fase 3)** |
| Frontend | `/budget-periods` (daftar periode, filter status, buat/ubah draf, hapus draf dengan konfirmasi) dan `/budget-periods/[id]` (detail, aksi status, alokasi, rekomendasi, riwayat revisi) + BFF `/api/budget-periods/**` |
| Backend | `BudgetPeriodController`, `BudgetPeriodService`, `BudgetPeriod`, Form Request `BudgetPeriod/*`, `BudgetPeriodResource`, route `/api/budget-periods*` |
| Tabel | `budget_periods` (migration `2026_12_19_000003_create_budget_periods_table`) |

## Kontrak & Perilaku

- Kolom/field: `name` (2–100 setelah trim), `start_date` & `end_date` (`YYYY-MM-DD`, inklusif, `end_date >= start_date`), `initial_amount` (string non-negatif `^\d{1,13}(\.\d{1,2})?$`, `DECIMAL(15,2)`), status `draft|active|completed`, timestamp `approved_at`/`activated_at`/`completed_at`.
- `GET /api/budget-periods` — daftar milik pengguna; filter `status`, urut `sort_by` (`start_date` default|`end_date`|`created_at`) + `sort_direction` (`desc` default|`asc`), paginasi `per_page` default 15 maks 100; envelope `{message, data, links, meta}`.
- `POST /api/budget-periods` — selalu membuat status `draft`; field `status`/`user_id` dari body diabaikan. Rentang inklusif tidak boleh tumpang tindih dengan periode lain milik pengguna → `422 PERIOD_OVERLAP`. Respons `201` + `Location` + `{message, data}`.
- `GET /api/budget-periods/{id}` — hanya milik pengguna; selain itu `404 NOT_FOUND` generik; respons `{data}`.
- `PUT /api/budget-periods/{id}` — hanya periode `draft`; periode aktif/selesai → `422 PERIOD_NOT_EDITABLE`. Rentang baru tetap tidak boleh tumpang tindih.
- `DELETE /api/budget-periods/{id}` — hanya `draft` (`422 PERIOD_NOT_DELETABLE`); ditolak `422 PERIOD_HAS_TRANSACTIONS` bila ada transaksi pengguna pada rentang tanggal periode. Berhasil → `204`.
- `POST /api/budget-periods/{id}/approve` — khusus draf; butuh minimal satu alokasi (`PERIOD_HAS_NO_BUDGETS`), total alokasi ≤ dana awal (`ALLOCATION_LIMIT_EXCEEDED`), dan belum disetujui (`PERIOD_ALREADY_APPROVED`). Mengisi `approved_at`; status tetap `draft`.
- `POST /api/budget-periods/{id}/activate` — khusus draf yang sudah disetujui (`PERIOD_NOT_APPROVED`), dan hanya bila tidak ada periode `active` lain (`ACTIVE_PERIOD_EXISTS`; sudah aktif → `PERIOD_ALREADY_ACTIVE`). Status menjadi `active`, mengisi `activated_at`. Aktivasi mengunci baris pengguna di dalam transaksi database.
- `POST /api/budget-periods/{id}/complete` — hanya periode `active` (`422 PERIOD_NOT_ACTIVE`); status menjadi `completed` dan mengisi `completed_at`. Periode selesai bersifat read-only untuk perubahan anggaran.
- Semua aksi status memakai transaksi database + `lockForUpdate()`; perubahan alokasi pada draf menghapus `approved_at` sehingga persetujuan harus diulang.
- Route berada di bawah `auth:sanctum` + `throttle:finance` (120/menit per `user_id` fallback IP); `user_id` tidak pernah diambil dari body.

## Aturan Transaksi & Periode

- Transaksi tidak menyimpan `budget_period_id`; keanggotaan dihitung dari `transactions.date` inklusif pada `start_date..end_date`. Transaksi di luar rentang diabaikan dari ringkasan dan tidak menghalangi hapus draf.
- Rentang periode tidak boleh tumpang tindih per pengguna; karena itu satu transaksi hanya dapat termasuk paling banyak satu periode.

## Frontend

- `/budget-periods`: membuat/mengubah/menghapus draf melalui dialog dan konfirmasi; chip status berbahasa Indonesia (`Draf`, `Aktif`, `Selesai`).
- `/budget-periods/[id]`: menampilkan detail periode, tombol setujui/aktifkan/selesaikan sesuai status, hapus draf, alokasi, rekomendasi, dan riwayat revisi.
- Semua panggilan melewati BFF `/api/budget-periods/**`; detail teknis di [../api/openapi.yaml](../api/openapi.yaml), error di [../api/errors.md](../api/errors.md), keputusan di [../architecture/decisions/ADR-0004-budget-lifecycle-and-monitoring.md](../architecture/decisions/ADR-0004-budget-lifecycle-and-monitoring.md).
