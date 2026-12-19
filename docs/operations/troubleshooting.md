# Troubleshooting

## Koneksi MySQL Gagal

**Gejala:** `php artisan migrate` gagal dengan error koneksi/`Access denied`. **Penyebab umum:** MySQL belum menyala (Laragon belum di-Start All), database `finance_db` belum dibuat, atau `.env` masih memakai default template SQLite. **Solusi:** nyalakan MySQL, buat database, set `DB_CONNECTION=mysql` dan `DB_*` di `.env`, jalankan ulang migration. Lihat [../getting-started/environment-setup.md](../getting-started/environment-setup.md).

## Migration Error

Periksa dengan `php artisan migrate:status` dari `finance-backend/`. Bila `.env` belum benar, migration bisa menyentuh database yang salah — perbaiki `.env` dulu, baru `php artisan migrate`. Hindari `migrate:fresh` pada data penting ([../database/migrations.md](../database/migrations.md)).

## Halaman Putih / Gagal Memuat Data

1. Pastikan backend menyala di `:8000` dan health check `http://localhost:8000/up` merespons.
2. Pastikan `API_BASE_URL` di `finance-frontend/.env.local` menunjuk `http://127.0.0.1:8000/api` (restart `npm run dev` setelah mengubah env). Gunakan `127.0.0.1`, bukan `localhost`; `php artisan serve` pada IPv4 dan resolusi IPv6 `localhost` dapat membuat fetch server Next.js gagal (`503`).
3. Periksa `FRONTEND_URL` di `finance-backend/.env` cocok dengan origin frontend.

## 403 FORBIDDEN pada POST `/api/auth/*`

Route handler BFF menolak request yang header `Origin`-nya berbeda dari `Host` (perlindungan CSRF). Pastikan membuka aplikasi dari origin yang konsisten, mis. selalu `http://localhost:3000` dan bukan berganti-ganti dengan `http://127.0.0.1:3000`. Bila di belakang reverse proxy, pastikan proxy meneruskan `Host` dan `Origin` dengan benar.

## 403 FORBIDDEN pada POST/PUT/DELETE `/api/categories*`, `/api/transactions*`, atau `/api/budget-periods*`

Route handler BFF keuangan juga memeriksa `Origin` vs `Host` pada semua mutasi (termasuk `POST /api/budget-periods/{id}/approve|activate|complete|recommendations`). Pastikan origin konsisten.

## 503 SERVICE_UNAVAILABLE di UI

Backend Laravel tidak dapat dihubungi dari server Next.js atau melewati batas waktu 10 detik. Periksa backend `:8000`, `API_BASE_URL`, dan firewall. Halaman `/dashboard` menampilkan state "Dashboard belum dapat dimuat" tanpa menghapus sesi; halaman lain menampilkan banner error yang dapat dicoba ulang setelah backend hidup.

## CORS Error di Browser

Browser tidak memanggil backend secara langsung (semua lewat BFF `/api/auth/*`, `/api/categories*`, `/api/transactions*`, `/api/budget-periods/**`). Bila tetap ada pemanggilan langsung ke `:8000`, pastikan origin frontend tercantum di `FRONTEND_URL` (`config/cors.php`). Bila backend tidak merespons sama sekali, masalahnya bukan CORS melainkan server belum menyala.

## 401 UNAUTHENTICATED

Respons `401 {"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}` pada `GET /api/user` **tanpa token adalah perilaku benar**; `401` pada `GET /api/auth/me` tanpa cookie juga normal (menandakan belum login). Dengan token: periksa format `Authorization: Bearer <token>`, keberadaan token di `personal_access_tokens`, kolom `expires_at`, dan nilai `SANCTUM_EXPIRATION`. Cookie `Secure` hanya dikirim browser lewat HTTPS pada production.

## 401 INVALID_CREDENTIALS saat Login

Kredensial salah. Pesan sengaja generik (`Email atau kata sandi salah.`) dan tidak membedakan email tidak terdaftar dengan kata sandi salah. Periksa kembali email/kata sandi atau daftar akun baru.

## 404 Not Found

Endpoint yang tersedia: auth (`POST /api/register`, `POST /api/login`, `POST /api/logout`, `GET /api/user`), kategori (`/api/categories*`), transaksi (`/api/transactions*`), anggaran (`/api/budget-periods*` termasuk `/budgets`, `/recommendations`, `/summary`, `/revisions`, `/approve`, `/activate`, `/complete`), BFF padanannya, serta `/up`. Endpoint dashboard/agregasi lintas periode, grafik tren, dan ekspor laporan memang belum ada — `404` pada path tersebut bukan bug konfigurasi (lihat [../project/status.md](../project/status.md)). `404` pada ID yang ada di `/api/categories/{id}`, `/api/transactions/{id}`, atau `/api/budget-periods/{id}...` bisa berarti resource milik pengguna lain (sengaja generik `NOT_FOUND`). ID non-numerik juga ditolak `404` oleh `whereNumber` di backend dan validasi ID di BFF.

## 422 Validation Error

Periksa properti `errors` pada body respons (`{"message":..., "code":"VALIDATION_ERROR", "errors":{field:[pesan]}}`). Form frontend menampilkan pesan per field dari respons ini; aturan server ada di Form Request `Auth/*`, `Category/*`, `Transaction/*`, `BudgetPeriod/*`, `Budget/*`. Contoh: email unik; kata sandi minimal 8 karakter berisi huruf dan angka; `category_id` transaksi milik pengguna; `amount` positif maks 13 digit bulat + 2 desimal; tanggal valid `YYYY-MM-DD`; filter `end_date < start_date` → `errors.end_date`; periode `name` 2–100 setelah trim, `end_date >= start_date`, `initial_amount` non-negatif; alokasi `planned_amount` non-negatif, `alert_threshold` 1–100, `PUT` minimal satu field; rekomendasi `category_ids` 1–100 kategori pengeluaran milik pengguna dan `priority_category_ids` subset-nya.

## 422 Kode Aturan Domain Anggaran

Respons pelanggaran aturan domain berbentuk `{"message":"...","code":"KODE_ATURAN","errors":{...}}` (tanpa `code: VALIDATION_ERROR`). Daftar lengkap ada di [../api/errors.md](../api/errors.md). Ringkasnya:

| Kode | Penyebab umum | Solusi |
|---|---|---|
| `PERIOD_OVERLAP` | Rentang periode baru/ubah tumpang tindih dengan periode lain pengguna | Ubah `start_date`/`end_date` agar tidak beririsan |
| `PERIOD_NOT_EDITABLE` / `PERIOD_NOT_DELETABLE` | Mengubah/menghapus periode `active`/`completed` | Hanya periode `draft` yang dapat diubah/dihapus |
| `PERIOD_HAS_TRANSACTIONS` | Menghapus draf yang rentangnya memuat transaksi pengguna | Hapus/pindahkan transaksi terkait terlebih dahulu |
| `PERIOD_NOT_DRAFT` | Approve/activate/rekomendasi pada periode bukan draf | Buat draf baru atau gunakan periode yang sesuai |
| `PERIOD_ALREADY_APPROVED` / `PERIOD_NOT_APPROVED` | Approve ulang draf yang sudah disetujui, atau activate sebelum disetujui | Ikuti urutan approve → activate |
| `PERIOD_HAS_NO_BUDGETS` | Approve draf tanpa alokasi | Tambahkan minimal satu alokasi |
| `ACTIVE_PERIOD_EXISTS` / `PERIOD_ALREADY_ACTIVE` | Mengaktifkan saat ada periode aktif lain / periode sudah aktif | Selesaikan periode aktif lain dulu |
| `PERIOD_NOT_ACTIVE` | Complete periode yang bukan `active` | Hanya periode aktif yang dapat diselesaikan |
| `PERIOD_COMPLETED` | Menambah/mengubah/menghapus alokasi pada periode selesai | Periode selesai read-only |
| `CATEGORY_NOT_FOUND` / `CATEGORY_NOT_EXPENSE` / `CATEGORY_NOT_ELIGIBLE` | Kategori bukan milik pengguna, bertipe pemasukan, atau tidak valid untuk rekomendasi | Pilih kategori pengeluaran milik sendiri |
| `DUPLICATE_BUDGET_CATEGORY` | Kategori sudah dialokasikan pada periode yang sama | Ubah alokasi yang ada |
| `ALLOCATION_LIMIT_EXCEEDED` | Total alokasi melebihi `initial_amount` periode | Kurangi nominal atau ubah dana awal draf |

## 422 CATEGORY_IN_USE

Kategori masih dirujuk minimal satu transaksi **atau** alokasi anggaran (`budgets`). Hapus/pindahkan transaksi atau alokasi terkait terlebih dahulu, atau ubah nama kategori tanpa mengubah `type`. Respons memuat `code: CATEGORY_IN_USE` dan `errors.category`.

## 429 Too Many Requests

Rate limit login/register/finance tercapai (login 10/menit per email+IP dan 30/menit per IP; register 10/menit per IP; kategori/transaksi/anggaran `finance` 120/menit per pengguna). Tunggu sesuai header `Retry-After`. Saat pengujian otomatis dari satu IP, cache rate limiter dapat bertahan; bersihkan cache (`php artisan cache:clear`) hanya di lingkungan development.

## Token Sanctum Tidak Diterima

Jalankan migration (tabel `personal_access_tokens`), pastikan token belum kedaluwarsa, dan cek `SANCTUM_EXPIRATION`. Frontend tidak mengirim Bearer token dari browser; BFF yang menyisipkannya dari cookie `finance_session`, jadi bila cookie hilang pengguna dianggap belum login.

## Build Next.js Gagal

Dari `finance-frontend/`: jalankan `npm install` terlebih dahulu, lalu `npm run build`. Periksa pesan Turbopack/TypeScript di terminal; konfigurasi CSS Turbopack ada di `next.config.ts`. `npm test` membutuhkan Node.js 22.18+ (type stripping bawaan untuk impor `.ts`).

## Port Sudah Dipakai

Backend `:8000`, frontend `:3000`, MySQL `:3306`. Bila bentrok: hentikan proses lama, atau jalankan backend dengan `php artisan serve --port=8001` dan frontend dengan `npm run dev -- -p 3001` (lalu sesuaikan `API_BASE_URL` di frontend, `FRONTEND_URL` & `APP_URL` di backend).

## `.env` Hilang

Backend: `cp .env.example .env` dari `finance-backend/`, lalu `php artisan key:generate` dan sesuaikan `DB_*` untuk MySQL. Frontend: `cp .env.example .env.local` dari `finance-frontend/` (berisi `API_BASE_URL`).
