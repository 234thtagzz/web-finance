# Status Proyek

Satu-satunya sumber kebenaran status implementasi. Diperbarui berdasarkan inspeksi source code (manifest, route, model, migration, direktori `app/`). Terakhir diverifikasi terhadap working tree saat refactor dokumentasi Diátaxis dikerjakan.

## Ringkasan

| Area | Status |
|---|---|
| Frontend scaffold | Ada — landing bawaan Next.js saja |
| Backend scaffold | Ada — 1 endpoint API terproteksi |
| Autentikasi | Terbatas (konfigurasi + `GET /api/user`) |
| Fitur keuangan (transaksi, kategori, dashboard, anggaran) | Belum diimplementasikan |

## Detail per Area

### Frontend

| Item | Status | Bukti |
|---|---|---|
| App Router &amp; root layout | Ada | `app/layout.tsx`, `app/page.tsx`, `app/globals.css` |
| Halaman produk (login/dashboard/transaksi/kategori) | Belum | Tidak ada route lain di `app/` |
| Komponen/hooks/service API | Belum | Tidak ada `components/`, `hooks/`, `services/`, `lib/` |
| `axios`, `lucide-react`, `recharts` | Terpasang, belum dipakai | `package.json`; nol impor di `app/` |
| Test frontend | Belum | Hanya skrip `lint` |

### Backend

| Item | Status | Bukti |
|---|---|---|
| Laravel + Sanctum terpasang | Ada | `composer.json`, `config/sanctum.php` |
| `GET /api/user` (`auth:sanctum`) | Ada | `routes/api.php` |
| `GET /` web &amp; health `/up` | Ada | `routes/web.php`, `bootstrap/app.php` |
| Model `User` | Ada | `app/Models/User.php` |
| Model/controller/request/resource fitur keuangan | Belum | `app/` hanya berisi `User` &amp; base `Controller` |
| Test | Contoh bawaan saja | `tests/Feature/ExampleTest.php`, `tests/Unit/ExampleTest.php` |

### Database &amp; API

| Item | Status | Bukti |
|---|---|---|
| 9 tabel bawaan Laravel | Ada (migration) | 4 berkas di `database/migrations/` |
| Tabel `categories`/`transactions`/`budgets` | Belum | Tidak ada migration |
| Endpoint register/login/logout | Belum | Tidak ada di `routes/api.php` maupun [../api/openapi.yaml](../api/openapi.yaml) |
| OpenAPI 3.1 | Ada (hanya endpoint aktual) | `docs/api/openapi.yaml` |
| `.env` backend &amp; `.env.local` frontend | Ada di lokal (nilai tidak didokumentasikan) | berkas ter-ignore; kunci `DB_*`, `NEXT_PUBLIC_API_URL` terdaftar |

## Ketidaksesuaian Spesifikasi Awal vs Source Code

| Spesifikasi awal | Kondisi aktual |
|---|---|
| Fitur keuangan lengkap | Baru scaffold; fitur produk belum dibangun |
| "Recharts / Chart.js" | Hanya Recharts terpasang, belum dipakai; Chart.js tidak ada |
| Database MySQL `finance_db` | Target proyek; template `.env.example` bawaan memakai SQLite |
| Monorepo mulus | Folder app masih gitlink tanpa `.gitmodules` |
