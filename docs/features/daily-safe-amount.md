# Fitur: Pemantauan Anggaran & Sisa Aman Per Hari

| Aspek | Isi |
|---|---|
| Tujuan | Menghitung sisa dana yang aman digunakan per hari sampai periode berakhir, memantau realisasi per kategori, dan memberi peringatan bila melewati batas |
| Status | **Terimplementasi (Fase 3)** |
| Frontend | `/budget-periods/[id]/monitor` (kartu sisa dana, batas belanja harian, pengeluaran aktual, dana belum dialokasikan, rincian dana, grafik pemantauan Recharts, panduan harian, daftar peringatan, realisasi per kategori) + panel ringkasan periode aktif di `/dashboard` |
| Backend | `BudgetSummaryController`, `BudgetMonitoringService`, `App\Support\Money`, route `GET /api/budget-periods/{id}/summary` |
| Tabel | `budget_periods`, `budgets`, `transactions`, `categories` (dibaca, tidak ada tabel ringkasan tambahan) |

## Rumus Aktual (Server-Authoritative)

Semua perhitungan memakai integer sen; transaksi dipetakan ke periode berdasarkan `transactions.date` inklusif pada `start_date..end_date` milik pengguna. Transaksi di luar rentang diabaikan.

```text
available_funds      = initial_amount + actual_income
remaining_funds      = available_funds - total_actual_expenses
unallocated_funds    = available_funds - total_planned_expenses
reserved             = Σ max(0, planned_amount - actual_amount)   (per alokasi)
free                 = remaining_funds - reserved
spendable_pool       = min(remaining_funds, max(free, reserved))
daily_spending_limit = floor(spendable_pool / remaining_days)    bila remaining_days > 0 dan remaining_funds > 0
                     = 0.00                                       selain itu
```

- `remaining_planned_budget = reserved` (sisa rencana yang belum terpakai).
- `remaining_days` dihitung inklusif dari hari ini (atau `start_date` bila periode belum mulai) sampai `end_date`; bernilai `0` bila periode sudah berakhir.
- `budget_utilization_percentage = total_actual_expenses / total_planned_expenses × 100` (`null` bila total rencana 0).

## Status & Peringatan

**Status harian (`daily_spending_status`)**: `period_ended` bila `remaining_days = 0`; `deficit` bila `remaining_funds < 0`; `no_funds` bila `remaining_funds = 0`; selain itu `available`.

**Status kategori (`categories[].status`)**:

| Status | Kondisi |
|---|---|
| `safe` | Punya alokasi, realisasi ≤ anggaran, dan utilisasi < ambang peringatan |
| `near_limit` | Punya alokasi, realisasi ≤ anggaran, dan utilisasi ≥ `alert_threshold` |
| `exceeded` | Realisasi > anggaran (termasuk anggaran `0` dengan realisasi > `0`) |
| `unallocated` | Tidak punya alokasi, **atau** anggaran `0` dengan realisasi `0` |

- `alerts[]` memuat peringatan untuk kategori `exceeded`, `near_limit`, dan `unallocated` yang memiliki realisasi > 0, lengkap dengan `message` dan `utilization_percentage`.
- `status_counts` merangkum jumlah kategori per status (`safe`, `near_limit`, `exceeded`, `unallocated`).

## Seri Harian untuk Grafik (`daily_spending`)

`daily_spending[]` dibangun server dari transaksi yang sama dengan total aktual: hanya transaksi **pengeluaran** milik pengguna dengan `date` inklusif di dalam `start_date..end_date`. Setiap tanggal kalender periode memiliki satu entri urut naik:

```json
{ "date": "2026-12-02", "amount": "100.30", "cumulative_amount": "100.30" }
```

- `amount` = jumlah seluruh transaksi pengeluaran pada tanggal itu (beberapa transaksi di hari yang sama dijumlahkan sebagai integer sen).
- `cumulative_amount` = akumulasi `amount` dari `start_date` sampai tanggal tersebut.
- Hari tanpa pengeluaran tetap muncul dengan `amount: "0.00"` dan `cumulative_amount` tetap.
- Transaksi pemasukan, transaksi di luar rentang periode, dan transaksi pengguna lain tidak pernah masuk ke seri ini.

## Grafik Pemantauan (`/budget-periods/[id]/monitor`)

Frontend memakai `recharts` (sudah terpasang, tanpa dependensi baru) untuk empat grafik dari data `/summary`:

| Grafik | Komponen | Sumber data | Empty state |
|---|---|---|---|
| Donut alokasi dana | `BudgetAllocationChart` | `categories[].planned_amount` + `unallocated_funds` | Tidak ada rencana maupun dana belum dialokasikan |
| Rencana vs aktual | `BudgetPlannedVsActualChart` | `categories[].planned_amount` dan `actual_amount` | Tidak ada kategori dengan rencana atau realisasi > 0 |
| Tren pengeluaran | `BudgetSpendingTrendChart` | `daily_spending[]` (harian dan kumulatif) | `total_actual_expenses = 0` |
| Utilisasi kategori | `BudgetUtilizationChart` | `categories[]` dengan `planned_amount > 0` dan status server | Tidak ada kategori dengan alokasi > 0 |

- Transformasi data murni di `lib/finance/budget-charts.ts` memakai integer sen (`parseAmountToCents`/`parseSignedAmountToCents`); angka pecahan hanya untuk panjang batang/persentase tampilan, bukan perhitungan saldo.
- Utilisasi memakai `utilization_percentage` mentah dari server (batang dapat melewati garis 100%) dan warna mengikuti `status` server (`safe`, `near_limit`, `exceeded`); legenda, tooltip, dan tabel data menuliskan status dalam teks (tidak hanya warna).
- Bila `unallocated_funds` negatif (over-alokasi), irisan "Belum dialokasikan" tidak ditampilkan dan peringatan nominal over-alokasi ditampilkan.
- Semua grafik memiliki wrapper kartu Neo-Brutalism, legenda HTML, tooltip kustom, tabel data yang dapat dibuka (`<details>`), `accessibilityLayer` Recharts, animasi dinonaktifkan (`isAnimationActive={false}`), dan `ResponsiveContainer` di dalam kontainer `min-w-0` agar tidak menimbulkan overflow horizontal.
- State loading/error halaman tetap memakai state `/summary`; kegagalan memuat ringkasan menampilkan error dan tombol coba lagi, bukan grafik kosong palsu.

## Respons `GET /api/budget-periods/{id}/summary`

Envelope `{message, data}` dengan `data`: `period`, `initial_amount`, `actual_income`, `available_funds`, `total_planned_expenses`, `total_actual_expenses`, `remaining_funds`, `unallocated_funds`, `remaining_planned_budget`, `budget_utilization_percentage`, `remaining_days`, `daily_spending_limit`, `daily_spending_status`, `status_counts`, `categories[]` (`category_id`, `category_name`, `has_budget`, `planned_amount`, `actual_amount`, `remaining_amount`, `utilization_percentage`, `alert_threshold`, `status`), `daily_spending[]` (`date`, `amount`, `cumulative_amount`), `alerts[]`.

- Endpoint hanya untuk periode milik pengguna (`404 NOT_FOUND` untuk milik orang lain); endpoint juga tersedia untuk semua status periode.
- Frontend hanya merender nilai/status dari server (tidak menghitung ulang rumus atau status di klien), termasuk label Bahasa Indonesia (`Tersedia`, `Defisit`, `Dana habis`, `Periode berakhir`; `Aman`, `Mendekati batas`, `Melebihi anggaran`, `Tanpa alokasi`).

Kontrak lengkap: [../api/openapi.yaml](../api/openapi.yaml); keputusan: [../architecture/decisions/ADR-0004-budget-lifecycle-and-monitoring.md](../architecture/decisions/ADR-0004-budget-lifecycle-and-monitoring.md).
