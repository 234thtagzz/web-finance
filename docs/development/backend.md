# Panduan Backend (Laravel)

## Stack Aktual

| Item | Nilai | Sumber |
|---|---|---|
| Framework | Laravel ^13.17, PHP ^8.3 | `finance-backend/composer.json` |
| Auth API | Laravel Sanctum ^4.0 | `composer.json`, `config/sanctum.php` |
| ORM | Eloquent | `app/Models/*.php` |
| Dev tooling | PHPUnit ^12.5, Pint, Pail, Faker | `require-dev` |

## Struktur Relevan Aktual

```text
finance-backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/AuthController.php          # register, login, logout, issueToken
│   │   ├── Controllers/Api/UserController.php          # GET /api/user
│   │   ├── Controllers/Api/CategoryController.php      # CRUD kategori + CATEGORY_IN_USE
│   │   ├── Controllers/Api/TransactionController.php   # CRUD + filter/sort/paginasi transaksi
│   │   ├── Controllers/Api/BudgetPeriodController.php  # CRUD periode + approve/activate/complete
│   │   ├── Controllers/Api/BudgetController.php        # CRUD alokasi anggaran
│   │   ├── Controllers/Api/BudgetRecommendationController.php # rekomendasi AI + fallback
│   │   ├── Controllers/Api/BudgetSummaryController.php # ringkasan pemantauan
│   │   ├── Controllers/Api/BudgetRevisionController.php # riwayat revisi
│   │   ├── Requests/Auth/{RegisterRequest,LoginRequest}.php
│   │   ├── Requests/Category/{ListCategoriesRequest,StoreCategoryRequest,UpdateCategoryRequest}.php
│   │   ├── Requests/Transaction/{TransactionRequest,ListTransactionsRequest,StoreTransactionRequest,UpdateTransactionRequest}.php
│   │   ├── Requests/BudgetPeriod/{ListBudgetPeriodsRequest,BudgetPeriodRequest,StoreBudgetPeriodRequest,UpdateBudgetPeriodRequest}.php
│   │   ├── Requests/Budget/{ListBudgetsRequest,StoreBudgetRequest,UpdateBudgetRequest,RecommendationRequest}.php
│   │   └── Resources/{UserResource,CategoryResource,TransactionResource,BudgetPeriodResource,BudgetResource,BudgetRevisionResource}.php
│   ├── Models/{User,Category,Transaction,BudgetPeriod,Budget,BudgetRevision}.php
│   ├── Services/Budget/{BudgetPeriodService,BudgetAllocationService,BudgetRecommendationService,BudgetRecommendationAiClient,BudgetMonitoringService}.php
│   ├── Support/Money.php                               # integer sen, normalisasi/format, alokasi proporsional
│   ├── Exceptions/BudgetRuleViolation.php              # error domain anggaran 422 {message, code, errors?}
│   └── Providers/AppServiceProvider.php                # RateLimiter login, register, finance
├── bootstrap/app.php                                    # routing web+api, render JSON auth/validasi/throttle/notfound
├── config/                                              # app, auth, cors (FRONTEND_URL), sanctum (expiration), database, ...
├── database/
│   ├── factories/{UserFactory,CategoryFactory,TransactionFactory,BudgetPeriodFactory,BudgetFactory}.php
│   └── migrations/                                      # 9 berkas, 14 tabel
├── routes/                                              # api.php (29 operasi), web.php, console.php
└── tests/
    ├── Concerns/AuthenticatesUsers.php
    ├── Feature/Auth/{Registration,Login,Logout,CurrentUser,TokenExpiration}Test.php
    ├── Feature/Category/{CategoryTest,CategoryIsolationTest}.php
    ├── Feature/Transaction/{TransactionTest,TransactionIsolationTest,TransactionFilterTest}.php
    ├── Feature/BudgetPeriod/BudgetPeriodTest.php
    ├── Feature/Budget/{BudgetAllocationTest,BudgetRecommendationTest,BudgetMonitoringTest}.php
    └── Feature/ExampleTest.php, Unit/ExampleTest.php
```

Belum ada: endpoint agregasi/grafik dashboard lintas periode, ekspor laporan, verifikasi email/reset password, policy/gate role, ubah profil.

## Alur Request Aktual

- `POST /api/register` → `throttle:register` → `RegisterRequest` → `AuthController::register` → `201` envelope `{message, data:{user, token, token_type, expires_in, expires_at}}`.
- `POST /api/login` → `throttle:login` → `LoginRequest` → `Hash::check`; gagal `401 INVALID_CREDENTIALS`; sukses `200` envelope sama.
- `POST /api/logout` → `auth:sanctum` → hapus token aktif → `200 {"message":"Logout berhasil."}`.
- `GET /api/user` → `auth:sanctum` → `UserController::show` → `UserResource` → `200 {"data": user}`.
- `GET/POST /api/categories`, `GET/PUT/DELETE /api/categories/{id}` → `auth:sanctum` → `throttle:finance` → Form Request kategori → `CategoryController` → `CategoryResource`. Query lewat `$request->user()->categories()`. Delete ditolak `422 CATEGORY_IN_USE` bila masih dirujuk transaksi atau alokasi anggaran.
- `GET/POST /api/transactions`, `GET/PUT/DELETE /api/transactions/{id}` → `auth:sanctum` → `throttle:finance` → Form Request transaksi → `TransactionController` → `TransactionResource` (eager load `category`). Query lewat `$request->user()->transactions()`. `UpdateTransactionRequest` mengecek kepemilikan sebelum validasi (`404` untuk resource asing).
- `GET/POST /api/budget-periods`, `GET/PUT/DELETE /api/budget-periods/{id}`, `POST /api/budget-periods/{id}/{approve,activate,complete}` → `BudgetPeriodController` → `BudgetPeriodService` → `BudgetPeriodResource`. Kepemilikan periode dicek lewat Form Request/relasi pengguna; aturan overlap, status, dan satu periode aktif ada di service (transaksi database + `lockForUpdate`).
- `GET/POST /api/budget-periods/{id}/budgets`, `PUT/DELETE /api/budget-periods/{id}/budgets/{budgetId}` → `BudgetController` → `BudgetAllocationService` → `BudgetResource`. Kategori harus pengeluaran milik pengguna, unik per periode, total ≤ dana awal; perubahan draf membatalkan `approved_at`, perubahan periode aktif mencatat `budget_revisions`.
- `POST /api/budget-periods/{id}/recommendations` → `BudgetRecommendationController` → `BudgetRecommendationService` (hanya draf; tidak menulis database). Bila `AI_*` terkonfigurasi, `BudgetRecommendationAiClient` memanggil endpoint OpenAI-compatible `POST {AI_BASE_URL}/chat/completions` via HTTP client Laravel `Http::timeout(...)`; output AI divalidasi ketat di server (ID kategori lengkap/unik, nominal string desimal via `Money::toCents`, total diskalakan dengan `Money::allocateByWeights` bila melebihi dana awal), dan bila AI nonaktif/gagal/tidak valid, service memakai fallback deterministik.
- `GET /api/budget-periods/{id}/summary` → `BudgetSummaryController` → `BudgetMonitoringService` (membaca transaksi dalam rentang tanggal inklusif; menghitung integer sen, status, alert, batas harian, dan seri `daily_spending[]` per tanggal periode dari transaksi pengeluaran saja).
- `GET /api/budget-periods/{id}/revisions` → `BudgetRevisionController` → riwayat revisi terpaginasikan 20/halaman.
- ID route dibatasi `->whereNumber('id')`; path non-numerik/tidak ada → `404 {"message":"Data tidak ditemukan.","code":"NOT_FOUND"}`.

Exception pada `api/*` dirender JSON oleh `bootstrap/app.php` dengan kode `UNAUTHENTICATED`, `VALIDATION_ERROR`, `TOO_MANY_REQUESTS`, `NOT_FOUND`, dan `BudgetRuleViolation` untuk pelanggaran aturan domain anggaran (detail: [../api/errors.md](../api/errors.md), [../api/authentication.md](../api/authentication.md)).

## Menjalankan & Test

Dari `finance-backend/`:

```bash
composer install
php artisan key:generate   # sekali, mengisi APP_KEY di .env
php artisan migrate
php artisan serve          # http://localhost:8000
php artisan test           # PHPUnit (SQLite :memory:)
```

Skrip composer juga menyediakan `composer setup` dan `composer dev`; untuk proyek ini lebih jelas menjalankan perintah di atas secara eksplisit. Hasil verifikasi terakhir: **108 test, 1044 assertion lulus** (20 Desember 2026).

## Pola untuk Fitur Baru (Wajib Diikuti)

- Satu Form Request per operasi tulis; pesan validasi berbahasa Indonesia.
- Otorisasi/isolasi lewat relasi `$request->user()` (jangan percaya `user_id` dari body); untuk `PUT`/endpoint ber-ID, cek kepemilikan di `prepareForValidation()`/service sebelum validasi field.
- Logika domain yang melibatkan beberapa tabel/aturan status diletakkan di service (`app/Services/Budget/*`), bukan di controller.
- Uang selalu string desimal aman (`DECIMAL(15,2)`) dan dihitung dengan integer sen lewat `App\Support\Money`; jangan memakai `float` untuk nominal.
- Pelanggaran aturan domain gunakan `BudgetRuleViolation` (atau exception terpetakan) dengan kode `UPPER_SNAKE_CASE` yang terdokumentasi.
- API Resource untuk bentuk respons dalam envelope `{message?, data}` dan perbarui [../api/openapi.yaml](../api/openapi.yaml) pada commit yang sama.
- Test Feature untuk happy path, validasi, aturan domain, autentikasi, rate limit, paginasi/filter, dan isolasi antar-pengguna.
