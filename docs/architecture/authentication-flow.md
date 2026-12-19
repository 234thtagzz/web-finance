# Alur Autentikasi (Diagram Dinamis)

Mekanisme: Laravel Sanctum Personal Access Token dengan masa berlaku (default 24 jam) yang **hanya dipegang server Next.js**. Browser memakai cookie sesi `HttpOnly` same-origin; tidak ada token Sanctum yang dikirim ke JavaScript browser.

## Registrasi / Login melalui BFF

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant BFF as Next.js BFF /api/auth/*
    participant API as Laravel API
    participant DB as MySQL

    B->>BFF: POST /api/auth/login {email, password}<br/>(same-origin, Origin diperiksa)
    BFF->>API: POST /api/login {email, password}
    API->>DB: cari user + cek Hash::check
    alt kredensial valid
        API->>DB: insert personal_access_tokens (expires_at)
        API-->>BFF: 200 {message, data:{user, token, expires_in, expires_at}}
        BFF-->>B: 200 {message, data:user}<br/>Set-Cookie: finance_session=<token>; HttpOnly; SameSite=Lax
    else kredensial salah / validasi / rate limit
        API-->>BFF: 401/422/429 {message, code, errors?}
        BFF-->>B: status sama, body error diteruskan
    else backend tidak dapat dihubungi
        BFF-->>B: 503 {message, code:"SERVICE_UNAVAILABLE"}
    end
```

Registrasi (`/api/auth/register` → `POST /api/register`) mengikuti alur yang sama dengan status `201`. Route handler POST memeriksa `Origin` terhadap `Host` dan menolak origin asing dengan `403 FORBIDDEN` sebagai pertahanan CSRF tambahan di luar `SameSite=Lax`.

## Mengakses Halaman Terproteksi (`/dashboard`, `/categories`, `/transactions`, `/profile`, `/budget-periods`, `/budget-periods/[id]`, `/budget-periods/[id]/monitor`)

```mermaid
sequenceDiagram
    participant B as Browser
    participant Proxy as proxy.ts (matcher halaman terproteksi)
    participant SC as Server Component halaman
    participant API as Laravel GET /api/user

    B->>Proxy: GET /dashboard (cookie finance_session)
    alt cookie tidak ada
        Proxy-->>B: redirect /login
    else cookie ada
        Proxy->>SC: lanjutkan request
        SC->>API: GET /api/user<br/>Authorization: Bearer <token>
        alt token valid
            API-->>SC: 200 {data: user}
            SC-->>B: 200 HTML halaman (shell + data)
        else 401 token tidak valid/kedaluwarsa
            API-->>SC: 401 UNAUTHENTICATED
            SC-->>B: redirect /login
        else backend tidak tersedia
            SC-->>B: 200 state "belum dapat dimuat" + tombol coba lagi
        end
    end
```

`proxy.ts` sengaja bersifat optimistis (hanya cek keberadaan cookie) dan tidak mengalihkan halaman login ke dashboard berdasarkan cookie, agar tidak terjadi loop redirect bila cookie kedaluwarsa/dicabut. Validasi sesungguhnya tetap di server component dan endpoint `/api/auth/me`.

## Pemulihan Sesi, Permintaan API, dan Logout

```mermaid
sequenceDiagram
    participant B as Browser (AuthProvider + Axios)
    participant BFF as Next.js BFF /api/auth/*
    participant API as Laravel API

    Note over B: Saat halaman dimuat ulang
    B->>BFF: GET /api/auth/me (cookie otomatis)
    alt cookie valid
        BFF->>API: GET /api/user (Bearer token)
        API-->>BFF: 200 {data: user}
        BFF-->>B: 200 {data: user}
    else cookie tidak ada / token kedaluwarsa
        BFF-->>B: 401 UNAUTHENTICATED (+ hapus cookie bila dikirim)
    else backend down
        BFF-->>B: 503 SERVICE_UNAVAILABLE
    end

    Note over B: Logout ditekan
    B->>BFF: POST /api/auth/logout
    BFF->>API: POST /api/logout (Bearer token, bila ada cookie)
    API-->>BFF: 200 / 401 (diabaikan)
    BFF-->>B: 200 {message:"Logout berhasil."}<br/>Set-Cookie: finance_session=; Max-Age=0
```

- Axios (`lib/api/client.ts`) memanggil URL same-origin `/api/auth/*`, `/api/categories*`, `/api/transactions*`, dan `/api/budget-periods/**` dengan `withCredentials: true`; interceptor `401` memancarkan event `auth:unauthorized` untuk endpoint non-auth agar `AuthProvider` mereset state.
- `AuthProvider` tidak pernah membaca atau menyimpan token di `localStorage`/JavaScript; satu-satunya sumber identitas adalah `/api/auth/me`.
- Logout di BFF selalu menghapus cookie meskipun panggilan ke backend gagal atau token sudah tidak valid.

Detail konfigurasi dan implikasi keamanan: [../api/authentication.md](../api/authentication.md) dan [../security/authentication-and-authorization.md](../security/authentication-and-authorization.md).
