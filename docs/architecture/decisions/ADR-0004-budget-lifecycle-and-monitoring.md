# ADR-0004: Siklus Hidup Periode Anggaran, Alokasi, Rekomendasi, dan Pemantauan

- **Status:** Proposed (keputusan sudah diterapkan di source code; persetujuan formal maintainer belum tercatat)
- **Tanggal:** 2026-12-19
- **Pengambil keputusan:** (belum ada — direncanakan)
- **Catatan:** Implementasi Fase 3 mencakup periode anggaran fleksibel, alokasi per kategori, rekomendasi deterministik, persetujuan/aktivasi, riwayat revisi, dan ringkasan pemantauan server-side. Butir 5 (rekomendasi) diamendemen oleh [ADR-0005](./ADR-0005-ai-budget-recommendations.md): AI kini menjadi sumber utama rekomendasi dengan validasi server dan deterministik sebagai fallback.

## Konteks

Pengguna perlu merencanakan dana awal untuk rentang tanggal fleksibel (bukan selalu awal bulan), membagi dana ke kategori pengeluaran, dan memantau sisa dana serta batas belanja harian. Data keuangan bersifat sensitif dan harus terisolasi per pengguna. Perhitungan uang tidak boleh memakai floating point, aksi status tidak boleh otomatis, dan rencana yang sudah selesai tidak boleh berubah diam-diam. Spesifikasi produk juga meminta rekomendasi yang dapat dijelaskan dan diedit, bukan kotak hitam.

## Keputusan

1. **Periode fleksibel** — tabel `budget_periods` dengan `start_date`/`end_date` inklusif, `initial_amount` `DECIMAL(15,2)`, status `draft|active|completed`, dan timestamp `approved_at`/`activated_at`/`completed_at`. Rentang tanggal antar-periode milik pengguna yang sama tidak boleh tumpang tindih (`PERIOD_OVERLAP`). Hanya satu periode `active` per pengguna; aktivasi mengunci baris pengguna dan memeriksa periode aktif lain (`ACTIVE_PERIOD_EXISTS`). Hanya draf yang dapat diubah/dihapus; draf ditolak dihapus bila ada transaksi pengguna pada rentang tanggalnya (`PERIOD_HAS_TRANSACTIONS`).
2. **Alokasi per kategori** — tabel `budgets` dengan unique `(budget_period_id, category_id)`, `category_id` restrict, hanya kategori pengeluaran milik pengguna (`CATEGORY_NOT_EXPENSE`, `CATEGORY_NOT_FOUND`), total alokasi seluruh kategori tidak boleh melebihi `initial_amount` (`ALLOCATION_LIMIT_EXCEEDED`), dan `alert_threshold` persentase 1–100 (default `80.00`). Persetujuan draf butuh minimal satu alokasi (`PERIOD_HAS_NO_BUDGETS`); perubahan alokasi pada draf menghapus `approved_at` sehingga persetujuan harus diulang. Periode `completed` bersifat read-only (`PERIOD_COMPLETED`).
3. **Riwayat revisi** — tabel `budget_revisions` mencatat create/update/delete alokasi pada periode `active` (`budget_id`, `user_id`, `category_id` nullable, snapshot `category_name`, `action`, nominal/ambang sebelum-sesudah). Perubahan isi yang sama tidak dicatat sebagai revisi. Referensi `budget_id`/`category_id` memakai `ON DELETE SET NULL` agar riwayat tetap terbaca.
4. **Kepemilikan transaksi per tanggal** — transaksi tidak memiliki kolom `budget_period_id`; keanggotaan periode dihitung dari `transactions.date` inklusif pada rentang periode. Transaksi di luar rentang diabaikan dan transaksi baru (termasuk tanggal mundur) otomatis tercermin pada ringkasan periode yang relevan tanpa mengubah rencana yang sudah selesai.
5. **Rekomendasi deterministik (diamendemen ADR-0005)** — `POST /api/budget-periods/{id}/recommendations` khusus draf dan **tidak menyimpan** alokasi. Semula tidak memanggil AI/LLM; kini AI (provider OpenAI-compatible) menjadi sumber utama dengan validasi server, dan mesin berikut menjadi fallback saat AI nonaktif/gagal/tidak valid. Sumber data: hingga 3 periode `completed` milik pengguna yang berakhir sebelum periode dimulai. Bila ada transaksi pengeluaran pada kategori terpilih di periode riwayat, bobot memakai rata-rata pengeluaran historis; jika tidak, fallback estimasi setara. Kategori prioritas mendapat bobot ×2. Dana awal dialokasikan proporsional dengan pembagian integer sen (largest remainder) sehingga total tidak melebihi dana awal. Setiap item memuat `recommendation_reason`, `data_source` (`historical|estimate` pada fallback), `priority`, dan `confidence` (`medium|low` pada fallback).
6. **Pemantauan server-authoritative** — `GET /api/budget-periods/{id}/summary` menghitung dari transaksi pengguna dalam rentang periode (inklusif) memakai integer sen (`App\Support\Money`):
   - `available_funds = initial_amount + actual_income`
   - `remaining_funds = available_funds - total_actual_expenses`
   - `unallocated_funds = available_funds - total_planned_expenses`
   - `reserved = Σ max(0, planned - actual)` per alokasi; `free = remaining_funds - reserved`; `spendable_pool = min(remaining_funds, max(free, reserved))`; `daily_spending_limit = floor(spendable_pool / remaining_days)` bila `remaining_days > 0` dan `remaining_funds > 0`, selain itu `0.00`.
   - `remaining_days` menghitung hari inklusif dari hari ini (atau `start_date` bila periode belum mulai) sampai `end_date`; `0` bila periode sudah berakhir.
   - Status harian: `period_ended` (`remaining_days = 0`), `deficit` (`remaining_funds < 0`), `no_funds` (`remaining_funds = 0`), selain itu `available`.
   - Status kategori: `unallocated` (tanpa anggaran, atau anggaran `0` dengan realisasi `0`), `exceeded` (realisasi > anggaran, termasuk anggaran `0` dengan realisasi > `0`), `near_limit` (utilisasi ≥ ambang), selain itu `safe`. Klien hanya merender nilai dari server, tidak menghitung ulang status.
   - `daily_spending[]` — satu entri per tanggal kalender periode (`date`, `amount`, `cumulative_amount`) dari transaksi pengeluaran yang sama, urut naik, hari tanpa pengeluaran bernilai `0.00`. Ini satu-satunya sumber grafik tren; pemasukan, transaksi di luar rentang, dan transaksi pengguna lain tidak pernah masuk. Grafik alokasi dana, rencana vs aktual, dan utilisasi ditransformasi di klien dari field `/summary` yang sudah ada (integer sen untuk nilai grafik) tanpa menghitung ulang saldo atau status.
7. **Uang & error domain** — semua nominal adalah string desimal dua angka di belakang koma; perhitungan internal memakai integer sen (`Money`). Pelanggaran aturan domain melempar `BudgetRuleViolation` yang dirender `422` dengan `{message, code, errors?}`.
8. **Isolasi & BFF** — semua query melewati relasi pengguna token; resource milik pengguna lain → `404 NOT_FOUND` generik. Route Next.js `/api/budget-periods/**` memakai `proxyFinanceRequest` yang sama (cookie `HttpOnly`, Bearer server-side, cek origin mutasi, sanitasi payload/respons, ID angka positif, query GET dipertahankan).

## Alternatif yang Dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan ditolak/diterima |
|---|---|---|---|
| Menyimpan `budget_period_id` pada transaksi | Query periode langsung | Transaksi lama harus dipetakan ulang; perubahan tanggal periode merusak relasi; melanggar batas tidak mengubah skema transaksi Fase 2 | Ditolak — pemetaan berdasarkan tanggal inklusif |
| Rekomendasi memakai AI/LLM atau menyimpan otomatis | Terasa "pintar", lebih sedikit langkah | Tidak deterministik, sulit dijelaskan, risiko privasi, melanggar larangan auto-approve/auto-persist | Ditolak saat ADR-0004; penggunaan AI tanpa auto-save kemudian diterima lewat ADR-0005 |
| Beberapa periode aktif sekaligus | Bisa memantau banyak rencana | Membingungkan panel dashboard aktif dan perhitungan prioritas | Ditolak — satu periode aktif per pengguna |
| Mengizinkan edit rencana periode selesai | Koreksi mudah | Mengubah history laporan secara diam-diam | Ditolak — periode selesai read-only, perubahan tercatat sebagai revisi hanya saat aktif |
| Menghitung status di klien dari angka mentah | Lebih sedikit field API | Rawan selisih pembulatan dan aturan antar-klien | Ditolak — server mengirim status, alert, dan batas harian siap pakai |

## Konsekuensi

- Positif: aturan domain terpusat di service (`BudgetPeriodService`, `BudgetAllocationService`, `BudgetRecommendationService`, `BudgetMonitoringService`), uang bebas galat floating point, rekomendasi dapat diuji deterministik, dan perubahan periode aktif dapat diaudit.
- Negatif/risiko: ringkasan menghitung ulang transaksi per request (cukup untuk skala pribadi, perlu indeks/agregasi bila data besar); periode tidak boleh tumpang tindih sehingga koreksi rentang harus lewat draf; revisi hanya tercatat pada periode aktif, bukan draf.
- Tindak lanjut: grafik tren lintas periode, ekspor laporan, dan penjadwalan ringkasan di masa depan harus memakai ulang `Money`/service yang sama, bukan menduplikasi rumus. Grafik pemantauan per periode (alokasi, rencana vs aktual, tren harian, utilisasi) sudah tersedia memakai Recharts dari `/summary`.

## Bukti & Referensi

- `finance-backend/app/Services/Budget/{BudgetPeriodService,BudgetAllocationService,BudgetRecommendationService,BudgetMonitoringService}.php`
- `finance-backend/app/Support/Money.php`, `finance-backend/app/Exceptions/BudgetRuleViolation.php`
- `finance-backend/database/migrations/2026_12_19_00000{3,4,5}_*.php`
- `finance-backend/tests/Feature/BudgetPeriod/BudgetPeriodTest.php`, `finance-backend/tests/Feature/Budget/{BudgetAllocationTest,BudgetRecommendationTest,BudgetMonitoringTest}.php`
- [../../features/periods.md](../../features/periods.md), [../../features/budgeting.md](../../features/budgeting.md), [../../features/daily-safe-amount.md](../../features/daily-safe-amount.md), [../data-flow.md](../data-flow.md)
