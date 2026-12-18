# Gambaran Keamanan

Ringkasan ini hanya mengklaim apa yang terbukti dari kode. Proyek belum dapat dinyatakan "aman untuk produksi" tanpa bukti tambahan (endpoint auth, rate limiting, HTTPS) yang saat ini belum ada.

| Kontrol | Status aktual | Bukti |
|---|---|---|
| Hashing kata sandi | Ada (bcrypt via cast `hashed`) | `app/Models/User.php` |
| Token API | Sanctum, token tersimpan ter-hash, kolom kritis `UNIQUE` | `config/sanctum.php`, migration `personal_access_tokens` |
| Proteksi endpoint | `auth:sanctum` pada `GET /api/user` | `routes/api.php` |
| Penyembunyian data sensitif | `password`, `remember_token` di `$hidden` | `app/Models/User.php` |
| CORS | Origin tunggal `localhost:3000`, credentials aktif | `config/cors.php` |
| Error JSON API | Selalu JSON untuk `api/*` | `bootstrap/app.php` |

Rincian: [authentication-and-authorization.md](./authentication-and-authorization.md), [data-protection.md](./data-protection.md), dan ancaman beserta mitigasinya di [threat-model.md](./threat-model.md). Pelaporan kerentanan: [../../SECURITY.md](../../SECURITY.md).
