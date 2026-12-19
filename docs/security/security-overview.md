# Gambaran Keamanan

Ringkasan ini hanya mengklaim apa yang terbukti dari kode. Proyek belum dapat dinyatakan "aman untuk produksi" tanpa bukti tambahan (konfigurasi HTTPS, `APP_DEBUG=false`, verifikasi email/reset password, dan pengujian penetrasi) yang saat ini belum dilakukan.

| Kontrol | Status aktual | Bukti |
|---|---|---|
| Hashing kata sandi | Ada (bcrypt via cast `hashed`); kebijakan minimum 8 karakter + huruf + angka + confirmed | `app/Models/User.php`, `app/Http/Requests/Auth/RegisterRequest.php` |
| Token API | Sanctum, token tersimpan ter-hash, `expires_at` default 24 jam (env `SANCTUM_EXPIRATION`) | `config/sanctum.php`, `AuthController::issueToken()` |
| Proteksi endpoint | `auth:sanctum` pada `GET /api/user`, `POST /api/logout`, seluruh `/api/categories*`, `/api/transactions*`, `/api/budget-periods*`; register/login terbuka | `routes/api.php` |
| Rate limiting | `login` 10/email+IP & 30/IP per menit; `register` 10/IP per menit; `finance` 120/menit per user_id (fallback IP) untuk kategori, transaksi, dan anggaran → `429` + `Retry-After` | `AppServiceProvider`, `bootstrap/app.php`, `routes/api.php` |
| Isolasi data pengguna | Semua query kategori/transaksi/anggaran memakai relasi `$request->user()` atau periode yang sudah diverifikasi; `user_id` tidak diterima dari body; resource milik pengguna lain → `404 NOT_FOUND` generik; kepemilikan dicek sebelum validasi field | `CategoryController`, `TransactionController`, `Budget*Controller`, `app/Services/Budget/*`, Form Request |
| Validasi input keuangan | Form Request untuk create/update/list; `amount` string-safe (`^\d{1,13}(\.\d{1,2})?$`, `>0`), tanggal kalender valid, ID route dibatasi angka, nominal anggaran string non-negatif, ambang 1–100, batas total alokasi ≤ dana awal | `app/Http/Requests/{Category,Transaction,BudgetPeriod,Budget}/*`, `routes/api.php` |
| Konsistensi uang & aturan domain | Integer sen via `App\Support\Money`; status periode/overlap/aktivasi dan revisi di service dalam transaksi database; error domain `BudgetRuleViolation` `{message, code, errors?}` | `app/Services/Budget/*`, `app/Support/Money.php`, `app/Exceptions/BudgetRuleViolation.php` |
| Integrasi AI rekomendasi | Provider OpenAI-compatible opsional lewat `AI_*` server-side; konteks hanya agregat (tanpa email/nama pengguna/deskripsi transaksi/token); output divalidasi ketat (ID unik/valid, nominal string-safe via integer sen, confidence enum), total diskalakan bila melebihi dana awal; kegagalan → fallback deterministik; kredensial tidak pernah ke frontend | `app/Services/Budget/BudgetRecommendationAiClient.php`, `BudgetRecommendationService.php`, `config/services.php` |
| Penyimpanan sesi browser | Cookie `HttpOnly`, `SameSite=Lax`, `Secure` di production; token Sanctum tidak pernah dikirim ke browser | `lib/auth/cookie-options.ts`, `app/api/auth/*/route.ts`, `lib/api/finance-proxy.ts` |
| Perlindungan CSRF BFF | `SameSite=Lax` + cek `Origin` vs `Host` pada semua mutasi BFF (`POST`/`PUT`/`PATCH`/`DELETE`) di auth, kategori, transaksi, dan anggaran → `403 FORBIDDEN` | `lib/auth/origin.ts`, `lib/api/finance-proxy.ts` |
| Penyembunyian data sensitif | `password`, `remember_token` di `#[Hidden]`; resource hanya kolom aman; `user_id` tidak diekspos; BFF menyaring kunci sensitif secara rekursif; ID dinamis divalidasi angka positif | `app/Models/User.php`, `app/Http/Resources/*`, `lib/finance/payload.ts` |
| CORS | Origin tunggal `FRONTEND_URL` (default `localhost:3000`), `supports_credentials=false` | `config/cors.php` |
| Error JSON API | Selalu JSON untuk `api/*` dengan kode `UNAUTHENTICATED`/`INVALID_CREDENTIALS`/`VALIDATION_ERROR`/`TOO_MANY_REQUESTS`/`NOT_FOUND`/`CATEGORY_IN_USE` serta kode aturan anggaran; pesan 404 generik | `bootstrap/app.php`, `BudgetRuleViolation`, `CategoryController::destroy()` |
| Pesan login generik | Email tidak terdaftar dan kata sandi salah menghasilkan pesan & status identik | `AuthController::login()` |

Rincian: [authentication-and-authorization.md](./authentication-and-authorization.md), [data-protection.md](./data-protection.md), dan ancaman beserta mitigasinya di [threat-model.md](./threat-model.md). Pelaporan kerentanan: [../../SECURITY.md](../../SECURITY.md).
