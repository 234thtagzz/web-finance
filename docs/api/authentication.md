# Autentikasi API (Laravel Sanctum)

## Mekanisme

Autentikasi memakai Personal Access Token Laravel Sanctum: klien mengirim `Authorization: Bearer <token>`; middleware `auth:sanctum` memvalidasinya terhadap tabel `personal_access_tokens` (token tersimpan dalam bentuk hash).

Pada aplikasi web, klien API adalah **server Next.js** (route handler BFF `/api/auth/*`), bukan browser. Token Sanctum disimpan di cookie `finance_session` yang bersifat `HttpOnly`, `SameSite=Lax`, `Secure` saat production; browser hanya memanggil endpoint same-origin `/api/auth/*`.

## Endpoint

| Method & Path | Middleware | Perilaku |
|---|---|---|
| `POST /api/register` | `throttle:register` | Validasi `name`, `email` (unik), `password` (min 8 + huruf + angka + confirmed), buat user, terbitkan token, `201` |
| `POST /api/login` | `throttle:login` | Cek email + password; sukses terbitkan token `200`; gagal `401 INVALID_CREDENTIALS` dengan pesan generik |
| `POST /api/logout` | `auth:sanctum` | Hapus token yang dipakai request ini saja; `200 {"message":"Logout berhasil."}` |
| `GET /api/user` | `auth:sanctum` | Kembalikan `UserResource` dalam envelope `{data: user}` |

Implementasi: `app/Http/Controllers/Api/AuthController.php`, `app/Http/Controllers/Api/UserController.php`, `app/Http/Requests/Auth/{RegisterRequest,LoginRequest}.php`, `app/Http/Resources/UserResource.php`, `routes/api.php`.

### Bentuk Respons Penerbitan Token

`POST /api/register` (`201`) dan `POST /api/login` (`200`) sama-sama mengembalikan:

```json
{
  "message": "Login berhasil.",
  "data": {
    "user": {
      "id": 1,
      "name": "Budi Santoso",
      "email": "budi@example.com",
      "email_verified_at": null,
      "created_at": "2026-12-18T10:00:00.000000Z",
      "updated_at": "2026-12-18T10:00:00.000000Z"
    },
    "token": "1|plain-text-token",
    "token_type": "Bearer",
    "expires_in": 86400,
    "expires_at": "2026-12-19T10:00:00.000000Z"
  }
}
```

`token` hanya dikembalikan sekali di respons ini. `password` dan `remember_token` tidak pernah disertakan karena `UserResource` hanya memilih kolom aman dan model juga menandainya `#[Hidden]`.

## Konfigurasi Aktual (`finance-backend/config/sanctum.php`)

| Pengaturan | Nilai | Makna |
|---|---|---|
| `stateful` | `localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1` + URL aplikasi (+ env `SANCTUM_STATEFUL_DOMAINS`) | Domain yang diperlakukan stateful (cookie sesi) |
| `guard` | `['web']` | Guard session dicek lebih dulu sebelum Bearer Token |
| `expiration` | `(int) env('SANCTUM_EXPIRATION', 1440)` menit | Token kedaluwarsa setelah 24 jam secara default; `<= 0` menonaktifkan kedaluwarsa |
| `token_prefix` | env `SANCTUM_TOKEN_PREFIX`, default kosong | Tanpa prefiks token |

Saat menerbitkan token, `AuthController::issueToken()` juga mengisi `expires_at` per token sesuai `config('sanctum.expiration')`, sehingga `expires_in` (detik) dan `expires_at` (ISO-8601) di respons konsisten dengan masa berlaku token.

## Rate Limiting (`AppServiceProvider`)

| Limiter | Aturan | Dipakai |
|---|---|---|
| `login` | 10/menit per `email` (lowercase) + IP **dan** 30/menit per IP | `POST /api/login` |
| `register` | 10/menit per IP | `POST /api/register` |

Melebihi batas menghasilkan `429` dengan body `{"message":"Terlalu banyak percobaan. Silakan coba lagi nanti.","code":"TOO_MANY_REQUESTS"}` beserta header `Retry-After` dan `X-RateLimit-*` dari Laravel.

## Model User (`app/Models/User.php`)

```php
#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
```

Password di-hash bcrypt otomatis melalui cast `hashed`; `password` dan `remember_token` tidak pernah muncul di respons JSON.

## Struktur Token (`personal_access_tokens`)

| Kolom | Keterangan |
|---|---|
| `tokenable_type`, `tokenable_id` | Pemilik token (polimorfik, mis. `App\Models\User`) |
| `name` | Nama token (`auth-token`) |
| `token` | Hash token, `string(64)`, UNIQUE |
| `abilities` | Kemampuan token (`["*"]`) |
| `last_used_at` | Terakhir dipakai |
| `expires_at` | Kedaluwarsa (diisi saat token dibuat; terindeks) |

## Batasan Saat Ini (Jujur terhadap Kode)

- Belum ada verifikasi email (`MustVerifyEmail` belum diaktifkan) maupun alur lupa/reset password di API.
- Logout hanya mencabut token yang sedang dipakai; sesi lain di perangkat lain tetap aktif sampai kedaluwarsa.
- `SANCTUM_EXPIRATION` default 1440 menit (24 jam) — lama sesi ini juga dipakai sebagai `Max-Age` cookie oleh BFF.
- CORS mengizinkan origin tunggal `FRONTEND_URL` (default `http://localhost:3000`) dengan `supports_credentials=false`; BFF tidak mengandalkan cookie lintas origin.
- Belum ada rotasi token otomatis.

Alur sekuens-nya divisualkan di [../architecture/authentication-flow.md](../architecture/authentication-flow.md).
