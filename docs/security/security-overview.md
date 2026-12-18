# Gambaran Keamanan

Ringkasan ini hanya mengklaim apa yang terbukti dari kode. Proyek belum dapat dinyatakan "aman untuk produksi" tanpa bukti tambahan (konfigurasi HTTPS, `APP_DEBUG=false`, verifikasi email/reset password, dan pengujian penetrasi) yang saat ini belum dilakukan.

| Kontrol | Status aktual | Bukti |
|---|---|---|
| Hashing kata sandi | Ada (bcrypt via cast `hashed`); kebijakan minimum 8 karakter + huruf + angka + confirmed | `app/Models/User.php`, `app/Http/Requests/Auth/RegisterRequest.php` |
| Token API | Sanctum, token tersimpan ter-hash, `expires_at` default 24 jam (env `SANCTUM_EXPIRATION`) | `config/sanctum.php`, `AuthController::issueToken()` |
| Proteksi endpoint | `auth:sanctum` pada `GET /api/user` dan `POST /api/logout`; register/login terbuka | `routes/api.php` |
| Rate limiting | `login` 10/email+IP &amp; 30/IP per menit; `register` 10/IP per menit → `429` + `Retry-After` | `AppServiceProvider`, `bootstrap/app.php` |
| Penyimpanan sesi browser | Cookie `HttpOnly`, `SameSite=Lax`, `Secure` di production; token Sanctum tidak pernah dikirim ke browser | `lib/auth/cookie-options.ts`, `app/api/auth/*/route.ts` |
| Perlindungan CSRF BFF | `SameSite=Lax` + cek `Origin` vs `Host` pada `POST /api/auth/*` (`403`) | `lib/auth/origin.ts` |
| Penyembunyian data sensitif | `password`, `remember_token` di `#[Hidden]`; `UserResource` hanya kolom aman; respons BFF tidak memuat token | `app/Models/User.php`, `app/Http/Resources/UserResource.php` |
| CORS | Origin tunggal `FRONTEND_URL` (default `localhost:3000`), `supports_credentials=false` | `config/cors.php` |
| Error JSON API | Selalu JSON untuk `api/*` dengan kode `UNAUTHENTICATED`/`VALIDATION_ERROR`/`TOO_MANY_REQUESTS` | `bootstrap/app.php` |
| Pesan login generik | Email tidak terdaftar dan kata sandi salah menghasilkan pesan &amp; status identik | `AuthController::login()` |

Rincian: [authentication-and-authorization.md](./authentication-and-authorization.md), [data-protection.md](./data-protection.md), dan ancaman beserta mitigasinya di [threat-model.md](./threat-model.md). Pelaporan kerentanan: [../../SECURITY.md](../../SECURITY.md).
