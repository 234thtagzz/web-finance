# Changelog

Format berdasarkan [Keep a Changelog](https://keepachangelog.com/). Proyek belum memiliki rilis berversi; entri di bawah dicatat dari riwayat commit dan pekerjaan yang ada, tanpa nomor versi karangan.

## [Unreleased]

### Added — Fase 1: Fondasi Autentikasi

- Backend Laravel: endpoint `POST /api/register`, `POST /api/login`, `POST /api/logout`, dan `GET /api/user` dengan Form Request (`RegisterRequest`, `LoginRequest`), `UserResource`, envelope JSON konsisten, pesan error Bahasa Indonesia, serta kode error `UNAUTHENTICATED`/`INVALID_CREDENTIALS`/`VALIDATION_ERROR`/`TOO_MANY_REQUESTS`.
- Kedaluwarsa token Sanctum dapat diatur via `SANCTUM_EXPIRATION` (default 1440 menit); respons penerbitan token menyertakan `expires_in` dan `expires_at`.
- Rate limiting login (10/menit per email+IP, 30/menit per IP) dan register (10/menit per IP).
- Test Feature autentikasi: `RegistrationTest`, `LoginTest`, `LogoutTest`, `CurrentUserTest`, `TokenExpirationTest` (total 23 test, 141 assertion bersama test contoh bawaan).
- Frontend Next.js: halaman `/login` dan `/register` bergaya Neo-Brutalism berbahasa Indonesia dengan validasi klien/server dan aksesibilitas (`aria-invalid`, `aria-describedby`, `role="alert"`, focus field pertama yang error, toggle kata sandi).
- BFF Next.js `/api/auth/{login,register,me,logout}` yang menyimpan token Sanctum di cookie `HttpOnly` (`SameSite=Lax`, `Secure` di production), memeriksa origin pada `POST`, dan tidak pernah mengirim token ke browser.
- `AuthProvider`/`useAuth`, klien Axios (`lib/api/client.ts`), normalisasi error, dan pengalihan root `/` sesuai status sesi.
- Halaman `/dashboard` terproteksi (`proxy.ts` + validasi server `getCurrentUser`) menampilkan profil pengguna nyata dan roadmap fitur tanpa data keuangan palsu, plus tombol keluar dan state loading/error.
- Test frontend tanpa dependensi baru memakai Node test runner: validasi, normalisasi error, parser respons auth, atribut cookie, dan pemeriksaan origin (22 test).
- Skrip `npm run test` dan `npm run typecheck`; `.env.example` frontend berisi `API_BASE_URL`.
- ADR-0002 (perataan gitlink monorepo) dan ADR-0003 (BFF cookie HttpOnly).
- Dokumentasi disinkronkan: OpenAPI 3.1 untuk 4 endpoint, referensi API/error/konvensi, alur autentikasi, arsitektur C4, keamanan &amp; threat model, status, roadmap, requirement, panduan instalasi/environment/testing/troubleshooting.

### Changed

- `finance-backend/config/cors.php`: origin tunggal dari `FRONTEND_URL`, `supports_credentials=false`.
- `finance-backend/.env.example`: menambahkan `FRONTEND_URL` dan `SANCTUM_EXPIRATION`.
- `finance-backend/app/Models/User.php`: memakai `HasApiTokens`.
- Frontend memakai font Space Grotesk + Inter, token desain Neo-Brutalism di `app/globals.css`, dan `.env.local` beralih dari `NEXT_PUBLIC_API_URL` ke `API_BASE_URL` server-side.
- `README.md` root ditulis ulang mengikuti konvensi repository profesional dan menunjuk ke struktur dokumentasi baru (sebelumnya), lalu diperbarui untuk status Fase 1.

### Fixed — Fase 1

- Gitlink `finance-frontend`/`finance-backend` tanpa `.gitmodules` diratakan menjadi berkas biasa yang dilacak repo root (riwayat frontend lama dicadangkan di luar repository).
- Klaim dokumentasi lama yang menyatakan belum ada endpoint autentikasi, `expiration: null`, tidak ada envelope, dan frontend hanya landing bawaan telah dikoreksi agar sesuai source code.
- Artefak teks rusak pada checklist keamanan lama.

### Removed

- Berkas dokumentasi datar lama yang isinya telah dipindahkan ke struktur Diátaxis (sebelumnya).

## Initial commit — backend dan frontend (`d81867f`)

### Added

- Scaffold aplikasi Laravel (`finance-backend/`) dengan konfigurasi Sanctum dan migration bawaan.
- Scaffold aplikasi Next.js (`finance-frontend/`) dengan App Router.
