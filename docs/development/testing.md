# Pengujian

## Backend — PHPUnit

Konfigurasi: `finance-backend/phpunit.xml` (test suite `Unit` → `tests/Unit`, `Feature` → `tests/Feature`). Environment test memakai SQLite in-memory (`DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`), cache/session array, antrean sync, dan `BCRYPT_ROUNDS=4` — sehingga test tidak bergantung pada MySQL lokal.

```bash
# dari finance-backend/
php artisan test
```

Cakupan saat ini (23 test, 141 assertion — terverifikasi 18 Desember 2026):

| Berkas | Cakupan |
|---|---|
| `tests/Feature/Auth/RegistrationTest.php` | Registrasi sukses `201`, envelope &amp; tanpa field sensitif, normalisasi nama/email, email duplikat, validasi field &amp; kebijakan kata sandi, rate limit `429` |
| `tests/Feature/Auth/LoginTest.php` | Login sukses, email tidak terdaftar vs kata sandi salah (pesan &amp; status identik), validasi, rate limit `429` |
| `tests/Feature/Auth/LogoutTest.php` | Pencabutan token aktif, token lain tetap hidup, tanpa/invalid/revoked token → `401` |
| `tests/Feature/Auth/CurrentUserTest.php` | Profil `GET /api/user` envelope `{data}`, tanpa `password`/`remember_token`, tanpa token → `401`, token invalid → `401` |
| `tests/Feature/Auth/TokenExpirationTest.php` | Token ditolak setelah kedaluwarsa, diterima sebelum kedaluwarsa, `expires_in`/`expires_at` sesuai konfigurasi |
| `tests/Feature/ExampleTest.php`, `tests/Unit/ExampleTest.php` | Contoh bawaan Laravel (GET `/` → 200, `assertTrue`) |

Catatan: test autentikasi memanggil `$this->app['auth']->forgetGuards()` di antara request untuk meniru request HTTP baru.

## Frontend — Node Test Runner

Frontend memakai test runner bawaan Node (`node --test tests/`), tanpa dependensi tambahan. Berkas test berupa `.mjs` dan mengimpor modul `.ts` murni lewat ekstensi eksplisit; ini membutuhkan **Node.js 22.18+** (disarankan 24 LTS atau lebih baru) dengan dukungan type stripping bawaan.

```bash
# dari finance-frontend/
npm test
npm run lint
npm run typecheck
npm run build
```

Cakupan saat ini (22 test, terverifikasi 18 Desember 2026):

| Berkas | Cakupan |
|---|---|
| `tests/validation.test.mjs` | Aturan validasi form login/register (email, nama, kata sandi, konfirmasi) |
| `tests/errors.test.mjs` | Normalisasi error Axios/Laravel (422, 401, 429, timeout, network, payload rusak) |
| `tests/auth-helpers.test.mjs` | Parser respons auth/user, atribut cookie sesi (`HttpOnly`, `SameSite=Lax`, `Secure` produksi, `maxAge`), pengecekan origin BFF |

## Verifikasi Integrasi &amp; End-to-End

Tidak ada suite Playwright/Cypress yang terpasang. Untuk verifikasi nyata, jalankan backend (`php artisan serve`) dan frontend (`npm run build && npm run start` atau `npm run dev`), lalu uji alur HTTP dengan `curl` (cookie jar) atau browser:

1. `POST /api/auth/register` → `201`, respons tanpa `token`, `Set-Cookie: finance_session=...; HttpOnly; SameSite=Lax` (+ `Secure` saat production).
2. `GET /api/auth/me` dengan cookie → `200` data user; tanpa cookie → `401`.
3. `GET /dashboard` dengan cookie → `200` HTML berisi nama user; tanpa cookie → `307` ke `/login`.
4. `POST /api/auth/logout` → `200` dan cookie dihapus; `/api/auth/me` berikutnya `401`.
5. `POST /api/auth/login` kredensial salah → `401 INVALID_CREDENTIALS`.
6. `POST /api/auth/*` dengan `Origin` asing → `403 FORBIDDEN`.
7. Login/register berulang melewati batas → `429 TOO_MANY_REQUESTS` dengan `Retry-After`.
8. Backend dimatikan → `/api/auth/me` dan `/dashboard` menampilkan penanganan `503` yang ramah (bukan crash).

Lihat juga langkah verifikasi di [../getting-started/first-run.md](../getting-started/first-run.md).
