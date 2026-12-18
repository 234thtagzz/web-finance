# Personal Finance Management — Backend (Laravel)

REST API Personal Finance Management: Laravel ^13.17, PHP ^8.3, Laravel Sanctum ^4.0, MySQL `finance_db`.

## Menjalankan

```bash
composer install
cp .env.example .env    # sesuaikan DB_* untuk MySQL; FRONTEND_URL & SANCTUM_EXPIRATION opsional
php artisan key:generate
php artisan migrate
php artisan serve       # http://localhost:8000
php artisan test        # PHPUnit, SQLite :memory:
```

## Endpoint Fase 1

| Method | Path | Autentikasi | Keterangan |
|---|---|---|---|
| `POST` | `/api/register` | — (throttle 10/menit/IP) | Registrasi + terbitkan token Sanctum (`201`) |
| `POST` | `/api/login` | — (throttle 10/email+IP &amp; 30/IP per menit) | Login + terbitkan token (`200`), kredensial salah `401 INVALID_CREDENTIALS` |
| `POST` | `/api/logout` | `auth:sanctum` | Cabut token aktif |
| `GET` | `/api/user` | `auth:sanctum` | Profil pengguna (`{"data": user}`) |
| `GET` | `/up` | — | Health check |

Token kedaluwarsa sesuai `SANCTUM_EXPIRATION` (menit, default 1440). Error JSON seragam: `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `VALIDATION_ERROR`, `TOO_MANY_REQUESTS`. CORS hanya mengizinkan `FRONTEND_URL` (default `http://localhost:3000`).

Dokumentasi API lengkap: [../docs/api/README.md](../docs/api/README.md) dan [../docs/api/openapi.yaml](../docs/api/openapi.yaml). Panduan backend: [../docs/development/backend.md](../docs/development/backend.md).
