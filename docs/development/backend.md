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
│   ├── Http/Controllers/Controller.php  # base controller kosong
│   ├── Models/User.php                  # satu-satunya model
│   └── Providers/AppServiceProvider.php # kosong
├── bootstrap/app.php                    # routing web+api, JSON exceptions, health /up
├── config/                              # app, auth, cors, database, sanctum, session, ...
├── database/migrations/                 # 4 berkas, 9 tabel bawaan
├── routes/                              # api.php (1 route), web.php (1 route), console.php
└── tests/                               # ExampleTest (Feature & Unit)
```

Belum ada: controller fitur, `app/Http/Requests`, `app/Http/Resources`, middleware kustom, model `Category`/`Transaction`.

## Alur Request Aktual

`GET /api/user` → router (`routes/api.php`) → middleware `auth:sanctum` → closure mengembalikan `$request->user()` → serialisasi model (kolom `$hidden` dibuang) → JSON; kegagalan auth menghasilkan `401`. Error pada `api/*` selalu JSON berkat `shouldRenderJsonWhen` di `bootstrap/app.php`. Rincian: [../api/errors.md](../api/errors.md).

## Menjalankan &amp; Test

Dari `finance-backend/`:

```bash
composer install
php artisan key:generate   # sekali, mengisi APP_KEY di .env
php artisan migrate
php artisan serve          # http://localhost:8000
php artisan test           # PHPUnit (SQLite :memory:)
```

Skrip composer juga menyediakan `composer setup` (install + migrate + build frontend bawaan Laravel) dan `composer dev`; untuk proyek ini lebih jelas menjalankan perintah di atas secara eksplisit.

## Pola yang Direkomendasikan untuk Fitur Baru (Usulan)

Saat endpoint fitur dibangun: satu Form Request per operasi tulis, otorisasi/isolasi lewat relasi `user()` (jangan percaya `user_id` dari body), API Resource untuk bentuk respons, dan pembaruan [../api/openapi.yaml](../api/openapi.yaml) dalam commit yang sama.
