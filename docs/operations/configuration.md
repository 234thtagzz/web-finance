# Referensi Konfigurasi

Dokumen ini hanya mencantumkan **nama** variabel dan pengaturan — tidak pernah nilainya.

## Backend — `finance-backend/.env` (dari `.env.example`)

| Grup | Variabel |
|---|---|
| Aplikasi | `APP_NAME`, `APP_ENV`, `APP_KEY`, `APP_DEBUG`, `APP_URL`, `APP_LOCALE`, `APP_FALLBACK_LOCALE`, `APP_FAKER_LOCALE`, `APP_MAINTENANCE_DRIVER` |
| CORS & autentikasi | `FRONTEND_URL` (origin diizinkan CORS, default `http://localhost:3000`), `SANCTUM_EXPIRATION` (menit, default `1440`; `<= 0` menonaktifkan kedaluwarsa) |
| Keamanan kata sandi | `BCRYPT_ROUNDS` |
| Logging | `LOG_CHANNEL`, `LOG_STACK`, `LOG_DEPRECATIONS_CHANNEL`, `LOG_LEVEL` |
| Database | `DB_CONNECTION`, dan — setelah ditambahkan manual untuk MySQL — `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` |
| Sesi/cache/antrean | `SESSION_DRIVER`, `SESSION_LIFETIME`, `SESSION_ENCRYPT`, `SESSION_PATH`, `SESSION_DOMAIN`, `BROADCAST_CONNECTION`, `FILESYSTEM_DISK`, `QUEUE_CONNECTION`, `CACHE_STORE`, `MEMCACHED_HOST`, `REDIS_CLIENT`, `REDIS_HOST`, `REDIS_PASSWORD`, `REDIS_PORT` |
| Email/AWS/Vite | `MAIL_*`, `AWS_*`, `VITE_APP_NAME` (bawaan template; belum dipakai fitur aplikasi) |
| Rekomendasi AI (opsional) | `AI_RECOMMENDATIONS_ENABLED` (default `true`), `AI_BASE_URL` (default `https://api.openai.com/v1`), `AI_API_KEY` (kosong = nonaktif efektif), `AI_MODEL` (default `gpt-4o-mini`), `AI_TIMEOUT` (detik, default `20`). Endpoint yang dipanggil: `POST {AI_BASE_URL}/chat/completions` (OpenAI-compatible) |

Variabel opsional lain yang dibaca konfigurasi: `SANCTUM_STATEFUL_DOMAINS`, `SANCTUM_TOKEN_PREFIX`, `DB_URL`, `MYSQL_ATTR_SSL_CA`, dll. (lihat `config/sanctum.php` dan `config/database.php`).

## Frontend — `finance-frontend/.env.local` (contoh di `.env.example`)

| Variabel | Kegunaan |
|---|---|
| `API_BASE_URL` | Basis URL Laravel API yang dipanggil **server-side** oleh BFF `/api/auth/*`, `/api/categories*`, `/api/transactions*`, `/api/budget-periods/**`, dan Server Component terproteksi (default `http://127.0.0.1:8000/api`) |

`API_BASE_URL` tidak memakai awalan `NEXT_PUBLIC_` sehingga tidak terekspos ke browser.

## Pengaturan Penting dalam Kode

| Lokasi | Pengaturan | Nilai aktual |
|---|---|---|
| `config/cors.php` | `allowed_origins` | `env('FRONTEND_URL', 'http://localhost:3000')` |
| `config/cors.php` | `supports_credentials` | `false` (Bearer-only antar-server) |
| `config/sanctum.php` | `guard` | `['web']` |
| `config/sanctum.php` | `expiration` | `(int) env('SANCTUM_EXPIRATION', 1440)` menit |
| `config/database.php` | koneksi default | `env('DB_CONNECTION', 'sqlite')` |
| `config/services.php` | konfigurasi AI | `services.ai.{enabled,base_url,api_key,model,timeout}` dari `AI_*`; rekomendasi deterministik dipakai bila `AI_API_KEY`/`AI_BASE_URL`/`AI_MODEL` kosong atau `AI_RECOMMENDATIONS_ENABLED=false` |
| `bootstrap/app.php` | health check | `GET /up` |
| `lib/auth/constants.ts` | nama cookie sesi | `finance_session` |
| `lib/auth/cookie-options.ts` | atribut cookie | `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` saat `NODE_ENV=production` |
| `AppServiceProvider.php` | rate limiter | login 10/menit per email+IP & 30/menit per IP; register 10/menit per IP; finance 120/menit per user_id (fallback IP) |

Aturan anggaran (satu periode aktif, ambang default 80%, batas 3 periode riwayat fallback rekomendasi) berada di kode `app/Services/Budget/`; konfigurasi `AI_*` hanya memengaruhi apakah provider AI dipakai untuk rekomendasi. Panduan mengisi nilai lokal: [../getting-started/environment-setup.md](../getting-started/environment-setup.md).
