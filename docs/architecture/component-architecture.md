# C4 Level 3 — Component Architecture

Hanya komponen yang ada di source code yang digambar penuh. Fitur keuangan lanjutan adalah rencana produk.

```mermaid
flowchart TB
    subgraph FE["Frontend (Next.js App Router)"]
        RootLayout["RootLayout + AuthProvider<br/>app/layout.tsx"]
        Proxy["proxy.ts<br/>cek cookie /dashboard"]
        AuthPages["/login, /register<br/>components/auth/*-form.tsx"]
        Dashboard["/dashboard (Server Component)<br/>+ DashboardShell"]
        BFF["app/api/auth/{login,register,me,logout}/route.ts"]
        ApiClient["lib/api/client.ts (Axios)<br/>lib/api/server.ts (server fetch)"]
        AuthLib["lib/auth/*<br/>session cookie, response parser, validation"]
        RootLayout --> AuthPages
        RootLayout --> Dashboard
        AuthPages --> ApiClient
        AuthPages --> AuthLib
        Dashboard --> AuthLib
        ApiClient -->|"same-origin /api/auth/*"| BFF
        BFF --> AuthLib
        BFF -->|"Bearer (server-side)"| ApiClient
        Proxy -.-> Dashboard
    end
    subgraph BE["Backend (Laravel)"]
        Routes["routes/api.php<br/>register, login, logout, user"]
        AuthCtrl["Api\\AuthController"]
        UserCtrl["Api\\UserController"]
        Requests["Auth\\RegisterRequest<br/>Auth\\LoginRequest"]
        Resource["UserResource"]
        Limiters["RateLimiter login/register<br/>AppServiceProvider"]
        MW["auth:sanctum"]
        Routes --> Requests --> AuthCtrl
        Routes --> MW --> UserCtrl --> Resource
        Limiters --> Routes
        AuthCtrl --> Resource
    end
    subgraph DB["Database"]
        Users[(users)]
        Tokens[(personal_access_tokens)]
        Sessions[(sessions)]
    end
    AuthCtrl --> Users
    AuthCtrl --> Tokens
    MW --> Tokens
    UserCtrl --> Users
```

## Inventaris Komponen Aktual

### Frontend

| Komponen | Lokasi | Keterangan |
|---|---|---|
| Root layout | `app/layout.tsx` | Font Space Grotesk + Inter, metadata Uangku, membungkus `AuthProvider` |
| Halaman root | `app/page.tsx` | Mengalihkan ke `/dashboard` atau `/login` berdasarkan status sesi |
| Grup auth | `app/(auth)/layout.tsx`, `login/page.tsx`, `register/page.tsx` | Halaman masuk/daftar; pengguna terautentikasi dialihkan ke `/dashboard` di klien |
| Form auth | `components/auth/login-form.tsx`, `register-form.tsx`, `auth-provider.tsx`, `auth-layout.tsx` | Validasi klien, submit Axios, error server per field, `useAuth` |
| UI kit | `components/ui/{text-field,password-field,form-alert,loading-screen}.tsx` | Komponen form aksesibel sesuai design system Neo-Brutalism |
| Layout aplikasi | `components/layout/{brand-mark,dashboard-shell,logout-button,dashboard-skeleton,dashboard-unavailable}.tsx` | Shell dashboard, tombol keluar, state loading/error |
| Dashboard | `app/dashboard/page.tsx` | Server Component di dalam `<Suspense>`; validasi sesi via `getCurrentUser()` |
| BFF | `app/api/auth/{login,register,me,logout}/route.ts` | Proxy same-origin ke Laravel + manajemen cookie `HttpOnly` |
| Proxy | `proxy.ts` | Redirect optimistis `/dashboard` → `/login` bila cookie sesi tidak ada |
| Library | `lib/api/{client,auth,server,request}.ts`, `lib/auth/{session,server,response,validation,cookie-options,origin,constants,bff}.ts`, `lib/utils/errors.ts`, `types/auth.ts` | Klien Axios, fetch server, helper cookie/validasi/normalisasi error, tipe |
| Skrip & test | `package.json` (`lint`, `typecheck`, `test`, `build`), `tests/*.test.mjs` | Test unit Node untuk validasi, normalisasi error, helper auth/BFF |

### Backend

| Komponen | Lokasi | Keterangan |
|---|---|---|
| Route API | `routes/api.php` | `POST /register`, `POST /login`, `POST /logout`, `GET /user` |
| Auth controller | `app/Http/Controllers/Api/AuthController.php` | Register, login (pesan generik), logout (cabut token aktif), penerbitan token dengan `expires_at` |
| User controller | `app/Http/Controllers/Api/UserController.php` | Mengembalikan `UserResource` pengguna login |
| Form Request | `app/Http/Requests/Auth/{RegisterRequest,LoginRequest}.php` | Normalisasi `name`/`email`, aturan validasi, pesan Indonesia |
| Resource | `app/Http/Resources/UserResource.php` | Hanya kolom aman: `id`, `name`, `email`, `email_verified_at`, `created_at`, `updated_at` |
| Rate limiter | `app/Providers/AppServiceProvider.php` | Limiter `login` (10/email+IP, 30/IP per menit) dan `register` (10/IP per menit) |
| Exception JSON | `bootstrap/app.php` | Format error seragam `UNAUTHENTICATED`, `VALIDATION_ERROR`, `TOO_MANY_REQUESTS` |
| Model User | `app/Models/User.php` | `HasApiTokens`, fillable `name,email,password`, hidden `password,remember_token`, cast `hashed` |

**Belum ada:** model/controller/migration `Category`, `Transaction`, `Budget`; endpoint ringkasan dashboard; verifikasi email dan reset password.

## Lifecycle Request Aktual (`POST /api/login`)

1. Request masuk ke router Laravel (`routes/api.php` → middleware `throttle:login`).
2. `LoginRequest` menormalkan email lalu memvalidasi input (gagal → `422 VALIDATION_ERROR`).
3. `AuthController::login()` mencari user dan `Hash::check`; gagal → `401 INVALID_CREDENTIALS` dengan pesan generik.
4. Sukses → `createToken('auth-token', ['*'], $expiresAt)` lalu respons `200` dengan `message` dan `data {user, token, token_type, expires_in, expires_at}`.
5. Rate limit terlampaui → `429 TOO_MANY_REQUESTS` + header `Retry-After`. Exception pada `api/*` selalu dirender JSON (`bootstrap/app.php`).
