# Troubleshooting — Personal Finance Management

Dokumentasi ini mencakup masalah umum yang mungkin terjadi selama pengembangan dan instalasi proyek, beserta penyebab dan solusinya. Semua solusi relevan dengan konfigurasi proyek aktual.

## 1. MySQL Connection Error

### Gejala
- Kesalahan saat menjalankan `php artisan migrate`
- Pesan: `SQLSTATE[HY000] [2002] Connection refused` atau `Access denied for user`

### Penyebab
1. MySQL server belum berjalan (misalnya Laragon belum nyala di Windows)
2. Kredensial database di file `.env` salah (DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD)
3. Database `finance_db` belum dibuat
4. Default Laravel menggunakan SQLite (`DB_CONNECTION=sqlite`), bukan MySQL

### Solusi
1. Pastikan MySQL server berjalan (buka Laragon dan klik "Start All")
2. Buat database `finance_db` melalui MySQL client:
   ```sql
   CREATE DATABASE finance_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Edit file `finance-backend/.env`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=finance_db
   DB_USERNAME=root
   DB_PASSWORD=
   ```
4. Jalankan ulang migration:
   ```bash
   cd finance-backend
   php artisan migrate
   ```

## 2. Laravel Migration Error

### Gejala
- Kesalahan saat menjalankan `php artisan migrate`
- Pesan: `Table already exists`, `Column already exists`, atau kesalahan sintaks SQL

### Penyebab
1. Migration sudah dijalankan sebelumnya (tabel sudah ada)
2. File `.env` belum dikonfigurasi dengan benar
3. Koneksi database tidak stabil

### Solusi
1. Periksa status migration:
   ```bash
   cd finance-backend
   php artisan migrate:status
   ```
2. Jika ingin memulai ulang dari awal (peringatan: data akan hilang):
   ```bash
   php artisan migrate:fresh
   ```
3. Jika hanya ingin rollback migration terakhir:
   ```bash
   php artisan migrate:rollback
   ```
4. Pastikan file `.env` ada dan berisi konfigurasi database yang benar

## 3. CORS Error

### Gejala
- Kesalahan di browser console: `Access-Control-Allow-Origin` atau `CORS policy`
- Frontend di `http://localhost:3000` tidak dapat mengakses backend di `http://localhost:8000`

### Penyebab
1. Origin frontend tidak terdaftar di `config/cors.php`
2. Backend belum berjalan
3. Port backend salah

### Solusi
1. Periksa `finance-backend/config/cors.php`:
   ```php
   'allowed_origins' => ['http://localhost:3000'],
   ```
2. Pastikan backend berjalan di `http://localhost:8000`
3. Jika frontend berjalan di port berbeda, tambahkan origin tersebut ke `allowed_origins`
4. Clear config cache jika diperlukan:
   ```bash
   cd finance-backend
   php artisan config:clear
   ```

## 4. Axios Network Error

### Gejala
- Kesalahan di frontend: `Network Error`, `ERR_CONNECTION_REFUSED`
- Frontend tidak dapat terhubung ke backend API

### Penyebab
1. Backend belum berjalan
2. URL API salah di konfigurasi Axios
3. Port backend tidak sesuai
4. Firewall memblokir koneksi

### Solusi
1. Pastikan backend berjalan:
   ```bash
   cd finance-backend
   php artisan serve
   ```
   Backend harus tersedia di `http://localhost:8000`
2. Periksa konfigurasi Axios di frontend (jika sudah ada service API):
   ```typescript
   const API_BASE_URL = 'http://localhost:8000/api';
   ```
3. Coba akses endpoint langsung di browser:
   ```
   http://localhost:8000/api/user
   ```
   Jika tidak merespons, backend belum berjalan atau ada masalah konfigurasi.

## 5. HTTP 401 Unauthorized

### Gejala
- Respons API: `401 Unauthorized` dengan pesan `{"message": "Unauthenticated."}`
- Frontend tidak dapat mengakses endpoint yang dilindungi

### Penyebab
1. Token Sanctum tidak disertakan dalam header request
2. Token tidak valid atau sudah kedaluwarsa
3. Header `Authorization` tidak diformat dengan benar

### Solusi
1. Pastikan request menyertakan header:
   ```http
   Authorization: Bearer <sanctum_token>
   ```
2. Periksa apakah token disimpan dengan benar di frontend (localStorage/cookie)
3. Jika token kedaluwarsa, lakukan login lagi untuk mendapatkan token baru
4. Periksa konfigurasi Sanctum di `config/sanctum.php`:
   - `stateful` harus mencakup domain frontend (`localhost:3000`)

## 6. HTTP 404 Not Found

### Gejala
- Respons API: `404 Not Found`
- Halaman atau endpoint tidak ditemukan

### Penyebab
1. Endpoint belum diimplementasikan (hanya `GET /api/user` yang tersedia)
2. URL salah (tidak ada prefix `/api`)
3. Route tidak didefinisikan di `routes/api.php`

### Solusi
1. Periksa endpoint yang tersedia di `routes/api.php`:
   - Hanya `GET /api/user` yang tersedia
   - Endpoint lain (`/api/register`, `/api/login`, `/api/transactions`, dll.) belum diimplementasikan
2. Pastikan URL menggunakan prefix `/api`:
   - Benar: `http://localhost:8000/api/user`
   - Salah: `http://localhost:8000/user`
3. Jika ingin menambahkan endpoint baru, tambahkan route di `routes/api.php`

## 7. HTTP 422 Validation Error

### Gejala
- Respons API: `422 Unprocessable Entity`
- Pesan error validasi dari Laravel

### Penyebab
1. Input tidak sesuai dengan aturan validasi
2. Endpoint menerima request body yang tidak valid

### Solusi
1. Periksa Format Request (jika ada) atau aturan validasi di controller
2. Pastikan semua field wajib diisi dengan tipe data yang benar
3. Periksa format tanggal, angka, dan enum sesuai dengan skema yang diharapkan

> Catatan: Saat ini tidak ada endpoint yang menerima request body, sehingga error 422 belum akan muncul di implementasi saat ini.

## 8. Sanctum Token Error

### Gejala
- Token tidak diterima oleh backend
- `personal_access_tokens` tidak mencatat penggunaan token

### Penyebab
1. Tabel `personal_access_tokens` belum dibuat (migration belum dijalankan)
2. Konfigurasi `stateful` di `config/sanctum.php` tidak mencakup domain frontend
3. Token tidak disisipkan dengan benar dalam header Authorization

### Solusi
1. Jalankan migration untuk membuat tabel `personal_access_tokens`:
   ```bash
   cd finance-backend
   php artisan migrate
   ```
2. Periksa `config/sanctum.php`:
   ```php
   'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', sprintf(
       '%s%s',
       'localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1',
       Sanctum::currentApplicationUrlWithPort(),
   ))),
   ```
3. Pastikan frontend menyisipkan token dengan benar:
   ```javascript
   axios.get('/api/user', {
     headers: { Authorization: `Bearer ${token}` }
   });
   ```

## 9. Next.js Build Error

### Gejala
- Kesalahan saat menjalankan `npm run build`
- Kesalahan TypeScript, ESLint, atau Turbopack

### Penyebab
1. Dependency belum diinstal (`npm install` belum dijalankan)
2. Error TypeScript di file `.tsx`
3. ESLint menolak kode yang tidak sesuai standar
4. Konflik dengan Turbopack

### Solusi
1. Instal dependency:
   ```bash
   cd finance-frontend
   npm install
   ```
2. Periksa error TypeScript:
   ```bash
   npx tsc --noEmit
   ```
3. Jalankan ESLint untuk melihat peringatan:
   ```bash
   npm run lint
   ```
4. Jika ada masalah dengan Turbopack, coba build tanpa Turbopack atau periksa `next.config.ts`

## 10. Port Conflict

### Gejala
- Kesalahan saat menjalankan `php artisan serve` atau `npm run dev`
- Pesan: `Address already in use` atau `Port 8000 is already in use`

### Penyebab
1. Port 8000 (backend) atau 3000 (frontend) sudah digunakan oleh aplikasi lain
2. Proses server sebelumnya belum ditutup dengan benar

### Solusi
1. Periksa proses yang menggunakan port:
   ```bash
   # Windows (PowerShell)
   Get-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess
   
   # Atau cari proses yang menggunakan port
   netstat -ano | findstr :8000
   ```
2. Hentikan proses yang menggunakan port, atau gunakan port berbeda:
   ```bash
   # Backend di port 8001
   cd finance-backend
   php artisan serve --port=8001
   
   # Frontend di port 3001
   cd finance-frontend
   npm run dev -- -p 3001
   ```
3. Pastikan `APP_URL` di backend dan `NEXT_PUBLIC_API_URL` di frontend disesuaikan jika port diubah.

## 11. File .env Tidak Ditemukan

### Gejala
- Kesalahan konfigurasi aplikasi
- `APP_KEY` tidak di-generate
- Koneksi database gagal

### Penyebab
1. File `.env` tidak ada di `finance-backend/`
2. Tidak ada file `.env.example` di repository

### Solusi
1. Buat file `.env` secara manual di `finance-backend/`:
   ```bash
   cd finance-backend
   cp .env.example .env  # jika .env.example tersedia
   # atau buat file .env secara manual
   ```
2. Isi dengan konfigurasi yang diperlukan (lihat [INSTALLATION.md](./INSTALLATION.md))
3. Generate application key:
   ```bash
   php artisan key:generate
   ```

## 12. Composer Install Error

### Gejala
- Kesalahan saat menjalankan `composer install`
- Pesan: `PHP extension missing`, `Out of memory`, atau konflik versi

### Penyebab
1. PHP versi tidak sesuai (perlu PHP 8.3+)
2. Extension PHP yang diperlukan tidak terinstal
3. Memori 부족

### Solusi
1. Periksa versi PHP:
   ```bash
   php -v
   ```
   Harus PHP 8.3 atau lebih tinggi
2. Instal extension PHP yang diperlukan (misalnya `pdo_mysql`, `mbstring`, `xml`, `curl`, `zip`)
3. Jika masalah memori, tambahkan limit memori Composer:
   ```bash
   COMPOSER_MEMORY_LIMIT=-1 composer install
   ```

## 13. NPM Install Error

### Gejala
- Kesalahan saat menjalankan `npm install`
- Pesan: `npm ERR!`, konflik versi package, atau error jaringan

### Penyebab
1. Node.js versi tidak sesuai (perlu Node.js 20+)
2. Cache npm rusak
3. Masalah koneksi jaringan saat mengunduh package

### Solusi
1. Periksa versi Node.js:
   ```bash
   node -v
   ```
   Harus Node.js 20 atau lebih tinggi
2. Bersihkan cache npm:
   ```bash
   npm cache clean --force
   ```
3. Hapus `node_modules` dan `package-lock.json`, lalu instal ulang:
   ```bash
   cd finance-frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

## 14. Database Default SQLite vs MySQL

### Gejala
- Data disimpan di file SQLite (`database/database.sqlite`) bukan MySQL
- Migration membuat tabel di SQLite, bukan MySQL `finance_db`

### Penyebab
1. `DB_CONNECTION` di file `.env` adalah `sqlite` (default Laravel)
2. Tidak ada file `.env` yang mengatur koneksi MySQL

### Solusi
1. Edit `finance-backend/.env`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=finance_db
   DB_USERNAME=root
   DB_PASSWORD=
   ```
2. Hapus file SQLite jika sudah dibuat:
   ```bash
   rm finance-backend/database/database.sqlite
   ```
3. Jalankan ulang migration:
   ```bash
   php artisan migrate
   ```

## Quick Reference: Port dan URL

| Layanan | URL Default | Port |
|---------|-------------|------|
| Backend (Laravel) | `http://localhost:8000` | 8000 |
| Frontend (Next.js) | `http://localhost:3000` | 3000 |
| MySQL | `127.0.0.1` | 3306 |
| Endpoint API tersedia | `http://localhost:8000/api/user` | — |

## Kontak dan Pengescalan

Jika masalah tidak terdaftar di atas:
1. Periksa log Laravel di `finance-backend/storage/logs/laravel.log`
2. Periksa log Next.js di terminal saat menjalankan `npm run dev`
3. Periksa konsol browser (F12) untuk kesalahan frontend
4. Pastikan semua langkah di [INSTALLATION.md](./INSTALLATION.md) telah diikuti dengan benar