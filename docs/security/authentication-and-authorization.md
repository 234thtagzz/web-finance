# Autentikasi & Otorisasi

## Autentikasi

- Endpoint terproteksi saat ini: `GET /api/user`, `POST /api/logout`, serta seluruh `/api/categories*`, `/api/transactions*`, dan `/api/budget-periods*` (termasuk `/budgets`, `/recommendations`, `/summary`, `/revisions`, `/approve`, `/activate`, `/complete`). Semua dijaga middleware `auth:sanctum`; rute keuangan ditambah `throttle:finance` (120 permintaan/menit per `user_id`, fallback IP).
- `POST /api/register` dan `POST /api/login` menerbitkan Personal Access Token Sanctum dengan `expires_at` eksplisit. Masa berlaku diatur `config/sanctum.php` (`expiration`, default `SANCTUM_EXPIRATION=1440` menit / 24 jam; nilai `<= 0` menonaktifkan kedaluwarsa).
- Sanctum memeriksa guard `web` untuk domain stateful, kemudian Bearer Token. Token personal disimpan ter-hash di `personal_access_tokens` dengan kolom `tokenable_*`, `abilities` (`["*"]`), `last_used_at`, `expires_at`.
- Login dengan kredensial salah selalu mengembalikan `401 INVALID_CREDENTIALS` dengan pesan generik `"Email atau kata sandi salah."` sehingga tidak membocorkan keberadaan email.
- Logout (`AuthController::logout`) menghapus token yang dipakai request aktif saja; sesi lain milik pengguna tetap berlaku sampai kedaluwarsa.
- Rate limiting: login 10/menit per email+IP dan 30/menit per IP; register 10/menit per IP; fitur keuangan (`finance`, mencakup kategori/transaksi/anggaran) 120/menit per `user_id` / fallback IP (`AppServiceProvider`). Melebihi batas → `429 TOO_MANY_REQUESTS` + `Retry-After`.

## Penyimpanan Token di Frontend

- Browser **tidak pernah** menerima token Sanctum. Token hanya ada di sisi server Next.js dan disimpan pada cookie `finance_session` dengan atribut `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` saat `NODE_ENV=production`, dan `Max-Age` mengikuti `expires_in`.
- Route handler BFF `/api/auth/*` memanggil backend via `API_BASE_URL` dengan header `Authorization: Bearer <token>`; interceptor Axios di browser tidak menambahkan token apa pun.
- Request mutasi (`POST`/`PUT`/`PATCH`/`DELETE`) ke BFF (`/api/auth/*`, `/api/categories*`, `/api/transactions*`, `/api/budget-periods/**`) memeriksa kecocokan `Origin` dan `Host` (`lib/auth/origin.ts`, `lib/api/finance-proxy.ts`) dan menolak origin asing dengan `403`. Ini lapisan pertahanan tambahan di luar `SameSite=Lax`.
- Route keuangan BFF menyaring kunci sensitif (`token`, `password`, `remember_token`, dsb.) dari payload dan respons backend sebelum dikirim ke browser (`lib/finance/payload.ts`).
- BFF memvalidasi ID dinamis sebagai bilangan bulat positif; ID tidak valid → `404 NOT_FOUND` sebelum mencapai backend. Query GET (filter/paginasi) diteruskan utuh.
- BFF meneruskan `401` dari backend sekaligus menghapus cookie sesi.
- Logout di BFF selalu menghapus cookie meskipun backend tidak dapat dihubungi atau token sudah kedaluwarsa.

## Otorisasi

Belum ada sistem role/permission, policy, atau gate di source code. Model `User` tidak mengimplementasikan `MustVerifyEmail`, jadi verifikasi email tidak ditegakkan. Otorisasi yang ada: gerbang login (token valid atau `401`) dan **kepemilikan data** untuk kategori, transaksi, dan seluruh sumber daya anggaran:

- Kategori/transaksi: query melalui `$request->user()->categories()` / `transactions()`; resource milik pengguna lain → `404 NOT_FOUND` generik. `category_id` transaksi harus milik pengguna yang sama (`422`).
- Periode anggaran: list/create/update/delete/approve/activate/complete dibatasi periode milik pengguna; periode asing → `404 NOT_FOUND`.
- Alokasi anggaran: periode harus milik pengguna dan `budgetId` harus bagian dari periode tersebut; `category_id` harus kategori pengeluaran milik pengguna (`CATEGORY_NOT_FOUND`/`CATEGORY_NOT_EXPENSE`).
- Rekomendasi: `category_ids`/`priority_category_ids` harus kategori pengeluaran milik pengguna; selain itu `422 CATEGORY_NOT_ELIGIBLE`/validasi.
- Ringkasan & revisi: periode milik pengguna; ringkasan hanya membaca transaksi dengan `user_id` pemilik periode; revisi hanya baris periode tersebut.
- Aksi status mengunci baris pengguna/periode di transaksi database agar hanya satu periode aktif dan transisi status konsisten.

Detail: [../features/periods.md](../features/periods.md), [../features/daily-safe-amount.md](../features/daily-safe-amount.md), [../architecture/decisions/ADR-0004-budget-lifecycle-and-monitoring.md](../architecture/decisions/ADR-0004-budget-lifecycle-and-monitoring.md).

## Hashing Kata Sandi

Cast `'password' => 'hashed'` membuat Laravel melakukan hashing bcrypt otomatis setiap kali atribut diisi. Kebijakan kata sandi registrasi: minimal 8 karakter, mengandung huruf dan angka, serta `confirmed` (`RegisterRequest`). Factory pengujian memakai `Hash::make(...)`. `BCRYPT_ROUNDS` adalah variabel `.env` (produksi sebaiknya memakai kekuatan default Laravel atau lebih tinggi).

## Isolasi Data

Token terikat ke satu `User` melalui relasi polimorfik `tokenable`. Endpoint auth mengembalikan data `$request->user()`. Endpoint keuangan mengambil data lewat relasi `$request->user()->categories()/transactions()/budgetPeriods()`; service anggaran memverifikasi kepemilikan periode/alokasi dan tidak pernah membaca `user_id` dari body. Isolasi antar-pengguna diuji di `CategoryIsolationTest`, `TransactionIsolationTest`, `BudgetPeriodTest`, `BudgetAllocationTest`, `BudgetRecommendationTest`, dan `BudgetMonitoringTest`. Lihat [data-protection.md](./data-protection.md).
