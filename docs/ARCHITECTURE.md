# Architecture — Personal Finance Management

## Gambaran Umum Arsitektur

Proyek ini menggunakan arsitektur **Full-Stack Decoupled Monorepo**. Frontend dan backend adalah aplikasi terpisah yang berkomunikasi melalui HTTP REST API. Keduanya berada dalam satu repository monorepo di root `web-finance/`.

```
web-finance/
├── finance-frontend/   # Next.js App Router (port 3000)
├── finance-backend/    # Laravel REST API (port 8000)
└── docs/               # Dokumentasi
```

## Frontend Layer

Frontend dibangun dengan:

- **Next.js 16.5.3** dengan App Router
- **React 19.3.1**
- **TypeScript ^5**
- **Tailwind CSS 4.3.3**
- **Axios ^1.22.0** untuk HTTP client
- **Lucide React ^1.94.0** untuk ikon
- **Recharts ^3.11.3** untuk grafik

Struktur direktori saat ini (minimal / boilerplate):

```text
finance-frontend/
├── app/
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Halaman utama (landing default Next.js)
│   └── globals.css     # Gaya global Tailwind
├── next.config.ts      # Konfigurasi Next.js
├── tsconfig.json       # Konfigurasi TypeScript
├── package.json        # Dependency dan skrip
└── eslint.config.mjs   # Konfigurasi ESLint
```

> **Catatan:** Saat ini frontend hanya menampilkan halaman landing default Next.js. Tidak ada halaman, komponen, service API, atau hook untuk manajemen keuangan.

## Communication Layer

Komunikasi antara frontend dan backend melalui:

- **Protokol:** HTTP/HTTPS
- **Format:** JSON
- **Autentikasi:** Bearer Token (Laravel Sanctum)
- **CORS:** Dikonfigurasi di `finance-backend/config/cors.php` untuk mengizinkan `http://localhost:3000`
- **Base URL Backend:** `http://localhost:8000`
- **Base URL Frontend:** `http://localhost:3000`

Konfigurasi CORS (`config/cors.php`):

```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_methods' => ['*'],
'allowed_origins' => ['http://localhost:3000'],
'allowed_headers' => ['*'],
'supports_credentials' => true,
```

## Backend Layer

Backend dibangun dengan:

- **Laravel Framework ^13.17**
- **PHP 8.3**
- **Laravel Sanctum ^4.0** untuk autentikasi token
- **Eloquent ORM** untuk akses database

Struktur direktori saat ini:

```text
finance-backend/
├── app/
│   ├── Http/
│   │   └── Controllers/
│   │       └── Controller.php       # Base controller (kosong)
│   ├── Models/
│   │   └── User.php                 # Model pengguna standar Laravel
│   └── Providers/
│       └── AppServiceProvider.php
├── bootstrap/
│   └── app.php                      # Bootstrap aplikasi Laravel
├── config/
│   ├── cors.php                     # Konfigurasi CORS
│   ├── sanctum.php                  # Konfigurasi Sanctum
│   ├── auth.php                     # Konfigurasi autentikasi
│   └── database.php                 # Konfigurasi database
├── database/
│   ├── migrations/                  # Migration database
│   ├── factories/
│   │   └── UserFactory.php
│   └── seeders/
│       └── DatabaseSeeder.php
├── routes/
│   ├── api.php                      # Route API (hanya GET /user)
│   ├── web.php                      # Route web (hanya /)
│   └── console.php                  # Route Artisan
├── artisan                          # CLI Laravel
├── composer.json                    # Dependency PHP
└── phpunit.xml                      # Konfigurasi PHPUnit
```

Route API yang tersedia (`routes/api.php`):

```php
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

Hanya satu endpoint API yang tersedia: `GET /api/user` yang memerlukan autentikasi Sanctum dan mengembalikan data pengguna yang terautentikasi.

> **Catatan:** Tidak ada controller, model, migration, atau route untuk transaksi, kategori, dashboard, atau fitur keuangan lainnya.

## Database Layer

Database yang didukung: MySQL (nama target: `finance_db`).

Konfigurasi default Laravel menggunakan SQLite untuk development. Untuk menggunakan MySQL, ubah di file `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=finance_db
DB_USERNAME=root
DB_PASSWORD=
```

Tabel database yang tersedia melalui migration:

| Tabel | Deskripsi | Status |
|-------|-----------|--------|
| `users` | Data pengguna | Tersedia (migration) |
| `password_reset_tokens` | Token reset password | Tersedia (migration) |
| `sessions` | Data sesi | Tersedia (migration) |
| `personal_access_tokens` | Token akses Sanctum | Tersedia (migration) |
| `cache` | Cache aplikasi | Tersedia (migration) |
| `cache_locks` | Lock cache | Tersedia (migration) |
| `jobs` | Antrean pekerja | Tersedia (migration) |
| `job_batches` | Batch pekerja | Tersedia (migration) |
| `failed_jobs` | Pekerja gagal | Tersedia (migration) |

Tabel untuk transaksi, kategori, dan fitur keuangan lainnya **belum tersedia** (belum ada migration).

## Hubungan Antar-Layer

```mermaid
graph TD
    subgraph Frontend ["Frontend (Next.js) - Port 3000"]
        A[Browser / Client]
        B[App Router]
        C[Axios HTTP Client]
    end

    subgraph Communication ["Communication Layer (HTTP/JSON)"]
        D[REST API Request]
        E[JSON Response]
        F[Bearer Token Header]
    end

    subgraph Backend ["Backend (Laravel) - Port 8000"]
        G[Routes /api]
        H[Middleware auth:sanctum]
        I[Controllers]
        J[Eloquent ORM]
    end

    subgraph Database ["Database Layer (MySQL: finance_db)"]
        K[Tabel users]
        L[Tabel personal_access_tokens]
        M[Tabel sessions]
    end

    A --> B
    B --> C
    C --> D
    D --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    J --> L
    J --> M
    G --> E
    E --> C
    C --> B
```

## Mekanisme HTTP Request dan Response

### Request

Frontend mengirim request HTTP ke backend melalui Axios:

```
GET http://localhost:8000/api/user
Authorization: Bearer <sanctum_token>
Accept: application/json
```

### Response

Backend merespons dengan JSON:

```json
{
    "id": 1,
    "name": "Test User",
    "email": "test@example.com",
    "email_verified_at": null,
    "created_at": "2026-12-18T10:00:00.000000Z",
    "updated_at": "2026-12-18T10:00:00.000000Z"
}
```

## Alur Autentikasi

```mermaid
sequenceDiagram
    participant User as Pengguna
    participant FE as Frontend (Next.js)
    participant BE as Backend (Laravel)
    participant DB as Database (MySQL)

    User->>FE: Klik tombol Login / Register
    FE->>BE: POST /api/register (atau /api/login)
    alt Endpoint tersedia
        BE->>DB: Validasi kredensial & buat/user
        BE-->>FE: Token Sanctum (Bearer Token)
        FE-->>FE: Simpan token di localStorage / cookie
        FE->>BE: GET /api/user (dengan header Authorization: Bearer <token>)
        BE->>DB: Cari user berdasarkan token
        BE-->>FE: Data pengguna
    else Endpoint tidak tersedia
        BE-->>FE: 404 Not Found
    end
```

> **Catatan:** Endpoint `/api/register` dan `/api/login` belum diimplementasikan. Saat ini hanya tersedia `GET /api/user` yang memerlukan token yang sudah ada.

## Alur CRUD Transaksi

Alur CRUD transaksi **belum diimplementasikan**. Berikut adalah alur yang direncanakan berdasarkan spesifikasi awal:

```mermaid
sequenceDiagram
    participant User as Pengguna
    participant FE as Frontend
    participant BE as Backend (Laravel)
    participant DB as Database (MySQL)

    User->>FE: Isi form transaksi (jumlah, tipe, kategori, tanggal)
    FE->>BE: POST /api/transactions (dengan Bearer Token)
    BE->>BE: Validasi input (Form Request)
    BE->>DB: Simpan transaksi ke tabel transactions
    DB-->>BE: Konfirmasi penyimpanan
    BE-->>FE: Response JSON (data transaksi baru)
    FE-->>FE: Perbarui tampilan daftar transaksi dan dashboard
```

> **Catatan:** Endpoint `/api/transactions` belum tersedia. Diagram di atas adalah alur yang direncanakan, tidak berdasarkan implementasi aktual.

## Alur Dashboard

Alur dashboard **belum diimplementasikan**. Berikut adalah alur yang direncanakan:

```mermaid
sequenceDiagram
    participant User as Pengguna
    participant FE as Frontend
    participant BE as Backend (Laravel)
    participant DB as Database (MySQL)

    User->>FE: Buka halaman dashboard
    FE->>BE: GET /api/dashboard/summary (dengan Bearer Token)
    BE->>DB: Hitung total pemasukan, pengeluaran, saldo
    DB-->>BE: Data agregasi
    BE-->>FE: Response JSON (ringkasan keuangan)
    FE->>FE: Render kartu saldo dan grafik (Recharts)
```

> **Catatan:** Endpoint `/api/dashboard/summary` belum tersedia. Diagram di atas adalah alur yang direncanakan, tidak berdasarkan implementasi aktual.

## Data Flow Diagram

```mermaid
flowchart TD
    subgraph Client ["Client Side (Browser)"]
        UI[UI Components]
        Store[State Management / localStorage]
        API[Axios Service]
    end

    subgraph Network ["Network (HTTP)"]
        Req[HTTP Request + Bearer Token]
        Res[HTTP Response JSON]
    end

    subgraph Server ["Server Side (Laravel)"]
        Middleware[Middleware: auth:sanctum, CORS]
        Route[Route: /api/user]
        Controller[Controller / Closure]
        Model[Eloquent Model: User]
        DB[(MySQL: finance_db)]
    end

    UI -->|User action| Store
    Store -->|Token| API
    API -->|GET /api/user| Req
    Req --> Middleware
    Middleware -->|Validate token| Route
    Route --> Controller
    Controller --> Model
    Model -->|Query| DB
    DB -->|Result| Model
    Model --> Controller
    Controller -->|JSON| Res
    Res --> API
    API -->|Update UI| UI
```

## Ringkasan Komponen yang Tersedia

| Komponen | File | Status |
|----------|------|--------|
| Frontend App Router | `finance-frontend/app/layout.tsx` | Tersedia |
| Frontend Halaman Utama | `finance-frontend/app/page.tsx` | Tersedia (default) |
| Frontend Gaya Global | `finance-frontend/app/globals.css` | Tersedia |
| Backend Route API | `finance-backend/routes/api.php` | Tersedia (hanya `/user`) |
| Backend Route Web | `finance-backend/routes/web.php` | Tersedia (hanya `/`) |
| Backend Model User | `finance-backend/app/Models/User.php` | Tersedia |
| Backend Controller | `finance-backend/app/Http/Controllers/Controller.php` | Tersedia (kosong) |
| Backend Config CORS | `finance-backend/config/cors.php` | Tersedia |
| Backend Config Sanctum | `finance-backend/config/sanctum.php` | Tersedia |
| Migration Users | `database/migrations/0001_01_01_000000_create_users_table.php` | Tersedia |
| Migration Sanctum Tokens | `database/migrations/2026_12_18_055314_create_personal_access_tokens_table.php` | Tersedia |