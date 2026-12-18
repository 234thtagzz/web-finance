# Konvensi API

Konvensi berikut adalah yang **benar-benar berlaku** dari konfigurasi, route, dan controller saat ini.

## Umum

| Aspek | Konvensi aktual | Sumber |
|---|---|---|
| Base URL dev | `http://localhost:8000` | `php artisan serve`, `APP_URL` |
| Prefiks API | `/api` | `bootstrap/app.php` (`api: routes/api.php`) |
| Format | JSON untuk request `Accept: application/json` | Header bawaan klien + `shouldRenderJsonWhen` |
| Health check | `GET /up` | Registrasi `health` di `bootstrap/app.php` |

## Autentikasi

- Skema: HTTP Bearer (`Authorization: Bearer <token>`), didefinisikan di OpenAPI sebagai `bearerAuth`.
- Endpoint terproteksi memakai middleware `auth:sanctum`: `GET /api/user` dan `POST /api/logout`.
- Kegagalan autentikasi pada `api/*` selalu `401 {"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}`.
- Login dengan kredensial salah memakai `401 {"message":"Email atau kata sandi salah.","code":"INVALID_CREDENTIALS"}`.

## CORS (`config/cors.php`)

| Pengaturan | Nilai |
|---|---|
| `paths` | `api/*`, `sanctum/csrf-cookie` |
| `allowed_origins` | `env('FRONTEND_URL', 'http://localhost:3000')` |
| `allowed_methods` / `allowed_headers` | `*` |
| `supports_credentials` | `false` (autentikasi Bearer saja; tidak ada cookie lintas origin) |

## Respons Sukses

Semua endpoint Fase 1 memakai envelope JSON dengan kunci `data`:

| Endpoint | Status | Bentuk |
|---|---|---|
| `POST /api/register` | `201` | `{"message": "...", "data": {"user": User, "token": "...", "token_type": "Bearer", "expires_in": 86400, "expires_at": "..."}}` |
| `POST /api/login` | `200` | Sama dengan register |
| `POST /api/logout` | `200` | `{"message": "Logout berhasil."}` |
| `GET /api/user` | `200` | `{"data": User}` (dirender `UserResource`) |

`User` selalu berisi `id`, `name`, `email`, `email_verified_at`, `created_at`, `updated_at` (snake_case, waktu ISO-8601 UTC). Kolom sensitif (`password`, `remember_token`, token mentah di luar respons penerbitan) tidak pernah disertakan.

Route BFF Next.js memakai bentuk serupa namun tidak pernah meneruskan `token` ke browser: `POST /api/auth/register` (`201`) dan `POST /api/auth/login` (`200`) mengembalikan `{"message": "...", "data": User}`; `GET /api/auth/me` mengembalikan `{"data": User}`.

## Penamaan

- Path API memakai kebab-case dan jamak untuk koleksi (rencana: `/api/transactions`, `/api/categories`).
- Field JSON memakai snake_case mengikuti nama kolom database Laravel (`email_verified_at`, `created_at`, `updated_at`).
