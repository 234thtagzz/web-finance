# Pengujian

## Backend — PHPUnit

Konfigurasi: `finance-backend/phpunit.xml` (test suite `Unit` → `tests/Unit`, `Feature` → `tests/Feature`). Environment test memakai SQLite in-memory (`DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`), cache/session array, antrean sync, dan `BCRYPT_ROUNDS=4` — sehingga test tidak bergantung pada MySQL lokal.

```bash
# dari finance-backend/
php artisan test
```

Yang sudah ada: `tests/Feature/ExampleTest.php` (GET `/` → 200) dan `tests/Unit/ExampleTest.php` (`assertTrue(true)`). Belum ada test untuk fitur produk karena fiturnya belum ada.

Ekspektasi untuk pekerjaan baru: perilaku endpoint baru (termasuk `401` tanpa token dan isolasi data antar-pengguna) dicakup test Feature sebelum merge ([../../CONTRIBUTING.md](../../CONTRIBUTING.md)).

## Frontend

Hanya lint yang tersedia:

```bash
# dari finance-frontend/
npm run lint
npm run build
```

Belum ada test runner (tidak ada konfigurasi Jest/Vitest/Playwright di `package.json`). Status ini dicatat apa adanya; penambahan test frontend adalah pekerjaan terpisah yang perlu keputusan dependensi baru.

## Verifikasi Manual Minimal

Lihat langkah verifikasi di [../getting-started/first-run.md](../getting-started/first-run.md): landing `:3000`, `/up` di `:8000`, dan `401` pada `GET /api/user` tanpa token.
