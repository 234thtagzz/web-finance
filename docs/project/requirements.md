# Kebutuhan Proyek

Dokumen ini memisahkan kebutuhan produk (spesifikasi awal) dari implementasi. Kolom status menaut ke [status.md](./status.md) sebagai sumber kebenaran implementasi.

## Kebutuhan Fungsional

| Kode | Kebutuhan | Status implementasi |
|---|---|---|
| FR-01 | Registrasi, login, logout pengguna dengan aman | **Terimplementasi (Fase 1)** — API Sanctum + BFF cookie HttpOnly |
| FR-02 | Pencatatan pemasukan &amp; pengeluaran (CRUD transaksi) | Belum diimplementasikan |
| FR-03 | Pengelolaan kategori transaksi (CRUD kategori) | Belum diimplementasikan |
| FR-04 | Dashboard: saldo &amp; visualisasi keuangan | Belum diimplementasikan (baru kerangka dashboard terproteksi berisi profil &amp; roadmap) |
| FR-05 | Isolasi data: pengguna hanya mengakses datanya sendiri | Terstruktur pada token/user; fitur keuangan belum ada |

## Kebutuhan Non-Fungsional

| Aspek | Harapan | Bukti/kesiapan saat ini |
|---|---|---|
| Keamanan | Autentikasi token, password ter-hash, validasi input, rate limit, isolasi data | Sanctum + bcrypt + Form Request + rate limiter + cookie HttpOnly sudah ada; verifikasi email/reset password dan fitur keuangan belum |
| Performa | Respons CRUD cepat | Belum ada endpoint CRUD untuk diukur; autentikasi berjalan lokal |
| Kompatibilitas | Frontend browser modern; backend PHP 8.3 | Next.js 16.5.3 / Laravel ^13.17 terpasang |
| Skalabilitas | Frontend &amp; backend dapat diskalakan terpisah | Arsitektur decoupled + BFF sudah berjalan |
| Ketersediaan dev | `:3000` &amp; `:8000` lokal | Konfigurasi tersedia (`next.config.ts`, `php artisan serve`) |

## Permasalahan yang Diselesaikan

Individu kesulitan melacak transaksi, mengkategorikan arus keuangan, dan melihat saldo/laporan secara terstruktur. Produk ini dimaksudkan menjadi solusi pencatatan dan pelaporan keuangan pribadi terpadu.
