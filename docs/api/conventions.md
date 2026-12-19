# Konvensi API

Konvensi berikut adalah yang **benar-benar berlaku** dari konfigurasi dan route saat ini.

## Umum

| Aspek | Konvensi aktual | Sumber |
|---|---|---|
| Base URL dev | `http://localhost:8000` | `php artisan serve`, `APP_URL` |
| Prefiks API | `/api` | `bootstrap/app.php` (`api: routes/api.php`) |
| Format | JSON untuk request `Accept: application/json` | Header bawaan klien + `shouldRenderJsonWhen` |
| Health check | `GET /up` | Registrasi `health` di `bootstrap/app.php` |

## Autentikasi

- Skema: HTTP Bearer (`Authorization: Bearer <token>`), didefinisikan di OpenAPI sebagai `bearerAuth`.
- Endpoint terproteksi memakai middleware `auth:sanctum`.
- Kegagalan autentikasi selalu `401 {"message":"Unauthenticated."}`.

## CORS (`config/cors.php`)

| Pengaturan | Nilai |
|---|---|
| `paths` | `api/*`, `sanctum/csrf-cookie` |
| `allowed_origins` | `http://localhost:3000` |
| `allowed_methods` / `allowed_headers` | `*` |
| `supports_credentials` | `true` |

## Respons Sukses

Tidak ada envelope. `GET /api/user` mengembalikan serialisasi model `User` apa adanya (atribut yang tidak di-`$hidden`). Penambahan envelope atau API Resource di masa depan harus diperbarui di [openapi.yaml](./openapi.yaml) pada commit yang sama.

## Penamaan

- Path API memakai kebab-case dan jamak untuk koleksi (rencana: `/api/periods`, `/api/categories`, `/api/transactions`, `/api/budgets`).
- Field JSON memakai snake_case mengikuti nama kolom database Laravel (`email_verified_at`, `created_at`, `updated_at`).
