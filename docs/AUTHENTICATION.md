# Authentication — Personal Finance Management

## Gambaran Umum

Autentikasi dalam proyek ini menggunakan **Laravel Sanctum** dengan model token-based (Bearer Token). Frontend (Next.js) berkomunikasi dengan backend (Laravel) melalui HTTP REST API, dan token disimpan di sisi klien untuk menyisipkan ke setiap request yang memerlukan autentikasi.

> **Peringatan:** Saat ini hanya tersedia endpoint `GET /api/user` yang dilindungi oleh middleware `auth:sanctum`. Endpoint untuk registrasi (`/api/register`), login (`/api/login`), dan logout (`/api/logout`) **belum diimplementasikan**. Dokumentasi ini menjelaskan mekanisme yang ada serta mekanisme yang direncanakan berdasarkan konfigurasi Sanctum.

## Konfigurasi Sanctum

File konfigurasi: `finance-backend/config/sanctum.php`

### Stateful Domains

Domain yang menerima stateful API authentication cookies:

```php
'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', sprintf(
    '%s%s',
    'localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1',
    Sanctum::currentApplicationUrlWithPort(),
))),
```

Domain default: `localhost`, `localhost:3000`, `127.0.0.1`, `127.0.0.1:8000`, `::1`

### Guard

```php
'guard' => ['web'],
```

Sanctum akan memeriksa guard `web` terlebih dahulu, kemudian menggunakan bearer token pada request.

### Expiration

```php
'expiration' => null,
```

Token tidak memiliki waktu kedaluwarsa default (null berarti tidak expired kecuali diisi secara manual melalui atribut `expires_at`).

### Token Prefix

```php
'token_prefix' => env('SANCTUM_TOKEN_PREFIX', ''),
```

Tidak ada prefix pada token.

### Middleware Sanctum

```php
'middleware' => [
    'authenticate_session' => AuthenticateSession::class,
    'encrypt_cookies' => EncryptCookies::class,
    'validate_csrf_token' => ValidateCsrfToken::class,
],
```

## Guard dan Provider Autentikasi

File konfigurasi: `finance-backend/config/auth.php`

### Default Guard

```php
'defaults' => [
    'guard' => env('AUTH_GUARD', 'web'),
    'passwords' => env('AUTH_PASSWORD_BROKER', 'users'),
],
```

### Guards yang Tersedia

| Guard | Driver | Provider |
|-------|--------|----------|
| `web` | `session` | `users` |

Hanya guard `web` yang tersedia. Tidak ada guard `sanctum` atau `api` yang didefinisikan secara eksplisit.

### User Provider

| Provider | Driver | Model |
|--------|--------|-------|
| `users` | `eloquent` | `App\Models\User` |

## Model User

File: `finance-backend/app/Models/User.php`

Model `User` extends `Illuminate\Foundation\Auth\User as Authenticatable` dan menggunakan trait `HasFactory` dan `Notifiable`.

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

### Attribut

| Attribut | Tipe | Nullable | Keterangan |
|----------|------|----------|------------|
| `id` | bigInteger | ❌ | Primary key |
| `name` | string | ❌ | Nama lengkap |
| `email` | string | ❌ | Unique |
| `email_verified_at` | timestamp | ✅ | Waktu verifikasi email |
| `password` | string | ❌ | Di-hash (bcrypt) |
| `remember_token` | string | ✅ | Token remember me |
| `created_at` | timestamp | ✅ | Waktu pembuatan |
| `updated_at` | timestamp | ✅ | Waktu pembaruan |

### Password Hashing

Password di-hash secara otomatis oleh Laravel melalui cast `'password' => 'hashed'` dan mutator bawaan `Authenticatable`. Jika password di-set melalui model, akan di-hash otomatis.

## Endpoint Autentikasi yang Tersedia

Hanya satu endpoint yang tersedia:

### GET /api/user

| Item | Nilai |
|------|-------|
| Method | `GET` |
| URL | `http://localhost:8000/api/user` |
| Middleware | `auth:sanctum` |
| Deskripsi | Mengembalikan data pengguna yang terautentikasi |

**Request:**
```http
GET /api/user HTTP/1.1
Authorization: Bearer <sanctum_token>
Accept: application/json
```

**Response (200):**
```json
{
    "id": 1,
    "name": "Test User",
    "email": "test@example.com",
    "email_verified_at": null,
    "created_at": "2026-12-18T10:00:00.000000Z",
    "updated_at": "2026-12-18T10:00:00.000000Z"
}
```

**Response (401):**
```json
{
    "message": "Unauthenticated."
}
```

## Endpoint yang Belum Tersedia

Berikut endpoint yang diharapkan namun **belum diimplementasikan**:

| Endpoint | Method | Deskripsi | Status |
|----------|--------|-----------|--------|
| `/api/register` | POST | Registrasi pengguna baru | Belum ada |
| `/api/login` | POST | Login dan buat token | Belum ada |
| `/api/logout` | POST | Logout dan cabut token | Belum ada |
| `/api/user` | GET | Data pengguna (sudah ada) | ✅ Tersedia |

## Mekanisme Token Sanctum

### Pembuatan Token

Token Sanctum personal access token dibuat melalui model `User`:

```php
// Contoh pola pembuatan token (tidak ada implementasi aktual di controller)
$token = $user->createToken('token-name', ['*']);
$plainTextToken = $token->plainTextToken;
```

Tabel `personal_access_tokens` menyimpan:

| Kolom | Keterangan |
|-------|------------|
| `tokenable_type` | Tipe model pemilik (mis: `App\Models\User`) |
| `tokenable_id` | ID model pemilik |
| `name` | Nama token |
| `token` | Nilai token (hash, string 64 karakter, unique) |
| `abilities` | Kemampuan token (JSON array, nullable) |
| `last_used_at` | Waktu terakhir digunakan |
| `expires_at` | Waktu kedaluwarsa (nullable, diindex) |

### Penyimpanan Token di Frontend

Frontend belum memiliki implementasi penyimpanan token. Pola yang disarankan:

- Simpan token di `localStorage` atau `httpOnly cookie`
- Sisipkan ke header `Authorization: Bearer <token>` pada setiap request Axios
- Hapus token saat logout

### Axios Authorization Header

Konfigurasi Axios yang disarankan (tidak ada implementasi aktual di frontend):

```javascript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sanctum_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## Middleware `auth:sanctum`

Middleware `auth:sanctum` digunakan untuk melindungi route API. Didefinisikan di:

```php
// routes/api.php
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

Middleware ini akan:
1. Memeriksa apakah request memiliki token Sanctum yang valid
2. Jika valid, mengembalikan model `User` yang terautentikasi
3. Jika tidak valid atau tidak ada token, mengembalikan respons `401 Unauthorized`

## Proteksi Endpoint

Endpoint yang dilindungi:
- `GET /api/user` — memerlukan `auth:sanctum`

Endpoint yang tidak dilindungi (tidak ada):
- Semua endpoint autentikasi dan fitur lainnya belum diimplementasikan

## Logout dan Pencabutan Token

Logout dan pencabutan token **belum diimplementasikan**. Pola yang disarankan dengan Sanctum:

```php
// Contoh pola pencabutan token (tidak ada implementasi aktual)
$user->tokens()->delete(); // Cabut semua token
// atau
$user->currentAccessToken()->delete(); // Cabut token saat ini
```

Di sisi frontend, logout melibatkan:
1. Menghapus token dari `localStorage` / cookie
2. Opsional: memanggil endpoint logout ke backend untuk mencabut token server-side

## Penanganan HTTP 401

Ketika request ke endpoint yang dilindungi tidak memiliki token valid:

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
    "message": "Unauthenticated."
}
```

Frontend sebaiknya:
1. Tangkap respons 401
2. Hapus token yang tersimpan di `localStorage`
3. Arahkan pengguna ke halaman login

## Diagram Sequence Autentikasi

```mermaid
sequenceDiagram
    participant User as Pengguna
    participant FE as Frontend (Next.js)
    participant BE as Backend (Laravel)
    participant DB as Database (MySQL)

    note over User, DB: Login (endpoint belum tersedia)
    User->>FE: Masukkan email dan password
    FE->>BE: POST /api/login
    alt Login tersedia
        BE->>DB: Validasi kredensial
        BE-->>FE: Kembalikan Sanctum token (plainText)
        FE-->>FE: Simpan token di localStorage
        FE->>BE: GET /api/user (Header: Bearer <token>)
        BE->>DB: Validasi token via personal_access_tokens
        BE-->>FE: Data pengguna (JSON)
    else Login tidak tersedia
        BE-->>FE: 404 Not Found
    end

    note over User, DB: Akses data pengguna (tersedia)
    User->>FE: Buka halaman yang dilindungi
    FE->>BE: GET /api/user (Header: Bearer <token>)
    alt Token valid
        BE-->>FE: 200 OK + Data pengguna
        FE-->>User: Tampilkan data profil
    else Token tidak valid/kadaluwarsa
        BE-->>FE: 401 Unauthorized
        FE-->>FE: Hapus token, arahkan ke login
        FE-->>User: Tampilkan pesan sesi kedaluwarsa
    end

    note over User, DB: Logout (endpoint belum tersedia)
    User->>FE: Klik tombol logout
    alt Logout tersedia
        FE->>BE: POST /api/logout (Header: Bearer <token>)
        BE->>DB: Hapus token dari personal_access_tokens
        BE-->>FE: 200 OK
        FE-->>FE: Hapus token dari localStorage
    else Logout tidak tersedia
        FE-->>FE: Hapus token dari localStorage (hanya client-side)
    end
```

## Keamanan Autentikasi

| Aspek | Implementasi Aktual | Rekomendasi |
|-------|---------------------|-------------|
| Password Hashing | Bcrypt (via Laravel cast `hashed`) | ✅ Memadai |
| Token | Laravel Sanctum (Bearer Token) | ✅ Memadai |
| Token Storage | Tidak ada implementasi frontend | Perlu implementasi localStorage/cookie |
| HTTPS | Tidak dikonfigurasi (development) | Aktifkan HTTPS di production |
| CSRF | Dikonfigurasi di Sanctum middleware | Pastikan aktif untuk stateful auth |
| CORS | `http://localhost:3000` diizinkan | Batasi domain di production |
| Token Expiration | `null` (tidak expired default) | Atur waktu kedaluwarsa token |
| Rate Limiting | Tidak dikonfigurasi | Tambahkan rate limiting pada endpoint auth |

## Perbedaan Spesifikasi Awal vs Implementasi Aktual

| Aspek | Spesifikasi Awal | Implementasi Aktual |
|-------|-----------------|---------------------|
| Registrasi | Endpoint `/api/register` | Belum diimplementasikan |
| Login | Endpoint `/api/login` | Belum diimplementasikan |
| Logout | Endpoint `/api/logout` | Belum diimplementasikan |
| Autentikasi | Bearer Token via Sanctum | Hanya tersedia di konfigurasi dan endpoint `/user` |
| Penyimpanan Token | Frontend menyimpan token | Tidak ada implementasi frontend |
| Middleware | `auth:sanctum` | Terdefinisi dan digunakan di `/api/user` |