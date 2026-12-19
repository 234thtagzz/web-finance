# Autentikasi API (Laravel Sanctum)

## Mekanisme

Autentikasi memakai Personal Access Token Laravel Sanctum: klien mengirim `Authorization: Bearer <token>`; middleware `auth:sanctum` memvalidasinya terhadap tabel `personal_access_tokens` (token tersimpan dalam bentuk hash).

## Konfigurasi Aktual (`finance-backend/config/sanctum.php`)

| Pengaturan | Nilai | Makna |
|---|---|---|
| `stateful` | `localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1` + URL aplikasi (+ env `SANCTUM_STATEFUL_DOMAINS`) | Domain yang diperlakukan stateful (cookie sesi) |
| `guard` | `['web']` | Guard session dicek lebih dulu sebelum Bearer Token |
| `expiration` | `null` | Token tidak kedaluwarsa secara global kecuali `expires_at` per token diisi |
| `token_prefix` | env `SANCTUM_TOKEN_PREFIX`, default kosong | Tanpa prefiks token |

Guard & provider aplikasi (`config/auth.php`): default guard `web` (driver session), provider `users` (Eloquent `App\Models\User`). Tidak ada guard `api`/`sanctum` eksplisit — itu normal untuk Sanctum.

## Model User (`app/Models/User.php`)

```php
#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    use HasFactory, Notifiable;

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
| `name` | Nama bebas token |
| `token` | Hash token, `string(64)`, UNIQUE |
| `abilities` | Kemampuan token (JSON, nullable) |
| `last_used_at` | Terakhir dipakai |
| `expires_at` | Kedaluwarsa (nullable, terindeks) |

## Batasan Saat Ini (Jujur terhadap Kode)

- **Tidak ada endpoint penerbit token.** `createToken()` belum dipanggil di mana pun; tanpa endpoint login, token personal belum dapat dibuat lewat aplikasi.
- **Tidak ada pencabutan/logout.** Belum ada kode yang menghapus baris token.
- **Frontend belum menyimpan/mengirim token.** Belum ada kode Axios di frontend (`axios` terpasang, tidak dipakai).
- `expiration: null` berarti token yang terbit tidak akan kedaluwarsa otomatis — risiko ini dicatat di [../security/threat-model.md](../security/threat-model.md).

Alur sekuens-nya divisualkan di [../architecture/authentication-flow.md](../architecture/authentication-flow.md).

## Endpoint yang Direncanakan (Belum Tersedia)

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/register` | POST | Registrasi pengguna baru + terbitkan token |
| `/api/login` | POST | Login + terbitkan token |
| `/api/logout` | POST | Cabut token saat ini |
