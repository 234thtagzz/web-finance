# Fitur: Anggaran (Alokasi & Rekomendasi)

| Aspek | Isi |
|---|---|
| Tujuan | Membagi dana periode ke kategori pengeluaran, menghitung rekomendasi proporsional yang dapat dijelaskan/diedit, dan mencatat revisi saat periode aktif |
| Status | **Terimplementasi (Fase 3)** |
| Frontend | Bagian dari `/budget-periods/[id]` — dialog tambah/ubah alokasi, konfirmasi hapus, dialog rekomendasi (pilih kategori & prioritas, lihat alasan/sumber/keyakinan, edit nominal, terapkan ke anggaran), daftar riwayat revisi |
| Backend | `BudgetController`, `BudgetRecommendationController`, `BudgetRevisionController`, `BudgetAllocationService`, `BudgetRecommendationService`, model `Budget`/`BudgetRevision`, Form Request `Budget/*`, `BudgetResource`/`BudgetRevisionResource` |
| Tabel | `budgets` (`2026_12_19_000004_create_budgets_table`), `budget_revisions` (`2026_12_19_000005_create_budget_revisions_table`) |

## Alokasi Anggaran

- `GET /api/budget-periods/{id}/budgets` — daftar alokasi milik periode (dengan `category`), urut `id asc`, paginasi `per_page` default 50 maks 100, envelope `{message, data, links, meta}`.
- `POST /api/budget-periods/{id}/budgets` — `category_id` harus kategori pengeluaran milik pengguna (`CATEGORY_NOT_FOUND`, `CATEGORY_NOT_EXPENSE`), unik per periode (`DUPLICATE_BUDGET_CATEGORY`), `planned_amount` string non-negatif `^\d{1,13}(\.\d{1,2})?$`, `alert_threshold` opsional persentase 1–100 (default `80.00`). Total seluruh alokasi ≤ `initial_amount` (`ALLOCATION_LIMIT_EXCEEDED`). Respons `201` + `Location` + `{message, data}`.
- `PUT /api/budget-periods/{id}/budgets/{budgetId}` — minimal salah satu dari `planned_amount`/`alert_threshold`; field yang tidak dikirim mempertahankan nilai lama; total tetap ≤ dana awal. Periode `completed` ditolak `422 PERIOD_COMPLETED`.
- `DELETE /api/budget-periods/{id}/budgets/{budgetId}` — `204`; periode `completed` ditolak `422 PERIOD_COMPLETED`.
- Perubahan pada periode `draft` menghapus `approved_at` draf sehingga persetujuan harus diulang.
- Perubahan pada periode `active` (create/update/delete) mencatat `budget_revisions` dengan `action` `created|updated|deleted`, nominal/ambang sebelum-sesudah, aktor `user_id`, dan snapshot `category_name`. Update tanpa perubahan nilai tidak dicatat.
- Menghapus kategori yang masih dirujuk alokasi anggaran ditolak `422 CATEGORY_IN_USE`.

## Rekomendasi Anggaran

- `POST /api/budget-periods/{id}/recommendations` — khusus periode `draft` (`PERIOD_NOT_DRAFT`). Body: `category_ids` (1–100 integer unik kategori pengeluaran milik pengguna; kategori tidak valid → `CATEGORY_NOT_ELIGIBLE`) dan opsional `priority_category_ids` (subset `category_ids`).
- **Deterministik, tanpa AI/LLM, dan tidak menyimpan alokasi apa pun.** Frontend menampilkan hasil sebagai usulan; pengguna dapat mengedit nominal dan menerapkannya secara manual ke alokasi.
- Sumber perhitungan: hingga **3 periode `completed`** milik pengguna yang `end_date`-nya sebelum `start_date` periode target.
  - Bila ada transaksi pengeluaran pada kategori terpilih di periode riwayat: bobot = rata-rata pengeluaran historis kategori; kategori tanpa riwayat sendiri memakai rata-rata kategori lain; `data_source: historical`.
  - Bila tidak ada riwayat/transaksi yang memenuhi: estimasi setara (bobot 1) atau prioritas ×2; `data_source: estimate`, `confidence: low`.
- Kategori prioritas mendapat bobot **×2**. `initial_amount` dialokasikan proporsional memakai integer sen dengan pembagian largest-remainder, sehingga total rekomendasi tidak melebihi dana awal.
- Respons memuat `budget_period_id`, `initial_amount`, `total_recommended`, `unallocated_amount`, `data_source`, `history_period_count` (0–3), dan `categories[]` dengan `category_id`, `category_name`, `recommended_amount`, `recommendation_reason`, `priority`, `data_source`, `confidence`.

## Riwayat Revisi

- `GET /api/budget-periods/{id}/revisions` — daftar revisi periode milik pengguna, urut terbaru (`id desc`), paginasi tetap 20 baris/halaman.
- Resource tidak mengekspos `user_id`; referensi `budget_id`/`category_id` dapat `null` setelah alokasi/kategori dihapus, sedangkan snapshot `category_name` tetap tersimpan.

## Frontend

- Dialog alokasi memvalidasi input klien (nominal, ambang 1–100, kategori) dan menampilkan error server per field.
- Dialog rekomendasi menandai kategori prioritas, menampilkan alasan/sumber/keyakinan per kategori, dan memungkinkan nominal diedit sebelum diterapkan; tidak ada penyimpanan otomatis.
- Semua nominal ditampilkan sebagai Rupiah dari string desimal aman; status/peringatan dihitung server.
- Kontrak lengkap: [../api/openapi.yaml](../api/openapi.yaml); error: [../api/errors.md](../api/errors.md); keputusan: [../architecture/decisions/ADR-0004-budget-lifecycle-and-monitoring.md](../architecture/decisions/ADR-0004-budget-lifecycle-and-monitoring.md).
