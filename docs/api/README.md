# Referensi API

## Sumber Kebenaran

Spesifikasi mesin-terbaca ada di [openapi.yaml](./openapi.yaml) (OpenAPI 3.1). Spesifikasi itu diturunkan langsung dari `finance-backend/routes/api.php`, Form Request, controller, dan API Resource di `finance-backend/app/Http/`.

## Endpoint yang Tersedia

| Method | Path | Autentikasi | Rate limit | Deskripsi |
|---|---|---|---|---|
| `POST` | `/api/register` | — | 10/menit per IP | Daftar akun dan terbitkan token Sanctum |
| `POST` | `/api/login` | — | 10/menit per email+IP dan 30/menit per IP | Login dan terbitkan token Sanctum |
| `POST` | `/api/logout` | Bearer Sanctum | — | Cabut token yang sedang dipakai |
| `GET` | `/api/user` | Bearer Sanctum | — | Profil pengguna yang sedang login |
| `GET` | `/api/categories` | Bearer Sanctum | `throttle:finance` 120/menit | Daftar kategori milik pengguna; filter `type`; paginasi (`per_page` default 50, maks 100) |
| `POST` | `/api/categories` | Bearer Sanctum | `throttle:finance` 120/menit | Buat kategori (`201` + `Location`); nama unik per pengguna+tipe (case-insensitive) |
| `GET` | `/api/categories/{id}` | Bearer Sanctum | `throttle:finance` 120/menit | Ambil kategori milik pengguna (`404 NOT_FOUND` generik untuk milik orang lain) |
| `PUT` | `/api/categories/{id}` | Bearer Sanctum | `throttle:finance` 120/menit | Perbarui kategori; tipe tidak bisa diubah bila sudah dipakai transaksi |
| `DELETE` | `/api/categories/{id}` | Bearer Sanctum | `throttle:finance` 120/menit | Hapus kategori (`204`); `422 CATEGORY_IN_USE` bila masih memiliki transaksi |
| `GET` | `/api/transactions` | Bearer Sanctum | `throttle:finance` 120/menit | Daftar transaksi milik pengguna; cari/filter/urutkan/paginasi (`per_page` default 15, maks 100) |
| `POST` | `/api/transactions` | Bearer Sanctum | `throttle:finance` 120/menit | Catat transaksi (`201` + `Location`); `category_id` harus milik pengguna yang sama |
| `GET` | `/api/transactions/{id}` | Bearer Sanctum | `throttle:finance` 120/menit | Ambil transaksi beserta kategori (`404 NOT_FOUND` untuk milik orang lain) |
| `PUT` | `/api/transactions/{id}` | Bearer Sanctum | `throttle:finance` 120/menit | Perbarui transaksi; kepemilikan dicek sebelum validasi (`404` untuk milik orang lain) |
| `DELETE` | `/api/transactions/{id}` | Bearer Sanctum | `throttle:finance` 120/menit | Hapus transaksi (`204`) |
| `GET` | `/api/budget-periods` | Bearer Sanctum | `throttle:finance` 120/menit | Daftar periode anggaran; filter `status`, sort `start_date|end_date|created_at`, paginasi (`per_page` default 15, maks 100) |
| `POST` | `/api/budget-periods` | Bearer Sanctum | `throttle:finance` 120/menit | Buat periode draf (`201` + `Location`); rentang tidak boleh tumpang tindih (`PERIOD_OVERLAP`) |
| `GET` | `/api/budget-periods/{id}` | Bearer Sanctum | `throttle:finance` 120/menit | Ambil periode milik pengguna (`{data}`; milik orang lain → `404 NOT_FOUND`) |
| `PUT` | `/api/budget-periods/{id}` | Bearer Sanctum | `throttle:finance` 120/menit | Ubah periode **draf**; aktif/selesai → `422 PERIOD_NOT_EDITABLE` |
| `DELETE` | `/api/budget-periods/{id}` | Bearer Sanctum | `throttle:finance` 120/menit | Hapus periode draf (`204`); ditolak bila ada transaksi di rentang (`PERIOD_HAS_TRANSACTIONS`) atau bukan draf (`PERIOD_NOT_DELETABLE`) |
| `POST` | `/api/budget-periods/{id}/approve` | Bearer Sanctum | `throttle:finance` 120/menit | Setujui rencana draf; butuh ≥1 alokasi (`PERIOD_HAS_NO_BUDGETS`) & total ≤ dana awal (`ALLOCATION_LIMIT_EXCEEDED`) |
| `POST` | `/api/budget-periods/{id}/activate` | Bearer Sanctum | `throttle:finance` 120/menit | Aktifkan draf yang sudah disetujui; hanya satu periode aktif per pengguna (`ACTIVE_PERIOD_EXISTS`) |
| `POST` | `/api/budget-periods/{id}/complete` | Bearer Sanctum | `throttle:finance` 120/menit | Selesaikan periode aktif (`completed`); hanya periode aktif (`PERIOD_NOT_ACTIVE`) |
| `GET` | `/api/budget-periods/{id}/budgets` | Bearer Sanctum | `throttle:finance` 120/menit | Daftar alokasi periode + `category`, urut `id`; paginasi (`per_page` default 50, maks 100) |
| `POST` | `/api/budget-periods/{id}/budgets` | Bearer Sanctum | `throttle:finance` 120/menit | Tambah alokasi (`201` + `Location`); kategori pengeluaran milik sendiri, unik per periode (`DUPLICATE_BUDGET_CATEGORY`), total ≤ dana awal |
| `PUT` | `/api/budget-periods/{id}/budgets/{budgetId}` | Bearer Sanctum | `throttle:finance` 120/menit | Ubah `planned_amount`/`alert_threshold`; minimal satu field; periode selesai read-only (`PERIOD_COMPLETED`) |
| `DELETE` | `/api/budget-periods/{id}/budgets/{budgetId}` | Bearer Sanctum | `throttle:finance` 120/menit | Hapus alokasi (`204`); pada periode aktif dicatat sebagai revisi `deleted` |
| `POST` | `/api/budget-periods/{id}/recommendations` | Bearer Sanctum | `throttle:finance` 120/menit | Hitung rekomendasi khusus draf (tidak menyimpan): analisis & perhitungan AI via provider OpenAI-compatible, validasi total ≤ dana awal di server, fallback deterministik (prioritas ×2, riwayat ≤3 periode selesai) bila AI gagal/nonaktif |
| `GET` | `/api/budget-periods/{id}/summary` | Bearer Sanctum | `throttle:finance` 120/menit | Ringkasan & pemantauan server-side: dana tersedia/sisa, batas belanja harian, status kategori, peringatan |
| `GET` | `/api/budget-periods/{id}/revisions` | Bearer Sanctum | `throttle:finance` 120/menit | Riwayat revisi alokasi periode aktif, urut terbaru, paginasi 20/halaman |

Semua endpoint `/api/categories*`, `/api/transactions*`, dan `/api/budget-periods*` berada di bawah middleware `auth:sanctum` lalu `throttle:finance` (120 permintaan/menit per `user_id`, fallback IP). ID route non-numerik/tidak ada → `404 NOT_FOUND` generik.

Aturan anggaran penting:

- Status periode: `draft` → (approve) → `draft` + `approved_at` → (activate) → `active` → (complete) → `completed`. Hanya satu periode `active` per pengguna. Perubahan alokasi pada draf menghapus `approved_at`; perubahan pada periode aktif mencatat `budget_revisions`; periode selesai read-only.
- Transaksi dipetakan ke periode berdasarkan `transactions.date` inklusif; transaksi di luar rentang tidak dihitung. Menghapus kategori yang masih dirujuk transaksi atau alokasi anggaran → `422 CATEGORY_IN_USE`.
- Ringkasan: `available_funds = initial_amount + actual_income`; `remaining_funds = available_funds - total_actual_expenses`; `unallocated_funds = available_funds - total_planned_expenses`; batas belanja harian = pembagian rata dana yang dapat dibelanjakan ke `remaining_days` (dibulatkan ke bawah per sen, `0.00` bila dana ≤ 0 atau hari tersisa 0). Status harian `available|deficit|no_funds|period_ended`; status kategori `safe|near_limit|exceeded|unallocated`; status harian/kategori dihitung server, bukan klien.
- Semua nominal adalah string desimal aman (`DECIMAL(15,2)`, perhitungan backend memakai integer sen lewat `App\\Support\\Money`). `alert_threshold` adalah persentase 1–100 (default `80.00`).

Filter transaksi didukung: `search` (deskripsi, LIKE), `category_id`, `type` (`income`/`expense` lewat tipe kategori), `start_date`, `end_date` (inklusif; `end_date >= start_date`), `month` (`YYYY-MM`), `year` (1900–2100), `sort_by` (`date` default, `amount`, `created_at`), `sort_direction` (`desc` default, `asc`), `page`, `per_page`. Transaksi tidak menyimpan kolom `type`; tipe selalu diturunkan dari `category.type`.

Bentuk respons: lihat [conventions.md](./conventions.md). Format error & kode: lihat [errors.md](./errors.md).

## Lapisan BFF Frontend (`/api/auth/*`, `/api/categories/*`, `/api/transactions/*`, `/api/budget-periods/*`)

Browser tidak memanggil backend Laravel secara langsung. Next.js menyediakan route handler same-origin yang memanggil backend lalu menyimpan token di cookie `HttpOnly`:

| Method | Path BFF | Meneruskan ke backend | Perilaku |
|---|---|---|---|
| `POST` | `/api/auth/register` | `POST /api/register` | Set cookie sesi; respons `{message, data: user}` tanpa token |
| `POST` | `/api/auth/login` | `POST /api/login` | Set cookie sesi; respons `{message, data: user}` tanpa token |
| `GET` | `/api/auth/me` | `GET /api/user` | Kembalikan `{data: user}`; hapus cookie bila `401` |
| `POST` | `/api/auth/logout` | `POST /api/logout` | Selalu hapus cookie; cabut token bila ada |
| `GET` | `/api/categories` | `GET /api/categories` + query string | Teruskan daftar kategori; query dipertahankan |
| `POST` | `/api/categories` | `POST /api/categories` | Buat kategori; cek origin; sanitasi payload |
| `GET`/`PUT`/`DELETE` | `/api/categories/{id}` | Method sama ke backend | Validasi ID angka positif (`404 NOT_FOUND` bila tidak valid); `204` diteruskan tanpa body |
| `GET` | `/api/transactions` | `GET /api/transactions` + query string | Teruskan daftar transaksi (semua filter/query dipertahankan) |
| `POST` | `/api/transactions` | `POST /api/transactions` | Catat transaksi; cek origin; sanitasi payload |
| `GET`/`PUT`/`DELETE` | `/api/transactions/{id}` | Method sama ke backend | Validasi ID angka positif; `404 NOT_FOUND` bila tidak valid; `204` tanpa body |
| `GET`/`POST` | `/api/budget-periods` | Method sama ke backend | Daftar/create periode; query GET dipertahankan; create cek origin & sanitasi payload |
| `GET`/`PUT`/`DELETE` | `/api/budget-periods/{id}` | Method sama ke backend | Validasi ID; `GET` mempertahankan query; `PUT` cek origin; `204` diteruskan tanpa body |
| `POST` | `/api/budget-periods/{id}/{approve,activate,complete}` | `POST` ke path sama | Aksi tanpa body wajib: body kosong diterima (`allowEmptyBody`), body objek tetap disaring; ID divalidasi; cek origin |
| `GET`/`POST` | `/api/budget-periods/{id}/budgets` | Method sama ke backend | Daftar/create alokasi; query GET dipertahankan; ID periode divalidasi |
| `PUT`/`DELETE` | `/api/budget-periods/{id}/budgets/{budgetId}` | Method sama ke backend | Validasi kedua ID angka positif; cek origin; `204` tanpa body |
| `POST` | `/api/budget-periods/{id}/recommendations` | `POST` ke path sama | Hitung rekomendasi; cek origin; sanitasi payload |
| `GET` | `/api/budget-periods/{id}/summary` | `GET` ke path sama | Ringkasan pemantauan; ID divalidasi |
| `GET` | `/api/budget-periods/{id}/revisions` | `GET` + query string | Riwayat revisi; ID divalidasi; query paginasi dipertahankan |

Route BFF keuangan (`lib/api/finance-proxy.ts`):

- Membaca token dari cookie sesi; bila tidak ada → `401 {"message":"Sesi tidak ditemukan.","code":"UNAUTHENTICATED"}` tanpa memanggil backend.
- Menolak request mutasi (`POST`/`PUT`/`PATCH`/`DELETE`) lintas origin (`Origin` tidak sama dengan `Host`) → `403 FORBIDDEN`.
- Untuk `GET`, meneruskan `request.nextUrl.search` ke backend sehingga filter/paginasi sampai utuh.
- Meneruskan error backend (`4xx`/`5xx`) dengan `message`, `code`, `errors`, dan `Retry-After`; bila backend merespons `401`, cookie sesi dihapus.
- Menyaring kunci sensitif (`token`, `access_token`, `plain_text_token`, `refresh_token`, `remember_token`, `password`, `password_confirmation`) secara rekursif sebelum mengirim JSON ke browser.
- Backend tidak dapat dihubungi → `503 SERVICE_UNAVAILABLE`; JSON sukses tidak valid → `502 BAD_GATEWAY`; body mutasi bukan objek JSON → `400 INVALID_REQUEST`.

Detail alur: [../architecture/data-flow.md](../architecture/data-flow.md) dan [../architecture/authentication-flow.md](../architecture/authentication-flow.md).

## Memanggil Endpoint Backend Langsung

```bash
# Register
curl -X POST http://127.0.0.1:8000/api/register \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"name":"Budi Santoso","email":"budi@example.com","password":"rahasia123","password_confirmation":"rahasia123"}'

# Profil dengan token dari respons register/login
curl http://127.0.0.1:8000/api/user \
  -H "Authorization: Bearer <sanctum_token>" \
  -H "Accept: application/json"

# Kategori
curl -X POST http://127.0.0.1:8000/api/categories \
  -H "Authorization: Bearer <sanctum_token>" -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"name":"Makan Harian","type":"expense"}'

curl "http://127.0.0.1:8000/api/categories?type=expense" \
  -H "Authorization: Bearer <sanctum_token>" -H "Accept: application/json"

# Transaksi
curl -X POST http://127.0.0.1:8000/api/transactions \
  -H "Authorization: Bearer <sanctum_token>" -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"category_id":1,"amount":"25000.50","description":"Makan siang","date":"2026-12-18"}'

curl "http://127.0.0.1:8000/api/transactions?type=expense&month=2026-12&sort_by=amount&sort_direction=desc" \
  -H "Authorization: Bearer <sanctum_token>" -H "Accept: application/json"

# Anggaran: buat periode draf, tambah alokasi, setujui, lalu lihat ringkasan
curl -X POST http://127.0.0.1:8000/api/budget-periods \
  -H "Authorization: Bearer <sanctum_token>" -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"name":"Uang saku Desember","start_date":"2026-12-01","end_date":"2026-12-31","initial_amount":"1500000.00"}'

curl -X POST http://127.0.0.1:8000/api/budget-periods/1/budgets \
  -H "Authorization: Bearer <sanctum_token>" -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"category_id":2,"planned_amount":"500000.00","alert_threshold":"80"}'

curl -X POST http://127.0.0.1:8000/api/budget-periods/1/approve \
  -H "Authorization: Bearer <sanctum_token>" -H "Accept: application/json"

curl "http://127.0.0.1:8000/api/budget-periods/1/summary" \
  -H "Authorization: Bearer <sanctum_token>" -H "Accept: application/json"
```

Tanpa token yang valid, endpoint terproteksi merespons `401 {"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}` (detail di [errors.md](./errors.md)).

## Dokumen Pendukung

| Dokumen | Isi |
|---|---|
| [authentication.md](./authentication.md) | Mekanisme Sanctum, konfigurasi, kedaluwarsa token, rate limit, batasan |
| [errors.md](./errors.md) | Format error, kode error, dan kode status |
| [conventions.md](./conventions.md) | Konvensi header, envelope JSON, CORS, penamaan |
| [openapi.yaml](./openapi.yaml) | Spesifikasi OpenAPI 3.1 seluruh endpoint aktual |
