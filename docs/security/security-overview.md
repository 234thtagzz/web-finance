# Gambaran Keamanan

Ringkasan ini hanya mengklaim apa yang terbukti dari kode. Proyek belum dapat dinyatakan "aman untuk produksi" tanpa bukti tambahan (konfigurasi HTTPS, `APP_DEBUG=false`, verifikasi email/reset password, dan pengujian penetrasi) yang saat ini belum dilakukan.

| Kontrol | Status aktual | Bukti |
|---|---|---|
| Hashing kata sandi | Ada (bcrypt via cast `hashed`) | `app/Models/User.php` |
| Token API | Sanctum, token tersimpan ter-hash, `expires_at` nullable, `expiration` global `null` | `config/sanctum.php`, migration `personal_access_tokens` |
| Proteksi endpoint | `auth:sanctum` pada `GET /api/user` | `routes/api.php` |
| Isolasi data pengguna | Endpoint saat ini hanya mengembalikan `$request->user()` (data pemilik token) | `routes/api.php` |
| Penyembunyian data sensitif | `password`, `remember_token` di `#[Hidden]` | `app/Models/User.php` |
| CORS | Origin tunggal `http://localhost:3000`, `supports_credentials=true` | `config/cors.php` |
| Error JSON API | Selalu JSON untuk `api/*` | `bootstrap/app.php` |

Rincian: [authentication-and-authorization.md](./authentication-and-authorization.md), [data-protection.md](./data-protection.md), dan ancaman beserta mitigasinya di [threat-model.md](./threat-model.md). Pelaporan kerentanan: [../../SECURITY.md](../../SECURITY.md).
