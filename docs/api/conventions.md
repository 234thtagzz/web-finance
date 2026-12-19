# Konvensi API

Konvensi berikut adalah yang **benar-benar berlaku** dari konfigurasi, route, Form Request, controller, dan API Resource saat ini.

## Umum

| Aspek | Konvensi aktual | Sumber |
|---|---|---|
| Base URL dev | `http://localhost:8000` | `php artisan serve`, `APP_URL` |
| Prefiks API | `/api` | `bootstrap/app.php` (`api: routes/api.php`) |
| Format | JSON untuk request `Accept: application/json` | Header bawaan klien + `shouldRenderJsonWhen` |
| Health check | `GET /up` | Registrasi `health` di `bootstrap/app.php` |
| ID route | Bilangan bulat positif (`whereNumber('id')`); non-numerik/tidak ada → `404 NOT_FOUND` | `routes/api.php`, `bootstrap/app.php` |

## Autentikasi & Otorisasi

- Skema: HTTP Bearer (`Authorization: Bearer <token>`), didefinisikan di OpenAPI sebagai `bearerAuth`.
- Endpoint terproteksi memakai middleware `auth:sanctum`: `/api/user`, `/api/logout`, seluruh `/api/categories*`, `/api/transactions*`, dan `/api/budget-periods*`.
- `/api/categories*`, `/api/transactions*`, dan `/api/budget-periods*` juga memakai `throttle:finance`: 120 permintaan/menit per `user_id` (fallback IP bila belum terautentikasi).
- Kegagalan autentikasi pada `api/*` selalu `401 {"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}`.
- Login dengan kredensial salah memakai `401 {"message":"Email atau kata sandi salah.","code":"INVALID_CREDENTIALS"}`.
- **Isolasi data**: setiap query kategori/transaksi/anggaran dibatasi `user_id` pengguna dari token (relasi `$request->user()->categories()` / `transactions()` / `budgetPeriods()`). `user_id` tidak pernah diterima dari body. Resource milik pengguna lain atau yang tidak ada → `404 {"message":"Data tidak ditemukan.","code":"NOT_FOUND"}` yang sama, tanpa membocorkan keberadaan data. Untuk `PUT` kategori/transaksi, pengecekan kepemilikan dilakukan di `prepareForValidation()` **sebelum** validasi field sehingga payload tidak valid pun tetap `404` untuk resource asing. Untuk anggaran, Form Request juga memeriksa kepemilikan periode/alokasi sebelum validasi.
- `category_id` pada payload transaksi wajib menunjuk kategori milik pengguna yang sama; bila bukan → `422 VALIDATION_ERROR` pada `errors.category_id` (route `/api/transactions` bersifat koleksi, bukan akses resource asing).

## CORS (`config/cors.php`)

| Pengaturan | Nilai |
|---|---|
| `paths` | `api/*`, `sanctum/csrf-cookie` |
| `allowed_origins` | `env('FRONTEND_URL', 'http://localhost:3000')` |
| `allowed_methods` / `allowed_headers` | `*` |
| `supports_credentials` | `false` (autentikasi Bearer saja; tidak ada cookie lintas origin) |

## Respons Sukses

Semua endpoint memakai envelope JSON dengan kunci `data`:

| Endpoint | Status | Bentuk |
|---|---|---|
| `POST /api/register`, `POST /api/login` | `201` / `200` | `{"message": "...", "data": {"user": User, "token": "...", "token_type": "Bearer", "expires_in": 86400, "expires_at": "..."}}` |
| `POST /api/logout` | `200` | `{"message": "Logout berhasil."}` |
| `GET /api/user` | `200` | `{"data": User}` |
| `GET /api/categories` | `200` | `{"message": "...", "data": [Category...], "links": {...}, "meta": {...}}` |
| `POST /api/categories` | `201` + header `Location` | `{"message": "Kategori berhasil dibuat.", "data": Category}` |
| `GET /api/categories/{id}` | `200` | `{"data": Category}` |
| `PUT /api/categories/{id}` | `200` | `{"message": "Kategori berhasil diperbarui.", "data": Category}` |
| `DELETE /api/categories/{id}` | `204` | Tanpa body |
| `GET /api/transactions` | `200` | `{"message": "...", "data": [Transaction...], "links": {...}, "meta": {...}}` |
| `POST /api/transactions` | `201` + header `Location` | `{"message": "Transaksi berhasil dibuat.", "data": Transaction}` |
| `GET /api/transactions/{id}` | `200` | `{"data": Transaction}` |
| `PUT /api/transactions/{id}` | `200` | `{"message": "Transaksi berhasil diperbarui.", "data": Transaction}` |
| `DELETE /api/transactions/{id}` | `204` | Tanpa body |
| `GET /api/budget-periods` | `200` | `{"message": "...", "data": [BudgetPeriod...], "links": {...}, "meta": {...}}` |
| `POST /api/budget-periods` | `201` + header `Location` | `{"message": "Periode anggaran berhasil dibuat.", "data": BudgetPeriod}` |
| `GET /api/budget-periods/{id}` | `200` | `{"data": BudgetPeriod}` (resource langsung, tanpa `message`) |
| `PUT /api/budget-periods/{id}` | `200` | `{"message": "Periode anggaran berhasil diperbarui.", "data": BudgetPeriod}` |
| `DELETE /api/budget-periods/{id}` | `204` | Tanpa body |
| `POST /api/budget-periods/{id}/{approve,activate,complete}` | `200` | `{"message": "Rencana anggaran berhasil disetujui." / "Periode anggaran berhasil diaktifkan." / "Periode anggaran berhasil diselesaikan.", "data": BudgetPeriod}` |
| `GET /api/budget-periods/{id}/budgets` | `200` | `{"message": "Daftar alokasi anggaran berhasil diambil.", "data": [Budget...], "links": {...}, "meta": {...}}` |
| `POST /api/budget-periods/{id}/budgets` | `201` + header `Location` | `{"message": "Alokasi anggaran berhasil ditambahkan.", "data": Budget}` |
| `PUT /api/budget-periods/{id}/budgets/{budgetId}` | `200` | `{"message": "Alokasi anggaran berhasil diperbarui.", "data": Budget}` |
| `DELETE /api/budget-periods/{id}/budgets/{budgetId}` | `204` | Tanpa body |
| `POST /api/budget-periods/{id}/recommendations` | `200` | `{"message": "Rekomendasi anggaran berhasil dihitung.", "data": BudgetRecommendation}` |
| `GET /api/budget-periods/{id}/summary` | `200` | `{"message": "Ringkasan periode anggaran berhasil diambil.", "data": BudgetSummary}` |
| `GET /api/budget-periods/{id}/revisions` | `200` | `{"message": "Riwayat perubahan anggaran berhasil diambil.", "data": [BudgetRevision...], "links": {...}, "meta": {...}}` |

Aturan domain anggaran dilaporkan dengan status `422` dan `{message, code, errors?}` tanpa `code: VALIDATION_ERROR` (detail kode di [errors.md](./errors.md)).

### Bentuk Resource

- `User`: `id`, `name`, `email`, `email_verified_at`, `created_at`, `updated_at`. Kolom sensitif (`password`, `remember_token`, token mentah di luar respons penerbitan) tidak pernah disertakan.
- `Category`: `id`, `name` (maks 50), `type` (`income`|`expense`), `created_at`, `updated_at`. `user_id` tidak disertakan.
- `Transaction`: `id`, `category_id`, `amount` (string desimal dua angka di belakang koma, mis. `"125000.50"`, dari kolom `DECIMAL(15,2)`), `description` (string nullable, maks 255), `date` (`YYYY-MM-DD`), `category` (objek `Category` hasil eager load), `created_at`, `updated_at`. Tidak ada kolom/field `type` pada transaksi; tipe diturunkan dari `category.type`. `user_id` tidak disertakan.
- `BudgetPeriod`: `id`, `name` (maks 100), `start_date`, `end_date` (`YYYY-MM-DD`), `initial_amount` (string desimal `DECIMAL(15,2)`), `status` (`draft|active|completed`), `approved_at`/`activated_at`/`completed_at` (ISO-8601/null), `budgets_count`, `created_at`, `updated_at`. `user_id` tidak disertakan.
- `Budget`: `id`, `budget_period_id`, `category_id`, `planned_amount` (string), `alert_threshold` (string persentase, mis. `"80.00"`), `category` (`Category`), `created_at`, `updated_at`.
- `BudgetRevision`: `id`, `budget_period_id`, `budget_id` (nullable), `category_id` (nullable), `category_name` (snapshot), `action` (`created|updated|deleted`), `planned_amount_before`/`after`, `alert_threshold_before`/`after` (string/nullable), `created_at`. `user_id` tidak disertakan di resource meski tercatat di tabel.
- `BudgetRecommendation`: `budget_period_id`, `initial_amount`, `total_recommended`, `unallocated_amount`, `data_source` (`historical|estimate`), `history_period_count` (0–3), `categories[]` berisi `category_id`, `category_name`, `recommended_amount`, `recommendation_reason`, `priority` (bool), `data_source`, `confidence` (`medium|low`). Respons tidak mengubah/menyimpan tabel `budgets`.
- `BudgetSummary`: `period` (`BudgetPeriod`), `initial_amount`, `actual_income`, `available_funds`, `total_planned_expenses`, `total_actual_expenses`, `remaining_funds`, `unallocated_funds`, `remaining_planned_budget`, `budget_utilization_percentage` (string/null), `remaining_days` (int), `daily_spending_limit` (string), `daily_spending_status` (`available|deficit|no_funds|period_ended`), `status_counts {safe,near_limit,exceeded,unallocated}`, `categories[]` (`category_id`, `category_name`, `has_budget`, `planned_amount`, `actual_amount`, `remaining_amount`, `utilization_percentage`, `alert_threshold`, `status`), `daily_spending[]` (`date`, `amount`, `cumulative_amount` — satu entri per tanggal periode, pengeluaran saja), `alerts[]` (`category_id`, `category_name`, `status`, `message`, `utilization_percentage`).

### Paginasi

Respons daftar (`GET /api/categories`, `GET /api/transactions`, `GET /api/budget-periods`, `GET /api/budget-periods/{id}/budgets`, `GET /api/budget-periods/{id}/revisions`) memakai paginator Laravel dengan `withQueryString()`:

```json
{
  "links": { "first": "...", "last": "...", "prev": null, "next": null },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "path": "http://localhost:8000/api/transactions",
    "per_page": 15,
    "to": 4,
    "total": 4
  }
}
```

- Kategori: `per_page` default 50, minimum 1, maksimum 100; urutan `type`, `name`, `id`.
- Transaksi: `per_page` default 15, minimum 1, maksimum 100; urutan `sort_by` (default `date`) + `sort_direction` (default `desc`), tie-breaker `id desc`. Halaman di luar jangkauan mengembalikan `data: []` dengan `meta.total` tetap.
- Periode anggaran: `per_page` default 15, minimum 1, maksimum 100; urutan `sort_by` (`start_date` default|`end_date`|`created_at`) + `sort_direction` (default `desc`), tie-breaker `id desc`; filter `status`.
- Alokasi anggaran: `per_page` default 50, minimum 1, maksimum 100; urutan `id asc`.
- Revisi anggaran: `per_page` tetap 20; urutan `id desc`.

### Validasi Utama

- Kategori: `name` wajib string 2–50 karakter setelah trim; unik tanpa membedakan huruf besar/kecil per `(user_id, type)` (validasi aplikasi `LOWER(name)` + unique index `(user_id, type, name)`); `type` wajib `income`/`expense`. Mengubah `type` kategori yang memiliki transaksi → `422` pada `errors.type`.
- Transaksi: `category_id` wajib integer milik pengguna; `amount` wajib string angka positif maksimal 13 digit bulat + maksimal 2 desimal (`^\d{1,13}(\.\d{1,2})?$`) dan `> 0` (integer/float JSON dinormalisasi ke string); `description` opsional string maks 255, di-trim, kosong → `null`; `date` wajib `YYYY-MM-DD` valid. `user_id` di body diabaikan.
- Filter transaksi: `search` maks 100, `category_id` integer ≥ 1, `type` enum, `start_date`/`end_date` format `Y-m-d`, `month` `YYYY-MM`, `year` 1900–2100, `sort_by` enum, `sort_direction` enum, `page` ≥ 1, `per_page` 1–100. `end_date < start_date` → `422` pada `errors.end_date`.
- Hapus kategori yang masih memiliki transaksi atau alokasi anggaran → `422` dengan `code: CATEGORY_IN_USE` dan `errors.category`.
- Periode anggaran: `name` string 2–100 setelah trim, `start_date`/`end_date` format `Y-m-d` dan `end_date >= start_date`, `initial_amount` string non-negatif regex `^\d{1,13}(\.\d{1,2})?$`; tanggal inklusif tidak boleh tumpang tindih antar-periode pengguna; `status` dari body diabaikan saat create (`draft`); list filter `status` enum dan `sort_by`/`sort_direction` enum.
- Alokasi anggaran: `category_id` kategori pengeluaran milik pengguna (integer); `planned_amount` regex `^\d{1,13}(\.\d{1,2})?$`; `alert_threshold` opsional regex `^\d{1,3}(\.\d{1,2})?$` dengan rentang 1–100 (default `80.00` saat create; `PUT` minimal salah satu field dan yang tidak dikirim mempertahankan nilai lama); total alokasi ≤ `initial_amount`; unique per periode+kategori.
- Rekomendasi: `category_ids` array 1–100 integer unik kategori pengeluaran milik pengguna; `priority_category_ids` array opsional ≤100 unik dan harus subset `category_ids`; hanya periode draf; memakai AI (OpenAI-compatible) dengan validasi server dan fallback deterministik; tidak disimpan otomatis.
- Aksi periode: `approve` butuh minimal satu alokasi; `activate` butuh `approved_at` dan tidak ada periode aktif lain; `complete` hanya untuk periode aktif. Semua perubahan status memakai transaksi database + `lockForUpdate()`.

### Route BFF Next.js

Route BFF memakai bentuk serupa namun tidak pernah meneruskan `token` ke browser: `POST /api/auth/register` (`201`) dan `POST /api/auth/login` (`200`) mengembalikan `{"message": "...", "data": User}`; `GET /api/auth/me` mengembalikan `{"data": User}`. Route BFF `/api/categories*`, `/api/transactions*`, dan `/api/budget-periods*` meneruskan envelope backend (disaring dari kunci sensitif); aksi `POST` tanpa body (`approve`/`activate`/`complete`) menerima body kosong, sedangkan ID dinamis wajib angka positif (`404 NOT_FOUND` bila tidak valid).

## Penamaan

- Path API memakai kebab-case dan jamak untuk koleksi: `/api/transactions`, `/api/categories`, `/api/budget-periods`.
- Field JSON memakai snake_case mengikuti nama kolom database Laravel (`email_verified_at`, `category_id`, `created_at`, `updated_at`, `budget_period_id`, `planned_amount`, `alert_threshold`).
- Kode error mesin memakai `UPPER_SNAKE_CASE` (`UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `VALIDATION_ERROR`, `NOT_FOUND`, `CATEGORY_IN_USE`, `TOO_MANY_REQUESTS`, `PERIOD_OVERLAP`, `ALLOCATION_LIMIT_EXCEEDED`, dst.).
