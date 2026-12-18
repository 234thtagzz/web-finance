# Project Overview — Personal Finance Management

## Latar Belakang Proyek

Personal Finance Management adalah aplikasi web manajemen keuangan pribadi yang dirancang untuk membantu pengguna mengelola keuangan harian mereka. Aplikasi ini memungkinkan pengguna mencatat pemasukan dan pengeluaran, mengelola kategori transaksi, memantau saldo, dan melihat laporan keuangan melalui dashboard interaktif.

Proyek ini dibangun sebagai **full-stack decoupled monorepo** dengan frontend Next.js dan backend Laravel REST API.

## Permasalahan yang Diselesaikan

Banyak individu kesulitan dalam:

- Melacak pemasukan dan pengeluaran secara terstruktur
- Mengkategorikan transaksi keuangan
- Memantau saldo secara real-time
- Melihat laporan dan tren keuangan bulanan

Aplikasi ini bertujuan untuk menyediakan solusi terpadu yang mudah digunakan untuk mengatasi permasalahan di atas.

## Tujuan Sistem

1. Membantu pengguna mencatat setiap transaksi keuangan (pemasukan dan pengeluaran)
2. Mengelola kategori transaksi untuk klasifikasi yang lebih baik
3. Menampilkan saldo terkini berdasarkan transaksi yang tercatat
4. Menyediakan dashboard interaktif dengan visualisasi data keuangan
5. Menyediakan autentikasi pengguna yang aman untuk isolasi data

## Target Pengguna

- Individu yang ingin mengelola keuangan pribadi
- Pelajar yang ingin belajar manajemen keuangan
- Pekerja yang ingin melacak pengeluaran harian

## Ruang Lingkup Aplikasi

Ruang lingkup aplikasi mencakup fitur-fitur berikut (berdasarkan spesifikasi awal):

| Modul | Fitur | Status |
|-------|-------|--------|
| Authentication | Registrasi, login, logout, manajemen token | Terbatas (hanya endpoint `/user`) |
| User Management | Profil pengguna, pengaturan akun | Belum diimplementasikan |
| Transaction Management | Catat pemasukan/pengeluaran, edit, hapus, daftar transaksi | Belum diimplementasikan |
| Category Management | Buat, edit, hapus, daftar kategori | Belum diimplementasikan |
| Dashboard | Ringkasan saldo, grafik bulanan, laporan | Belum diimplementasikan |
| Budget Management | Pengaturan anggaran, peringatan melebihi anggaran | Belum diimplementasikan |
| Export Reports | Ekspor laporan ke PDF/Excel | Belum diimplementasikan |

> **Catatan:** Status di atas berdasarkan inspeksi source code aktual. Hanya autentikasi dasar yang tersedia melalui endpoint `GET /user` dengan middleware `auth:sanctum`. Semua fitur manajemen keuangan belum diimplementasikan.

## Functional Requirements

### FR-01: Autentikasi Pengguna
Sistem harus memungkinkan pengguna untuk mendaftar, login, dan logout dengan aman.

### FR-02: Manajemen Transaksi
Sistem harus memungkinkan pengguna untuk mencatat, mengedit, dan menghapus transaksi pemasukan dan pengeluaran.

### FR-03: Manajemen Kategori
Sistem harus memungkinkan pengguna untuk mengelola kategori transaksi.

### FR-04: Dashboard
Sistem harus menampilkan ringkasan saldo dan visualisasi data keuangan.

### FR-05: Isolasi Data
Sistem harus memastikan setiap pengguna hanya dapat mengakses data keuangan miliknya sendiri.

## Non-Functional Requirements

| Aspek | Persyaratan |
|-------|-------------|
| Keamanan | Autentikasi Bearer Token (Sanctum), password di-hash, isolasi data per user |
| Performa | Respons API di bawah 500ms untuk operasi CRUD standar |
| Kompatibilitas | Frontend berjalan di browser modern, backend kompatibel dengan PHP 8.3 |
| Skalabilitas | Arsitektur terpisah (decoupled) memungkinkan scaling independen frontend dan backend |
| Ketersediaan | Development server tersedia di `localhost:3000` (frontend) dan `localhost:8000` (backend) |

## Fitur MVP vs Fitur Opsional

### Fitur MVP (Minimum Viable Product)

| Fitur | Deskripsi | Status Implementasi |
|-------|-----------|---------------------|
| Autentikasi | Registrasi, login, logout | Terbatas (hanya endpoint `/user`) |
| Transaksi | CRUD pemasukan dan pengeluaran | Belum diimplementasikan |
| Kategori | CRUD kategori transaksi | Belum diimplementasikan |
| Dashboard | Ringkasan saldo dasar | Belum diimplementasikan |

### Fitur Opsional

| Fitur | Deskripsi | Status Implementasi |
|-------|-----------|---------------------|
| Grafik Bulanan | Visualisasi pemasukan vs pengeluaran per bulan | Belum diimplementasikan |
| Anggaran | Pengaturan dan pelacakan anggaran | Belum diimplementasikan |
| Ekspor Laporan | Ekspor ke PDF/Excel | Belum diimplementasikan |
| Notifikasi | Peringatan melebihi anggaran | Belum diimplementasikan |

## Perbedaan Spesifikasi Awal vs Implementasi Aktual

Spesifikasi awal mencakup fitur manajemen keuangan lengkap, namun inspeksi source code aktual menunjukkan:

1. **Backend Laravel** hanya berisi boilerplate default dengan satu route API (`GET /user` dengan `auth:sanctum`). Tidak ada controller, model, atau migration untuk transaksi, kategori, atau dashboard.
2. **Frontend Next.js** hanya berisi halaman landing default (`app/page.tsx`). Tidak ada komponen, service, atau hook untuk manajemen keuangan.
3. **Database** hanya memiliki tabel default Laravel (users, sessions, personal_access_tokens, cache, jobs, dll.). Tidak ada tabel untuk transaksi atau kategori.
4. **Tidak ada file `.env`** di backend, sehingga konfigurasi environment belum tersedia.

Lihat [PROJECT_STATUS.md](./PROJECT_STATUS.md) untuk detail lengkap status implementasi.