# Autentikasi & Otorisasi

## Autentikasi

- Endpoint terproteksi saat ini: `GET /api/user` dan `POST /api/logout`, dijaga middleware `auth:sanctum`.
- `POST /api/register` dan `POST /api/login` menerbitkan Personal Access Token Sanctum dengan `expires_at` eksplisit. Masa berlaku diatur `config/sanctum.php` (`expiration`, default `SANCTUM_EXPIRATION=1440` menit / 24 jam; nilai `<= 0` menonaktifkan kedaluwarsa).
- Sanctum memeriksa guard `web` untuk domain stateful, kemudian Bearer Token. Token personal disimpan ter-hash di `personal_access_tokens` dengan kolom `tokenable_*`, `abilities` (`["*"]`), `last_used_at`, `expires_at`.
- Login dengan kredensial salah selalu mengembalikan `401 INVALID_CREDENTIALS` dengan pesan generik `"Email atau kata sandi salah."` sehingga tidak membocorkan keberadaan email.
- Logout (`AuthController::logout`) menghapus token yang dipakai request aktif saja; sesi lain milik pengguna tetap berlaku sampai kedaluwarsa.
- Rate limiting: login 10/menit per email+IP dan 30/menit per IP; register 10/menit per IP (`AppServiceProvider`). Melebihi batas → `429 TOO_MANY_REQUESTS` + `Retry-After`.

## Penyimpanan Token di Frontend

- Browser **tidak pernah** menerima token Sanctum. Token hanya ada di sisi server Next.js dan disimpan pada cookie `finance_session` dengan atribut `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` saat `NODE_ENV=production`, dan `Max-Age` mengikuti `expires_in`.
- Route handler BFF `/api/auth/*` memanggil backend via `API_BASE_URL` dengan header `Authorization: Bearer <token>`; interceptor Axios di browser tidak menambahkan token apa pun.
- Request `POST` ke BFF memeriksa kecocokan `Origin` dan `Host` (`lib/auth/origin.ts`) dan menolak origin asing dengan `403`. Ini lapisan pertahanan tambahan di luar `SameSite=Lax`.
- Logout di BFF selalu menghapus cookie meskipun backend tidak dapat dihubungi atau token sudah kedaluwarsa.

## Otorisasi

Belum ada sistem role/permission, policy, atau gate di source code. Model `User` tidak mengimplementasikan `MustVerifyEmail`, jadi verifikasi email tidak ditegakkan. Seluruh otorisasi yang ada hari ini hanya berupa gerbang login: token valid atau `401`. Belum ada verifikasi email maupun reset password.

## Hashing Kata Sandi

Cast `'password' => 'hashed'` membuat Laravel melakukan hashing bcrypt otomatis setiap kali atribut diisi. Kebijakan kata sandi registrasi: minimal 8 karakter, mengandung huruf dan angka, serta `confirmed` (`RegisterRequest`). Factory pengujian memakai `Hash::make(...)`. `BCRYPT_ROUNDS` adalah variabel `.env` (produksi sebaiknya memakai kekuatan default Laravel atau lebih tinggi).

## Isolasi Data

Token terikat ke satu `User` melalui relasi polimorfik `tokenable`. Endpoint aktual hanya mengembalikan data `$request->user()` (atau user yang baru dibuat/dicek kredensialnya), sehingga secara struktural tidak dapat membocorkan pengguna lain. Untuk fitur keuangan mendatang, isolasi wajib ditegakkan lewat `user_id` pada setiap query — lihat [data-protection.md](./data-protection.md).
