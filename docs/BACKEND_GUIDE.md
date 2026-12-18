# Backend Guide — Personal Finance Management

## Gambaran Umum

Backend dibangun dengan **Laravel Framework ^13.17** dan **PHP 8.3**. Menggunakan **Laravel Sanctum ^4.0** untuk autentikasi berbasis token, **Eloquent ORM** untuk akses database, dan menyediakan **REST API** dengan format JSON.

Development server berjalan di `http://localhost:8000`.

> **Peringatan:** Backend saat ini masih dalam tahap boilerplate Laravel default. Hanya satu endpoint API tersedia: `GET /api/user` dengan middleware `auth:sanctum`. Tidak ada controller, model, migration, atau route untuk fitur manajemen keuangan (transaksi, kategori, dashboard, dll.).

## Struktur Direktori

```text
finance-backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   └── Controller.php       # Base controller (kosong)
│   │   ├── Middleware/              # Tidak ada middleware kustom
│   │   └── Kernel.php               # Tidak ada (Laravel 11+ menggunakan bootstrap/app.php)
│   ├── Models/
│   │   └── User.php                 # Model pengguna standar Laravel
│   └── Providers/
│       └── AppServiceProvider.php   # Service provider (kosong)
├── bootstrap/
│   ├── app.php                      # Bootstrap aplikasi Laravel
│   ├── cache/
│   │   ├── packages.php
│   │   └── services.php
│   └── providers.php
├── config/
│   ├── app.php                      # Konfigurasi aplikasi
│   ├── auth.php                     # Konfigurasi autentikasi
│   ├── cache.php                    # Konfigurasi cache
│   ├── cors.php                     # Konfigurasi CORS
│   ├── database.php                 # Konfigurasi database
│   ├── filesystems.php              # Konfigurasi sistem file
│   ├── logging.php                  # Konfigurasi logging
│   ├── mail.php                     # Konfigurasi email
│   ├── queue.php                    # Konfigurasi antrean
│   ├── sanctum.php                  # Konfigurasi Sanctum
│   ├── session.php                  # Konfigurasi sesi
│   └── services.php                 # Konfigurasi layanan pihak ketiga
├── database/
│   ├── migrations/
│   │   ├── 0001_01_01_000000_create_users_table.php
│   │   ├── 0001_01_01_000001_create_cache_table.php
│   │   ├── 0001_01_01_000002_create_jobs_table.php
│   │   └── 2026_12_18_055314_create_personal_access_tokens_table.php
│   ├── factories/
│   │   └── UserFactory.php
│   └── seeders/
│       └── DatabaseSeeder.php
├── routes/
│   ├── api.php                      # Route API (hanya GET /user)
│   ├── web.php                      # Route web (hanya /)
│   └── console.php                  # Route Artisan
├── storage/                         # Storage Laravel (log, cache, framework)
├── tests/
│   ├── Feature/
│   │   └── ExampleTest.php
│   └── Unit/
│       └── ExampleTest.php
├── public/
│   └── index.php                    # Entry point aplikasi
├── artisan                          # CLI Laravel
├── composer.json                    # Dependency PHP
├── composer.lock                    # Lock file dependency
├── phpunit.xml                      # Konfigurasi PHPUnit
└── vite.config.js                   # Konfigurasi Vite (bawaan Laravel)
```

## Bootstrap

File: `bootstrap/app.php`

```php
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        //
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
```

- Route web: `routes/web.php`
- Route API: `routes/api.php`
- Command Artisan: `routes/console.php`
- Health check: `/up`
- Error rendering: JSON untuk request ke `api/*` atau yang men-format JSON

## Routes

### routes/api.php

```php
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

Hanya satu route API yang tersedia:

| Method | Path | Middleware | Deskripsi |
|--------|------|------------|-----------|
| `GET` | `/api/user` | `auth:sanctum` | Mengembalikan data pengguna terautentikasi |

### routes/web.php

```php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});
```

Hanya satu route web yang tersedia:

| Method | Path | Deskripsi |
|--------|------|-----------|
| `GET` | `/` | Menampilkan halaman welcome.blade.php |

### routes/console.php

```php
<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
```

## Controllers

File: `app/Http/Controllers/Controller.php`

```php
<?php

namespace App\Http\Controllers;

abstract class Controller
{
    //
}
```

Base controller kosong. Tidak ada controller kustom untuk fitur apa pun.

## Models

File: `app/Models/User.php`

Model `User` extends `Illuminate\Foundation\Auth\User as Authenticatable`:

| Attribut | Nilai |
|----------|-------|
| Namespace | `App\Models` |
| Extends | `Authenticatable` |
| Traits | `HasFactory`, `Notifiable` |
| Fillable | `name`, `email`, `password` |
| Hidden | `password`, `remember_token` |
| Casts | `email_verified_at` → `datetime`, `password` → `hashed` |

Tidak ada model lain (tidak ada `Category`, `Transaction`, `Budget`, dll.).

## Migrations

Semua migration ada di `database/migrations/`:

| File | Tabel yang Dibuat | Status |
|------|-------------------|--------|
| `0001_01_01_000000_create_users_table.php` | `users`, `password_reset_tokens`, `sessions` | Tersedia |
| `2026_12_18_055314_create_personal_access_tokens_table.php` | `personal_access_tokens` | Tersedia |
| `0001_01_01_000001_create_cache_table.php` | `cache`, `cache_locks` | Tersedia |
| `0001_01_01_000002_create_jobs_table.php` | `jobs`, `job_batches`, `failed_jobs` | Tersedia |

Tidak ada migration untuk `categories`, `transactions`, atau `budgets`.

## Middleware

Tidak ada middleware kustom yang dibuat. Middleware yang digunakan:

- `auth:sanctum` — untuk proteksi route API (sudah bawaan Laravel Sanctum)
- CORS middleware — dikonfigurasi di `config/cors.php`

Konfigurasi CORS (`config/cors.php`):

```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_methods' => ['*'],
'allowed_origins' => ['http://localhost:3000'],
'allowed_headers' => ['*'],
'supports_credentials' => true,
```

## Form Requests

Tidak ada Form Request class yang ada. Validasi input tidak diimplementasikan karena tidak ada endpoint yang menerima input body.

## API Resources

Tidak ada API Resource class yang ada. Respons API dikembalikan langsung sebagai model atau array.

## Eloquent Relationships

Hanya model `User` yang ada. Tidak ada relasi Eloquent yang didefinisikan untuk fitur manajemen keuangan.

Relasi yang tersedia melalui Laravel bawaan:
- `User` → `personal_access_tokens` (via Laravel Sanctum, polymorphic morph many)
- `User` → `sessions` (via session database driver, foreign key `user_id`)

## Business Logic

Tidak ada business logic yang diimplementasikan. Semua logika aplikasi (manajemen transaksi, kategori, dashboard, dll.) belum ada.

## Error Handling

File: `bootstrap/app.php`

```php
$exceptions->shouldRenderJsonWhen(
    fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
);
```

Untuk request ke `api/*` atau yang men-format JSON, exception akan dirender sebagai JSON. Untuk request lain, Laravel akan menampilkan halaman error HTML default.

## CORS Configuration

File: `config/cors.php`

| Opsi | Nilai | Keterangan |
|------|-------|------------|
| `paths` | `['api/*', 'sanctum/csrf-cookie']` | Path yang dikenai CORS |
| `allowed_methods` | `['*']` | Semua metode HTTP diizinkan |
| `allowed_origins` | `['http://localhost:3000']` | Hanya origin frontend yang diizinkan |
| `allowed_headers` | `['*']` | Semua header diizinkan |
| `exposed_headers` | `[]` | Tidak ada header yang diekspos |
| `max_age` | `0` | Tidak ada caching preflight |
| `supports_credentials` | `true` | Izinkan kredensial (cookie, auth header) |

## Alur Pemrosesan Request (Route hingga Database)

Berikut adalah alur pemrosesan request untuk endpoint yang tersedia (`GET /api/user`):

```mermaid
sequenceDiagram
    participant Client as Klien (Browser/Frontend)
    participant Router as Laravel Router
    participant Middleware as Middleware auth:sanctum
    participant Controller as Route Closure
    participant Model as User Model
    participant DB as Database (MySQL/SQLite)

    Client->>Router: GET /api/user\nHeader: Authorization: Bearer <token>
    Router->>Middleware: auth:sanctum
    Middleware->>DB: Validasi token di personal_access_tokens
    alt Token valid
        DB-->>Middleware: Data user
        Middleware->>Controller: Request + User object
        Controller->>Model: $request->user()
        Model-->>Controller: Return user data
        Controller-->>Router: JSON response
        Router-->>Client: 200 OK + JSON user
    else Token tidak valid
        Middleware-->>Router: 401 Unauthorized
        Router-->>Client: 401 + {"message": "Unauthenticated."}
    end
```

Langkah-langkah:
1. Klien mengirim request `GET /api/user` dengan header `Authorization: Bearer <token>`
2. Laravel Router mencocokkan route di `routes/api.php`
3. Middleware `auth:sanctum` memvalidasi token melalui tabel `personal_access_tokens`
4. Jika valid, route closure mengembalikan `$request->user()` (model User)
5. Laravel mengubah model menjadi JSON response
6. Klien menerima respons JSON dengan data pengguna

## Cara Menjalankan Backend

Dari direktori `finance-backend/`:

```bash
# 1. Instal dependency PHP
composer install

# 2. Buat file .env (salin dari .env.example jika tersedia, atau buat manual)
cp .env.example .env  # jika .env.example tersedia

# 3. Generate application key
php artisan key:generate

# 4. Konfigurasi database di file .env
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=finance_db
# DB_USERNAME=root
# DB_PASSWORD=

# 5. Jalankan migration
php artisan migrate

# 6. Jalankan development server
php artisan serve
```

Backend akan tersedia di `http://localhost:8000`.

## Testing

File konfigurasi: `phpunit.xml`

Test menggunakan SQLite in-memory database (`:memory:`) untuk kecepatan.

| Test Suite | Direktori |
|------------|-----------|
| Unit | `tests/Unit/` |
| Feature | `tests/Feature/` |

Contoh test yang ada:
- `tests/Feature/ExampleTest.php` — test GET `/` mengembalikan status 200
- `tests/Unit/ExampleTest.php` — test `assertTrue(true)`

Jalankan test:

```bash
php artisan test
```

## Environment Variables yang Diperlukan (Backend)

| Variabel | Contoh | Keterangan |
|----------|--------|------------|
| `APP_NAME` | `Personal Finance` | Nama aplikasi |
| `APP_ENV` | `local` | Environment |
| `APP_DEBUG` | `true` | Debug mode |
| `APP_URL` | `http://localhost:8000` | URL aplikasi |
| `DB_CONNECTION` | `mysql` | Driver database |
| `DB_HOST` | `127.0.0.1` | Host database |
| `DB_PORT` | `3306` | Port database |
| `DB_DATABASE` | `finance_db` | Nama database |
| `DB_USERNAME` | `root` | Username database |
| `DB_PASSWORD` | `` | Password database |
| `SANCTUM_STATEFUL_DOMAINS` | `localhost,localhost:3000` | Domain stateful Sanctum |

> **Catatan:** File `.env` tidak tersedia di repository. Harus dibuat manual sebelum menjalankan backend.

## Standar Controller Laravel (Rekomendasi)

Karena tidak ada controller kustom yang ada, berikut adalah standar yang disarankan untuk pengembangan selanjutnya:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Transaction;
use App\Http\Requests\StoreTransactionRequest;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        return $request->user()->transactions()->paginate();
    }

    public function store(StoreTransactionRequest $request)
    {
        $transaction = $request->user()->transactions()->create($request->validated());
        return response()->json($transaction, 201);
    }
}
```

## Standar Validasi (Rekomendasi)

Gunakan Laravel Form Request untuk validasi:

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTransactionRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'amount' => 'required|numeric|min:0',
            'type' => 'required|in:income,expense',
            'category_id' => 'required|exists:categories,id',
            'transaction_date' => 'required|date',
            'description' => 'nullable|string',
        ];
    }

    public function authorize(): bool
    {
        return true;
    }
}
```

## Standar Response JSON (Rekomendasi)

Struktur respons yang konsisten:

```json
{
    "success": true,
    "data": { ... },
    "message": "Operasi berhasil"
}
```

Untuk error validasi:

```json
{
    "success": false,
    "message": "Validasi gagal",
    "errors": {
        "amount": ["Amount harus berupa angka."]
    }
}
```

## Perbedaan Spesifikasi Awal vs Implementasi Aktual

| Aspek | Spesifikasi Awal | Implementasi Aktual |
|-------|-----------------|---------------------|
| Framework | Laravel PHP 8.3 | ✅ Laravel ^13.17, PHP 8.3 |
| Autentikasi | Laravel Sanctum | ✅ Terkonfigurasi, hanya `/user` |
| Controller | Controllers untuk transaksi, kategori, dll. | ❌ Hanya base Controller kosong |
| Model | User, Category, Transaction, Budget | ❌ Hanya User |
| Migration | Tabel untuk semua fitur keuangan | ❌ Hanya tabel default Laravel |
| Route API | Endpoint lengkap untuk semua fitur | ❌ Hanya `GET /api/user` |
| Form Request | Validasi input | ❌ Tidak ada |
| API Resource | Transformasi respons | ❌ Tidak ada |
| CORS | Dikonfigurasi untuk `localhost:3000` | ✅ Terkonfigurasi |