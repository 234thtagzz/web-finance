# Status Proyek

Satu-satunya sumber kebenaran status implementasi. Diperbarui berdasarkan inspeksi source code (manifest, route, model, migration, direktori `app/` dan `finance-frontend/`). Terakhir diverifikasi setelah implementasi Fase 1 (18 Desember 2026).

## Ringkasan

| Area | Status |
|---|---|
| Fondasi monorepo &amp; Git | Selesai — gitlink diratakan menjadi folder biasa, tanpa `.gitmodules` (ADR-0002) |
| Frontend | Halaman `/login`, `/register`, `/dashboard` terproteksi + BFF `/api/auth/*` (Neo-Brutalism, Bahasa Indonesia) |
| Backend | 4 endpoint API: register, login, logout, profil pengguna |
| Autentikasi | Terimplementasi (Fase 1) — token Sanctum dengan kedaluwarsa, rate limit, cookie HttpOnly via BFF |
| Fitur keuangan (transaksi, kategori, anggaran, grafik) | Belum diimplementasikan |

## Detail per Area

### Frontend (`finance-frontend/`)

| Item | Status | Bukti |
|---|---|---|
| Next.js 16.5.3 App Router, React 19.3.1, TS strict, Tailwind v4 | Ada | `package.json`, `tsconfig.json`, `next.config.ts` |
| Root layout, font Space Grotesk + Inter, `AuthProvider` | Ada | `app/layout.tsx`, `app/globals.css`, `components/auth/auth-provider.tsx` |
| Halaman `/` | Ada — loading lalu redirect sesuai status sesi | `app/page.tsx` |
| Halaman `/login` dan `/register` | Ada — form validasi klien + server, error aksesibel, toggle kata sandi | `app/(auth)/login/page.tsx`, `app/(auth)/register/page.tsx`, `components/auth/{login,register}-form.tsx`, `components/ui/` |
| Halaman `/dashboard` terproteksi | Ada — server-side validasi sesi, profil pengguna nyata, roadmap fitur (tanpa data keuangan palsu) | `app/dashboard/page.tsx`, `components/layout/dashboard-shell.tsx`, `lib/auth/server.ts`, `proxy.ts` |
| BFF auth | Ada | `app/api/auth/{login,register,me,logout}/route.ts`, `lib/auth/{bff,session,cookie-options,origin,response}.ts` |
| Integrasi API | Ada — Axios untuk BFF same-origin, fetch server untuk Laravel (`API_BASE_URL`) | `lib/api/{client,auth,server,request}.ts`, `types/auth.ts` |
| `axios`, `lucide-react` | Terpakai | `lib/api/*`, `components/**` |
| `recharts` | Terpasang, belum dipakai | `package.json`; nol impor |
| Test frontend | Ada — 22 test (Node built-in test runner, tanpa dependensi baru) | `tests/validation.test.mjs`, `tests/errors.test.mjs`, `tests/auth-helpers.test.mjs` |
| Skrip | `dev`, `build`, `start`, `lint`, `typecheck`, `test` | `package.json` |

### Backend (`finance-backend/`)

| Item | Status | Bukti |
|---|---|---|
| Laravel ^13.17, PHP ^8.3, Sanctum ^4.0 | Ada | `composer.json`, `config/sanctum.php` |
| `POST /api/register` | Ada — `201`, validasi, token, throttle 10/menit/IP | `routes/api.php`, `AuthController::register`, `RegisterRequest` |
| `POST /api/login` | Ada — `200`, pesan generik `401`, throttle 10/email+IP &amp; 30/IP per menit | `AuthController::login`, `LoginRequest`, `AppServiceProvider` |
| `POST /api/logout` | Ada — mencabut token aktif (`auth:sanctum`) | `AuthController::logout` |
| `GET /api/user` | Ada — `UserResource` dalam envelope `{data: user}` (`auth:sanctum`) | `UserController`, `UserResource` |
| Kedaluwarsa token | Ada — `SANCTUM_EXPIRATION` default 1440 menit, `expires_at` per token | `config/sanctum.php`, `AuthController::issueToken` |
| Format error JSON | Ada — `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `VALIDATION_ERROR`, `TOO_MANY_REQUESTS` | `bootstrap/app.php` |
| CORS | Ada — origin tunggal `FRONTEND_URL`, Bearer-only | `config/cors.php` |
| `GET /` web &amp; health `/up` | Ada | `routes/web.php`, `bootstrap/app.php` |
| Model `User` | Ada — `HasApiTokens`, `#[Fillable]`, `#[Hidden]`, cast `hashed` | `app/Models/User.php` |
| Controller/model/migration fitur keuangan | Belum | Tidak ada `Category`, `Transaction`, `Budget` |
| Test backend | Ada — 23 test, 141 assertion (21 test auth + 2 test contoh bawaan) | `tests/Feature/Auth/*`, `tests/Feature/ExampleTest.php`, `tests/Unit/ExampleTest.php` |

### Database &amp; API

| Item | Status | Bukti |
|---|---|---|
| 9 tabel bawaan Laravel | Ada (migration) | 4 berkas di `database/migrations/` |
| Tabel `categories`/`transactions`/`budgets` | Belum | Tidak ada migration |
| OpenAPI 3.1 | Ada — seluruh 4 endpoint aktual | `docs/api/openapi.yaml` |
| `.env` backend, `.env.local` frontend | Ada di lokal (nilai tidak didokumentasikan) | ter-ignore; kunci `DB_*`, `FRONTEND_URL`, `SANCTUM_EXPIRATION`, `API_BASE_URL` |

## Yang Belum Ada / Keterbatasan Diketahui

- Fitur keuangan Fase 2+ (transaksi, kategori, anggaran, grafik, ekspor) belum dimulai.
- Verifikasi email dan reset kata sandi belum ada.
- Logout hanya mencabut token aktif; belum ada manajemen sesi perangkat maupun rotasi token.
- Belum ada konfigurasi deployment/CI (Dockerfile, GitHub Actions) dan pengujian browser otomatis (Playwright/Cypress).
- `recharts` masih menjadi dependensi belum terpakai hingga fitur grafik dibangun.

## Ketidaksesuaian Spesifikasi Awal vs Source Code

| Spesifikasi awal | Kondisi aktual |
|---|---|
| Fitur keuangan lengkap | Baru Fase 1 (autentikasi + kerangka dashboard); fitur produk keuangan belum dibangun |
| "Recharts / Chart.js" | Hanya Recharts terpasang, belum dipakai; Chart.js tidak ada |
| Database MySQL `finance_db` | Target proyek; template `.env.example` bawaan masih memakai SQLite sehingga `.env` lokal perlu diubah manual |
| Monorepo mulus | Sudah dirapikan — tidak ada gitlink; kedua aplikasi dilacak sebagai berkas biasa di repo root |
