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
│   ├── Http/Controllers/Controller.php        # base controller kosong
│   ├── Models/User.php                        # satu-satunya model
│   └── Providers/AppServiceProvider.php       # kosong
├── bootstrap/app.php                          # routing web+api, render JSON auth/validasi/throttle/404, health /up
├── config/                                    # app, auth, cors, database, sanctum, session, ...
├── database/
│   ├── factories/UserFactory.php
│   └── migrations/                            # 4 berkas, 9 tabel bawaan Laravel
├── routes/                                    # api.php (1 route: GET /user), web.php, console.php
└── tests/
    ├── Feature/ExampleTest.php
    └── Unit/ExampleTest.php
```

Belum ada: controller auth (register/login/logout), model/migration `Category`, `Transaction`, `Period`, `Budget`, Form Request, API Resource, middleware kustom, endpoint keuangan.

## Alur Request Aktual

- `GET /api/user` → `auth:sanctum` → route closure mengembalikan `$request->user()` → `User` model (dengan `password` & `remember_token` disembunyikan) → JSON `200`.
- Tanpa token yang valid → `401 {"message":"Unauthenticated."}`.

Exception pada `api/*` dirender JSON oleh `bootstrap/app.php` dengan kode error bawaan Laravel (detail: [../api/errors.md](../api/errors.md)).

## Menjalankan & Test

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
- Otorisasi/isolasi lewat relasi `$request->user()` (jangan percaya `user_id` dari body); untuk `PUT`, cek kepemilikan di `prepareForValidation()` sebelum validasi.
- API Resource untuk bentuk respons dan perbarui [../api/openapi.yaml](../api/openapi.yaml) pada commit yang sama.
- Nominal uang divalidasi sebagai string aman (hindari konversi float) dan dikembalikan sebagai string desimal.
- Test Feature untuk happy path, validasi, autentikasi, rate limit, dan isolasi antar-pengguna.
