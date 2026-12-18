# Panduan Backend (Laravel)

## Stack Aktual

| Item | Nilai | Sumber |
|---|---|---|
| Framework | Laravel ^13.17, PHP ^8.3 | `finance-backend/composer.json` |
| Auth API | Laravel Sanctum ^4.0 | `composer.json`, `config/sanctum.php` |
| ORM | Eloquent | `app/Models/User.php` |
| Dev tooling | PHPUnit ^12.5, Pint, Pail, Faker | `require-dev` |

## Struktur Relevan Aktual

```text
finance-backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/AuthController.php   # register, login, logout, issueToken
│   │   ├── Controllers/Api/UserController.php   # GET /api/user
│   │   ├── Requests/Auth/RegisterRequest.php    # validasi + normalisasi + pesan Indonesia
│   │   ├── Requests/Auth/LoginRequest.php
│   │   └── Resources/UserResource.php           # kolom aman user
│   ├── Models/User.php                          # HasApiTokens, atribut Fillable/Hidden, cast hashed
│   └── Providers/AppServiceProvider.php         # RateLimiter login & register
├── bootstrap/app.php                            # routing web+api, render JSON auth/validasi/throttle, health /up
├── config/                                      # app, auth, cors (FRONTEND_URL), sanctum (expiration), database, ...
├── database/migrations/                         # 4 berkas, 9 tabel bawaan
├── routes/                                      # api.php (4 route), web.php, console.php
└── tests/
    ├── Feature/Auth/{Registration,Login,Logout,CurrentUser,TokenExpiration}Test.php
    └── Feature/ExampleTest.php, Unit/ExampleTest.php
```

Belum ada: model/controller/migration `Category`/`Transaction`/`Budget`, endpoint ringkasan dashboard, verifikasi email/reset password, policy/gate role.

## Alur Request Aktual

- `POST /api/register` → `throttle:register` → `RegisterRequest` (trim name, lowercase email, rules) → `AuthController::register` (buat user, `createToken` dengan `expires_at`) → `201` envelope `{message, data:{user, token, token_type, expires_in, expires_at}}`.
- `POST /api/login` → `throttle:login` (10/menit per email+IP, 30/menit per IP) → `LoginRequest` → `Hash::check`; gagal `401 INVALID_CREDENTIALS` pesan generik; sukses `200` envelope sama.
- `POST /api/logout` → `auth:sanctum` → hapus token aktif → `200 {"message":"Logout berhasil."}`.
- `GET /api/user` → `auth:sanctum` → `UserController::show` → `UserResource` → `200 {"data": user}`.

Exception pada `api/*` dirender JSON oleh `bootstrap/app.php` dengan kode `UNAUTHENTICATED`, `VALIDATION_ERROR`, `TOO_MANY_REQUESTS`. Rincian: [../api/errors.md](../api/errors.md) dan [../api/authentication.md](../api/authentication.md).

## Menjalankan &amp; Test

Dari `finance-backend/`:

```bash
composer install
php artisan key:generate   # sekali, mengisi APP_KEY di .env
php artisan migrate
php artisan serve          # http://localhost:8000
php artisan test           # PHPUnit (SQLite :memory:)
```

Skrip composer juga menyediakan `composer setup` dan `composer dev`; untuk proyek ini lebih jelas menjalankan perintah di atas secara eksplisit.

## Pola untuk Fitur Baru (Wajib Diikuti)

- Satu Form Request per operasi tulis; pesan validasi berbahasa Indonesia.
- Otorisasi/isolasi lewat relasi `$request->user()` (jangan percaya `user_id` dari body).
- API Resource untuk bentuk respons dalam envelope `{message?, data}` dan perbarui [../api/openapi.yaml](../api/openapi.yaml) pada commit yang sama.
- Test Feature untuk happy path, validasi, autentikasi, rate limit, dan isolasi antar-pengguna.
