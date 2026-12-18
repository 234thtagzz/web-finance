# Features — Personal Finance Management

Dokumentasi ini mencantumkan semua fitur aplikasi berdasarkan inspeksi source code aktual. Setiap fitur dilengkapi dengan status implementasi, komponen frontend, endpoint backend, dan tabel database terkait.

> **Peringatan:** Hanya fitur autentikasi dasar (terbatas) yang tersedia. Semua fitur manajemen keuangan inti **belum diimplementasikan**.

## Daftar Fitur

### 1. Authentication

| Aspek | Detail |
|-------|--------|
| Tujuan | Mengautentikasi pengguna dan melindungi data pribadi |
| Cara kerja | Pengguna login dengan kredensial, menerima Bearer Token dari Laravel Sanctum, token disisipkan ke setiap request API |
| Komponen frontend | Tidak ada (belum ada halaman login/register) |
| Endpoint backend | `GET /api/user` (middleware `auth:sanctum`) — hanya untuk mengambil data pengguna yang sudah login |
| Tabel database | `users`, `personal_access_tokens` |
| Status implementasi | **Terbatas** — Hanya endpoint `/user` tersedia. Endpoint `/api/register`, `/api/login`, `/api/logout` belum ada. |

### 2. Dashboard

| Aspek | Detail |
|-------|--------|
| Tujuan | Menampilkan ringkasan saldo, total pemasukan, pengeluaran, dan visualisasi data keuangan |
| Cara kerja | Frontend memanggil endpoint dashboard API, menampilkan kartu statistik dan grafik |
| Komponen frontend | Tidak ada |
| Endpoint backend | Tidak ada (`/api/dashboard/*` belum diimplementasikan) |
| Tabel database | Tidak ada (perlu tabel `transactions` dan `categories`) |
| Status implementasi | **Belum diimplementasikan** |

### 3. Transaction Management

| Aspek | Detail |
|-------|--------|
| Tujuan | Mencatat, mengedit, menghapus, dan melihat daftar transaksi pemasukan dan pengeluaran |
| Cara kerja | Pengguna isi form transaksi (jumlah, tipe, kategori, tanggal), data disimpan ke backend melalui API |
| Komponen frontend | Tidak ada |
| Endpoint backend | Tidak ada (`/api/transactions/*` belum diimplementasikan) |
| Tabel database | Tidak ada (perlu tabel `transactions`) |
| Status implementasi | **Belum diimplementasikan** |

### 4. Category Management

| Aspek | Detail |
|-------|--------|
| Tujuan | Mengelola kategori transaksi untuk klasifikasi yang lebih baik |
| Cara kerja | Pengguna membuat, mengedit, dan menghapus kategori (misalnya: Makanan, Transportasi, Gaji) |
| Komponen frontend | Tidak ada |
| Endpoint backend | Tidak ada (`/api/categories/*` belum diimplementasikan) |
| Tabel database | Tidak ada (perlu tabel `categories`) |
| Status implementasi | **Belum diimplementasikan** |

### 5. Financial Summary

| Aspek | Detail |
|-------|--------|
| Tujuan | Menampilkan total saldo berdasarkan semua transaksi |
| Cara kerja | Backend menghitung agregasi pemasukan dan pengeluaran per pengguna |
| Komponen frontend | Tidak ada |
| Endpoint backend | Tidak ada |
| Tabel database | Tidak ada |
| Status implementasi | **Belum diimplementasikan** |

### 6. Monthly Charts

| Aspek | Detail |
|-------|--------|
| Tujuan | Visualisasi grafik pemasukan vs pengeluaran per bulan |
| Cara kerja | Frontend menggunakan Recharts untuk merender grafik berdasarkan data dari API |
| Komponen frontend | Tidak ada (Recharts sudah diinstal sebagai dependency namun belum digunakan) |
| Endpoint backend | Tidak ada |
| Tabel database | Tidak ada |
| Status implementasi | **Belum diimplementasikan** |

### 7. Budget Management

| Aspek | Detail |
|-------|--------|
| Tujuan | Pengaturan dan pelacakan anggaran harian/bulanan |
| Cara kerja | Pengguna menetapkan batas pengeluaran per kategori, sistem memberikan peringatan jika melebihi anggaran |
| Komponen frontend | Tidak ada |
| Endpoint backend | Tidak ada |
| Tabel database | Tidak ada (perlu tabel `budgets`) |
| Status implementasi | **Belum diimplementasikan** |

### 8. Export Reports

| Aspek | Detail |
|-------|--------|
| Tujuan | Ekspor laporan keuangan ke format PDF atau Excel |
| Cara kerja | Backend menghasilkan file laporan, frontend mengunduhnya |
| Komponen frontend | Tidak ada |
| Endpoint backend | Tidak ada |
| Tabel database | Tidak ada |
| Status implementasi | **Belum diimplementasikan** |

## Ringkasan Status Implementasi

| Modul | Fitur | Status | Bukti di Source Code |
|-------|-------|--------|---------------------|
| Authentication | Registrasi | ❌ Belum ada | Tidak ada route `/api/register` di `routes/api.php` |
| Authentication | Login | ❌ Belum ada | Tidak ada route `/api/login` di `routes/api.php` |
| Authentication | Logout | ❌ Belum ada | Tidak ada route `/api/logout` di `routes/api.php` |
| Authentication | Profil pengguna | ⚠️ Terbatas | Route `GET /api/user` dengan middleware `auth:sanctum` tersedia |
| Dashboard | Ringkasan saldo | ❌ Belum ada | Tidak ada route dashboard |
| Dashboard | Grafik bulanan | ❌ Belum ada | Tidak ada route dashboard |
| Transaction | CRUD transaksi | ❌ Belum ada | Tidak ada route `/api/transactions` |
| Transaction | Daftar transaksi | ❌ Belum ada | Tidak ada route `/api/transactions` |
| Category | CRUD kategori | ❌ Belum ada | Tidak ada route `/api/categories` |
| Category | Daftar kategori | ❌ Belum ada | Tidak ada route `/api/categories` |
| Budget | Pengaturan anggaran | ❌ Belum ada | Tidak ada route `/api/budgets` |
| Export | Laporan PDF/Excel | ❌ Belum ada | Tidak ada route export |
| Frontend | Halaman dashboard | ❌ Belum ada | Hanya `app/page.tsx` (landing default) |
| Frontend | Halaman transaksi | ❌ Belum ada | Tidak ada file di `app/` selain `page.tsx`, `layout.tsx`, `globals.css` |
| Frontend | Halaman kategori | ❌ Belum ada | Tidak ada |
| Frontend | Service API (Axios) | ❌ Belum ada | Tidak ada file di `services/` atau `lib/` |
| Frontend | Komponen UI | ❌ Belum ada | Tidak ada folder `components/` |
| Backend | Controller transaksi | ❌ Belum ada | Hanya `Controller.php` (kosong) |
| Backend | Model transaksi | ❌ Belum ada | Hanya `User.php` |
| Backend | Model kategori | ❌ Belum ada | Hanya `User.php` |
| Backend | Migration transaksi | ❌ Belum ada | Hanya migration default Laravel |
| Backend | Migration kategori | ❌ Belum ada | Hanya migration default Laravel |
| Database | Tabel users | ✅ Tersedia | Migration `0001_01_01_000000_create_users_table.php` |
| Database | Tabel personal_access_tokens | ✅ Tersedia | Migration `2026_12_18_055314_create_personal_access_tokens_table.php` |
| Database | Tabel sessions | ✅ Tersedia | Migration `0001_01_01_000000_create_users_table.php` |
| Database | Tabel transactions | ❌ Belum ada | Tidak ada migration |
| Database | Tabel categories | ❌ Belum ada | Tidak ada migration |
| Database | Tabel budgets | ❌ Belum ada | Tidak ada migration |

## Perbedaan Spesifikasi Awal vs Implementasi Aktual

| Fitur | Spesifikasi Awal | Implementasi Aktual |
|-------|-----------------|---------------------|
| Authentication | Registrasi, login, logout lengkap | Hanya `GET /api/user` tersedia |
| Dashboard | Interaktif dengan grafik | Tidak ada halaman dashboard |
| Transaction Management | CRUD lengkap | Tidak ada endpoint atau tabel |
| Category Management | CRUD lengkap | Tidak ada endpoint atau tabel |
| Financial Summary | Ringkasan saldo | Tidak ada |
| Monthly Charts | Grafik bulanan | Recharts diinstal tapi tidak digunakan |
| Budget Management | Pengaturan anggaran | Tidak ada |
| Export Reports | PDF/Excel | Tidak ada |

## Roadmap Pengembangan (Rencanaan)

Berdasarkan kesenjangan antara spesifikasi awal dan implementasi aktual, berikut adalah fitur yang perlu dikembangkan:

1. **Endpoint Autentikasi** — `POST /api/register`, `POST /api/login`, `POST /api/logout`
2. **Model dan Migration** — `Category`, `Transaction`
3. **Controller dan Route** — `TransactionController`, `CategoryController`
4. **Frontend Halaman** — Login, Register, Dashboard, Transaksi, Kategori
5. **Frontend Service** — Axios service untuk semua endpoint API
6. **Validasi** — Form Request untuk setiap endpoint
7. **API Resource** — Transformasi respons JSON
8. **Chart** — Recharts untuk visualisasi bulanan