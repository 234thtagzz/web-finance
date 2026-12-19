# Autentikasi API (Laravel Sanctum)

## Mekanisme

Autentikasi memakai Personal Access Token Laravel Sanctum: klien mengirim `Authorization: Bearer <token>`; middleware `auth:sanctum` memvalidasinya terhadap tabel `personal_access_tokens` (token tersimpan dalam bentuk hash).

## Endpoint yang Tersedia

| Endpoint | Method | Autentikasi | Deskripsi |
|---|---|---|---|
| `/api/register` | POST | — | Registrasi pengguna baru + terbitkan token Sanctum |
| `/api/login` | POST | — | Login + terbitkan token Sanctum |
| `/api/logout` | POST | `auth:sanctum` | Cabut token yang sedang dipakai |
| `/api/user` | GET | `auth:sanctum` | Profil pengguna yang sedang login |

## Konfigurasi Aktual (`finance-backend/config/sanctum.php`)

| Pengaturan | Nilai | Makna |
|---|---|---|
| `stateful` | `localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1` + URL aplikasi (+ env `SANCTUM_STATEFUL_DOMAINS`) | Domain yang diperlakukan stateful (cookie sesi) |
| `guard` | `['web']` | Guard session dicek lebih dulu sebelum Bearer Token |
| `expiration` | `env('SANCTUM_EXPIRATION', 1440)` | Token kedaluwarsa setelah N menit (default 1440 / 24 jam) |
| `token_prefix` | env `SANCTUM_TOKEN_PREFIX`, default kosong | Tanpa prefiks token |

Guard & provider aplikasi (`config/auth.php`): default guard `web` (driver session), provider `users` (Eloquent `App\Models\User`). Tidak ada guard `api`/`sanctum` eksplisit — itu normal untuk Sanctum.

## Model User (`app/Models/User.php`)

```php
#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    use HasFactory, HasApiTokens, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function categories(): HasMany
    {
        return $this->hasMany(Category::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }
}
```

Password di-hash bcrypt otomatis melalui cast `hashed`; `password` dan `remember_token` tidak pernah muncul di respons JSON.

## Token dan Kedaluwarsa

- `createToken()` dipanggil pada register dan login, dengan `expires_at` sesuai `SANCTUM_EXPIRATION`.
- Token disimpan ter-hash di `personal_access_tokens` dengan kolom `tokenable_*`, `abilities` (`["*"]`), `last_used_at`, `expires_at`.
- `expiration: 1440` menit (default) berarti token kedaluwarsa 24 jam setelah dibuat.

## Logout

`POST /api/logout` menghapus token yang dipakai request aktif saja; token lain milik pengguna tetap berlaku sampai kedaluwarsa.

## Batasan Saat Ini

- Tidak ada verifikasi email (`MustVerifyEmail` belum diaktifkan) maupun alur lupa/reset kata sandi di API.
- Tidak ada rotasi token otomatis.
- Tidak ada manajemen sesi perangkat.

## Penyimpanan Token di Frontend

- Browser **tidak pernah** menerima token Sanctum. Token hanya ada di sisi server Next.js dan disimpan pada cookie `finance_session` dengan atribut `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` saat `NODE_ENV=production`, dan `Max-Age` mengikuti `expires_in`.
- Route handler BFF `/api/auth/*` memanggil backend via `API_BASE_URL` dengan header `Authorization: Bearer <token>`; interceptor Axios di browser tidak menambahkan token apa pun.
- Request mutasi ke BFF memeriksa kecocokan `Origin` dan `Host` (`lib/auth/origin.ts`) dan menolak origin asing dengan `403`. Ini lapisan pertahanan tambahan di luar `SameSite=Lax`.
- Logout di BFF selalu menghapus cookie meskipun backend tidak dapat dihubungi atau token sudah kedaluwarsa.

Alur sekuens-nya divisualkan di [../architecture/authentication-flow.md](../architecture/authentication-flow.md).
