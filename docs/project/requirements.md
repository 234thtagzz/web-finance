# Kebutuhan Proyek

Dokumen ini memisahkan kebutuhan produk (visi baru untuk mahasiswa) dari implementasi aktual. Semua fitur periode uang saku, alokasi, dan sisa aman per hari adalah **rencana**, belum diimplementasikan. Sumber kebenaran implementasi: [status.md](./status.md).

## Latar Belakang & Permasalahan

Banyak mahasiswa merasa uang saku habis sebelum masa jatah selesai karena tidak ada alat yang membantu mengalokasikan dana per kategori dan melihat sisa aman per hari. Proyek ini dirancang untuk menyelesaikan permasalahan tersebut.

## Target Pengguna

Mahasiswa yang menerima uang saku dalam periode tertentu (bukan selalu tanggal 1) dan ingin mengelola alokasi dana agar tidak habis sebelum periode berakhir.

## Kebutuhan Fungsional (Rencana Produk)

| Kode | Kebutuhan | Deskripsi | Status |
|---|---|---|---|
| FR-01 | Registrasi, login, logout | Pengguna dapat membuat akun, masuk, dan keluar secara aman | Direncanakan |
| FR-02 | Periode uang saku | Tetapkan tanggal mulai dan tanggal akhir jatah uang saku, serta total dana | Direncanakan |
| FR-03 | Alokasi kategori | Bagi uang saku ke kategori (makanan, transportasi, kos, hiburan, akademik, darurat) | Direncanakan |
| FR-04 | Pencatatan transaksi | Catat pemasukan dan pengeluaran terikat pada periode dan kategori | Direncanakan |
| FR-05 | Sisa aman per hari | Hitung dana tersisa dibagi hari yang masih berjalan dalam periode | Direncanakan |
| FR-06 | Peringatan anggaran | Peringatan jika kategori mendekati atau melewati alokasi | Direncanakan |
| FR-07 | Isolasi data | Pengguna hanya mengakses data miliknya sendiri | Direncanakan |

## Kebutuhan Non-Fungsional

| Aspek | Harapan | Kesiapan Saat Ini |
|---|---|---|
| Keamanan | Autentikasi token, password ter-hash, validasi input, isolasi data per pengguna | Konfigurasi Sanctum tersedia; endpoint auth belum ada |
| Performa | Respons CRUD cepat | Belum ada endpoint CRUD |
| Kompatibilitas | Frontend browser modern; backend PHP 8.3 | Next.js 16.5.3 / Laravel ^13.17 terpasang |
| Skalabilitas | Frontend & backend dapat diskalakan terpisah | Arsitektur decoupled tersedia sebagai scaffold |
| Ketersediaan dev | `:3000` & `:8000` lokal | Konfigurasi tersedia |

## Fitur MVP (Minimum Viable Product)

1. Autentikasi pengguna (register, login, logout)
2. Periode uang saku (tanggal mulai, tanggal akhir, total dana)
3. Kategori transaksi (pemasukan/pengeluaran)
4. Pencatatan transaksi (terikat periode & kategori)
5. Sisa aman per hari (perhitungan otomatis)
6. Peringatan anggaran kategori mendekati batas

## Fitur Opsional (Masa Depan)

- Grafik bulanan pemasukan vs pengeluaran (Recharts sudah terpasang)
- Ekspor laporan (CSV/PDF)
- Verifikasi email dan reset kata sandi
- Manajemen sesi perangkat & rotasi token
