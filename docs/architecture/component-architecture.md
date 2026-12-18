# C4 Level 3 — Component Architecture

Hanya komponen yang ada di source code yang digambar penuh. Komponen dalam kerangka putus-putus adalah rencana produk.

```mermaid
flowchart TB
    subgraph FE["Frontend (Next.js App Router)"]
        Layout["RootLayout<br/>app/layout.tsx"]
        Page["Home (landing bawaan)<br/>app/page.tsx"]
        CSS["globals.css<br/>Tailwind v4"]
        Layout --> Page
        Layout --> CSS
    end
    subgraph BE["Backend (Laravel)"]
        Routes["routes/api.php<br/>GET /user"]
        MW["Middleware auth:sanctum<br/>(bawaan Sanctum)"]
        Closure["Route closure<br/>return $request->user()"]
        UserModel["App\\Models\\User"]
        Routes --> MW --> Closure --> UserModel
    end
    subgraph DB["Database"]
        Users[(users)]
        Tokens[(personal_access_tokens)]
        Sessions[(sessions)]
    end
    Page -.->|"direncanakan: Axios + Bearer Token"| Routes
    UserModel --> Users
    MW --> Tokens
    UserModel -.-> Sessions
```

## Inventaris Komponen Aktual

| Komponen | Lokasi | Keterangan |
|---|---|---|
| `RootLayout` | `finance-frontend/app/layout.tsx` | HTML shell, font Geist, metadata bawaan |
| Halaman landing | `finance-frontend/app/page.tsx` | Halaman contoh bawaan Next.js |
| Route API | `finance-backend/routes/api.php` | Satu route: `GET /user` + `auth:sanctum` |
| Model User | `finance-backend/app/Models/User.php` | Fillable `name,email,password`; hidden `password,remember_token`; cast password `hashed` |
| Base Controller | `app/Http/Controllers/Controller.php` | Kosong (abstract) |
| Service provider | `app/Providers/AppServiceProvider.php` | Kosong (bawaan) |

**Belum ada:** direktori `components/`, `hooks/`, `services/`, `lib/` di frontend; `app/Http/Requests`, `app/Http/Resources`, `app/Http/Middleware` kustom, serta model/controller fitur keuangan di backend.

## Lifecycle Request Aktual (`GET /api/user`)

1. Request masuk ke router Laravel (`bootstrap/app.php` mendaftarkan `routes/api.php`).
2. Middleware `auth:sanctum` memvalidasi Bearer Token terhadap `personal_access_tokens` (atau sesi `web` untuk domain stateful).
3. Closure mengembalikan `$request->user()`; Eloquent menyembunyikan `password` & `remember_token`.
4. Exception pada path `api/*` dirender sebagai JSON (`bootstrap/app.php`).
