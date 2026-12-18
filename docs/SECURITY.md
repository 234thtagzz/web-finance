# Security — Personal Finance Management

Dokumentasi ini menjelaskan mekanisme keamanan yang diimplementasikan dalam proyek, serta identifikasi potensi kelemahan dan rekomendasi perbaikan berdasarkan inspeksi source code aktual.

> **Peringatan:** Dokumen ini tidak menampilkan nilai secret, password, token, atau kredensial dari file `.env`. File `.env` tidak tersedia di repository dan tidak boleh diunggah.

## 1. Authentication

### Mekanisme yang Tersedia

Autentikasi menggunakan **Laravel Sanctum** dengan model token-based (Bearer Token).

| Komponen | Konfigurasi | File |
|----------|-------------|------|
| Guard | `web` (session) | `config/auth.php` |
| User Provider | `eloquent` → `App\Models\User` | `config/auth.php` |
| Token Tabel | `personal_access_tokens` | Migration `2026_12_18_055314` |
| Middleware Proteksi | `auth:sanctum` | `routes/api.php` |
| Stateful Domains | `localhost, localhost:3000, 127.0.0.1, ...` | `config/sanctum.php` |

### Endpoint Autentikasi

Hanya satu endpoint autentikasi yang tersedia:

- `GET /api/user` — dilindungi oleh `auth:sanctum`, mengembalikan data pengguna yang login

Endpoint berikut **belum diimplementasikan**:
- `POST /api/register`
- `POST /api/login`
- `POST /api/logout`

### Model User

File: `app/Models/User.php`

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

- `email` memiliki constraint `UNIQUE` di database
- `password` di-hash otomatis oleh Laravel melalui cast `'password' => 'hashed'`
- `password` dan `remember_token` disembunyikan dari serialisasi model (`$hidden`)

## 2. Password Hashing

Password di-hash menggunakan **bcrypt** melalui fitur bawaan Laravel (`HasFactory`, `Authenticatable`, dan cast `hashed`).

| Aspek | Implementasi |
|-------|-------------|
| Algoritma | bcrypt (via Laravel cast `hashed`) |
| Fillable | `password` termasuk dalam `$fillable` |
| Hidden | `password` tidak dikembalikan dalam respons API |

> Rekomendasi: Pastikan `BCRYPT_ROUNDS` diatur dengan cukup tinggi di production (default 10, test menggunakan 4).

## 3. Sanctum Token

Tabel `personal_access_tokens` menyimpan token akses:

| Kolom | Keamanan |
|-------|----------|
| `token` | string(64), UNIQUE — nilai token yang di-hash |
| `expires_at` | nullable, diindex — waktu kedaluwarsa token |
| `last_used_at` | nullable — pelacakan penggunaan token terakhir |
| `abilities` | nullable — kemampuan/skala token (JSON) |
| `tokenable_type` + `tokenable_id` | Polymorphic relation ke model pemilik |

Konfigurasi Sanctum (`config/sanctum.php`):
- `expiration` → `null` (token tidak expired secara default, kecuali diisi manual)
- `token_prefix` → `''` (tanpa prefix)
- `guard` → `['web']`

## 4. User Data Isolation

Setiap token Sanctum terikat ke satu model `User` melalui polymorphic relation (`tokenable_type` + `tokenable_id`). Endpoint `GET /api/user` mengembalikan `$request->user()` yang didasarkan pada token yang disertakan.

Tidak ada relasi untuk data keuangan (transaksi, kategori) karena belum diimplementasikan. Saat fitur tersebut ditambahkan, harus memastikan:
- Setiap transaksi terikat ke `user_id`
- Query selalu difilter oleh `user_id` dari user yang terautentikasi
- Tidak ada data yang bocor ke user lain

## 5. Input Validation

Tidak ada Form Request class yang ada. Validasi input belum diimplementasikan karena hanya satu endpoint (`GET /api/user`) yang tidak menerima request body.

Rekomendasi saat menambahkan endpoint baru:
- Gunakan Laravel Form Request (`php artisan make:request`)
- Validasi semua input dari klien
- Jangan pernah terpercaya pada data dari klien tanpa validasi

## 6. SQL Injection Prevention

Laravel Eloquent ORM menggunakan parameter binding secara default, sehingga melindungi dari SQL injection selama query dibangun melalui Eloquent atau Query Builder (`DB::table()->where()`, dll.).

Hindari penggunaan `DB::raw()` dengan input pengguna tanpa sanitasi yang sesuai.

## 7. CORS

File: `config/cors.php`

```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_methods' => ['*'],
'allowed_origins' => ['http://localhost:3000'],
'allowed_headers' => ['*'],
'supports_credentials' => true,
```

| Aspek | Nilai | Risiko |
|-------|-------|--------|
| `allowed_origins` | `['http://localhost:3000']` | Aman untuk development |
| `allowed_methods` | `['*']` | Memungkinkan semua metode HTTP |
| `allowed_headers` | `['*']` | Memungkinkan semua header |
| `supports_credentials` | `true` | Izinkan cookie dan auth header |

Rekomendasi production:
- Ganti `allowed_origins` dengan domain production yang spesifik (jangan gunakan `*`)
- Batasi `allowed_methods` hanya ke yang dibutuhkan (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`)
- Batasi `allowed_headers` hanya ke yang dibutuhkan

## 8. Environment Variables

File `.env` **tidak tersedia** di repository. Variabel environment yang perlu diatur secara manual:

| Variabel | Risiko jika bocor |
|----------|-------------------|
| `APP_KEY` | Enkripsi cookie dan session dapat dipecahkan |
| `DB_PASSWORD` | Akses penuh ke database |
| `MAIL_PASSWORD` | Akses ke akun email |
| `AWS_SECRET_ACCESS_KEY` | Akses ke layanan AWS |

Praktik aman:
- Jangan commit file `.env` ke repository
- Tambahkan `.env` ke `.gitignore`
- Gunakan environment variable di production (tidak file `.env` fisik)
- Putarkan `APP_KEY` secara berkala

> Tidak ada secret atau kredensial yang ditampilkan dalam dokumentasi ini.

## 9. Sensitive Data Protection

| Data | Perlindungan | Status |
|------|-------------|--------|
| Password | Di-hash (bcrypt), disembunyikan dari model (`$hidden`) | ✅ Terimplementasikan |
| Remember Token | Disembunyikan dari model (`$hidden`) | ✅ Terimplementasikan |
| Email | Uniqueness di database, tidak disembunyikan dari model | ⚠️ Terlihat dalam respons API |
| Sanctum Token | Disimpan sebagai hash di database | ✅ Terimplementasikan |
| Session Payload | Disimpan di tabel `sessions` | ✅ Terimplementasikan |

## 10. Potensi Kelemahan dan Rekomendasi Perbaikan

| # | Kelemahan | Dampak | Rekomendasi |
|---|-----------|--------|-------------|
| 1 | Endpoint login/register/logout belum ada | Tidak dapat mengautentikasi pengguna baru | Implementasi `AuthController` dengan endpoint register, login, logout |
| 2 | `expiration` = null (token tidak expired) | Token dapat digunakan selamanya jika tidak dicabut manual | Atur `expiration` di `config/sanctum.php` atau isi `expires_at` saat membuat token |
| 3 | Tidak ada rate limiting pada endpoint API | Rentan terhadap brute force dan DDoS | Tambahkan rate limiting middleware (`throttle`) di `routes/api.php` |
| 4 | Tidak ada email verification enforcement | Pengguna dapat mengakses tanpa verifikasi email | Aktifkan `MustVerifyEmail` pada model `User` dan middleware `verified` |
| 5 | CORS `allowed_origins` hanya localhost | Tidak relevan untuk development, perlu diubah untuk production | Sesuaikan `allowed_origins` dengan domain production |
| 6 | Tidak ada file `.gitignore` untuk `.env` (tergantung setup) | Risiko `.env` di-commit ke repository | Pastikan `.env` tercentakan di `.gitignore` |
| 7 | Tidak ada audit log untuk autentikasi | Tidak dapat melacak aktivitas login | Tambahkan logging untuk login/logout dan akses token |
| 8 | Tidak ada password reset flow yang diimplementasikan | Pengguna tidak dapat mereset password yang lupa | Implementasi endpoint reset password menggunakan `password_reset_tokens` |
| 9 | Tidak ada role-based access control (RBAC) | Semua user memiliki hak akses yang sama | Tambahkan fitur role dan permission jika diperlukan |
| 10 | Tidak ada input validation (Form Request) | Rentan terhadap data tidak valid dan injection | Implementasi Form Request untuk setiap endpoint yang menerima input |

## Diagram Alur Keamanan

```mermaid
sequenceDiagram
    participant User as Pengguna
    participant FE as Frontend (Next.js)
    participant BE as Backend (Laravel)
    participant DB as Database (MySQL)
    participant Sanctum as Laravel Sanctum

    note over User, DB: Login (belum diimplementasikan)
    User->>FE: Kirim kredensial
    alt Login tersedia
        FE->>BE: POST /api/login
        BE->>DB: Cari user, verifikasi password (bcrypt)
        BE->>Sanctum: Buat personal access token
        Sanctum->>DB: Simpan token ke personal_access_tokens
        BE-->>FE: Kembalikan token (plainText)
        FE-->>FE: Simpan token di localStorage/cookie
    else Login tidak tersedia
        BE-->>FE: 404 Not Found
    end

    note over User, DB: Akses data terlindungi
    User->>FE: Buka halaman yang dilindungi
    FE->>BE: GET /api/user (Header: Bearer <token>)
    BE->>Sanctum: Validasi token
    Sanctum->>DB: Cari token di personal_access_tokens
    alt Token valid & tidak expired
        DB-->>Sanctum: Data user
        Sanctum-->>BE: User terautentikasi
        BE-->>FE: 200 OK + Data user
    else Token invalid/expired
        BE-->>FE: 401 Unauthorized
    end

    note over User, DB: Logout (belum diimplementasikan)
    User->>FE: Klik logout
    alt Logout tersedia
        FE->>BE: POST /api/logout (Header: Bearer <token>)
        BE->>DB: Hapus token dari personal_access_tokens
        BE-->>FE: 200 OK
        FE-->>FE: Hapus token dari penyimpanan klien
    else Logout tidak tersedia
        FE-->>FE: Hapus token dari penyimpanan klien (hanya client-side)
    end
```

## Checklist Keamanan Sebelum Production

- [ ] File `.env` tidak di-commit ke repository
- [ ] `APP_DEBUG` diset `false` di production
- [ ] `APP_KEY` di-generate dan aman
- [ ] `allowed_origins` CORS disesuaikan dengan domain production
- [ ] Rate limiting diaktifkan pada endpoint API
- [ ] Endpoint login/register/logout diimplementasikan
- [ ] Email verification diaktifkan (jika diperlukan)
- [ ] Password reset flow diimplementasikan
- <|constraint|>const|>Token expiration diatur (bukan `null`)<|constraint|>
- [ ] HTTPS diaktifkan di production
- [ ] Semua input divalidasi melalui Form Request