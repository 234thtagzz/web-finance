# Alur Data (Data Flow)

## Alur Aktual — Autentikasi

Fase 1 menghadirkan alur data autentikasi end-to-end:

```mermaid
flowchart LR
    Browser[Browser<br/>form React]
    BFF["Next.js BFF<br/>/api/auth/*"]
    Cookie["Cookie finance_session<br/>HttpOnly; SameSite=Lax"]
    API["Laravel API<br/>/api/login, /api/register,<br/>/api/logout, /api/user"]
    DB[(MySQL<br/>users + personal_access_tokens)]

    Browser -->|"POST JSON same-origin"| BFF
    BFF -->|"Bearer / kredensial"| API
    API -->|"Hash::check / createToken / delete token"| DB
    API -->|"envelope JSON"| BFF
    BFF -->|"Set-Cookie / hapus cookie"| Cookie
    Cookie -->|"otomatis saat request"| BFF
    BFF -->|"data user tanpa token"| Browser
```

- Browser hanya berkomunikasi dengan origin Next.js (`:3000`). Axios memanggil `/api/auth/*`.
- BFF membaca `API_BASE_URL` (server-side env) dan memanggil Laravel di `:8000`.
- Saat halaman dimuat, `AuthProvider` memanggil `/api/auth/me`; route ini meneruskan token cookie ke `GET /api/user`. Bila `401`, cookie dihapus dan pengguna dianggap belum login.
- Server Component `/dashboard` memanggil `getCurrentUser()` → `GET /api/user` secara server-side (tanpa melewati BFF HTTP) untuk memvalidasi sesi sebelum merender halaman.

## Alur yang Direncanakan (Belum Diimplementasikan)

Pembuatan transaksi, kategori, anggaran, dan ringkasan dashboard pada spesifikasi awal **belum memiliki endpoint, tabel, maupun halaman**, sehingga tidak digambar sebagai diagram alur aktual. Saat fitur tersebut dibangun, rantai yang diharapkan (melewati BFF/server yang sama untuk menjaga token tetap server-side):

```text
Form frontend → route/BFF Next.js → POST API (Bearer) → Form Request validasi → Controller
→ Eloquent (terfilter user_id) → tabel transactions/categories → JSON response
```

Rancangan skema usulannya dapat dilihat, dengan label jelas, di [../database/relationships.md](../database/relationships.md).
