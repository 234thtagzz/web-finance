# Kebutuhan Proyek

Dokumen ini memisahkan kebutuhan produk (visi awal) dari implementasi aktual. Kolom status merujuk ke [status.md](./status.md) sebagai sumber kebenaran implementasi.

## Kebutuhan Fungsional

| Kode | Kebutuhan | Status implementasi |
|---|---|---|
| FR-01 | Registrasi, login, logout pengguna dengan aman | **Terimplementasi (Fase 1)** — API Sanctum + BFF cookie HttpOnly |
| FR-02 | Pencatatan pemasukan & pengeluaran (CRUD transaksi) | **Terimplementasi (Fase 2)** — `transactions` + `/api/transactions*` + `/transactions` (filter, sort, paginasi) |
| FR-03 | Pengelolaan kategori transaksi (CRUD kategori) | **Terimplementasi (Fase 2)** — `categories` + `/api/categories*` + `/categories` |
| FR-04 | Dashboard: saldo & visualisasi keuangan | **Sebagian** — `/dashboard` menampilkan profil, pintasan, dan ringkasan periode anggaran aktif nyata (sisa dana, batas harian, pengeluaran aktual, peringatan); total saldo lintas periode dan grafik tren bulanan **belum diimplementasikan** |
| FR-05 | Isolasi data: pengguna hanya mengakses datanya sendiri | **Terimplementasi** untuk kategori, transaksi, dan anggaran — semua query lewat `$request->user()`, resource asing `404 NOT_FOUND`; diuji di test isolasi |
| FR-06 | Profil pengguna | **Terimplementasi (dasar)** — `/profile` read-only dari `/api/user`; ubah profil/ganti kata sandi belum ada |
| FR-07 | Periode uang saku & anggaran per kategori | **Terimplementasi (Fase 3)** — `budget_periods`, `budgets`, `budget_revisions`; periode fleksibel, alokasi manual, rekomendasi berbasis AI dengan fallback deterministik, persetujuan/aktivasi, riwayat revisi, ringkasan harian, BFF & halaman terkait; grafik pemantauan per periode (alokasi, rencana vs aktual, tren pengeluaran harian/kumulatif, utilisasi) di `/budget-periods/[id]/monitor` |
| FR-08 | Sisa aman belanja per hari | **Terimplementasi (Fase 3)** — `GET /api/budget-periods/{id}/summary` menghitung `daily_spending_limit` per sen + status `available|deficit|no_funds|period_ended` dan seri `daily_spending[]` untuk tren; ditampilkan di halaman pemantauan (termasuk grafik) dan panel dashboard |
| FR-09 | Ekspor laporan (CSV/PDF) | **Belum diimplementasikan** |

## Kebutuhan Non-Fungsional

| Aspek | Harapan | Bukti/kesiapan saat ini |
|---|---|---|
| Keamanan | Autentikasi token, password ter-hash, validasi input, rate limit, isolasi data | Sanctum + bcrypt + Form Request + rate limiter (`login`, `register`, `finance`) + cookie HttpOnly + cek origin BFF + sanitasi payload/respons; verifikasi email/reset password belum |
| Integritas uang | Tidak memakai floating point untuk perhitungan otoritatif | Kolom `DECIMAL(15,2)`; `App\Support\Money` menghitung dalam integer sen; frontend memvalidasi string dan mengonversi ke sen dengan `Number.isSafeInteger` |
| Performa | Respons CRUD cepat | Index database pada transaksi dan anggaran (`(user_id,status)`, `(user_id,start_date,end_date)`, `(budget_period_id,created_at)`); paginasi default dan eager load relasi; pengukuran beban produksi belum dilakukan |
| Kompatibilitas | Frontend browser modern; backend PHP 8.3 | Next.js 16.5.3 / Laravel ^13.17 terpasang; build production frontend berhasil |
| Skalabilitas | Frontend & backend dapat diskalakan terpisah | Arsitektur decoupled + BFF sudah berjalan |
| Ketersediaan dev | `:3000` & `:8000` lokal | Konfigurasi tersedia (`next.config.ts`, `php artisan serve`) |

## Permasalahan yang Diselesaikan

Individu kesulitan melacak transaksi, mengkategorikan arus keuangan, merencanakan batas pengeluaran per periode, dan memantau realisasi agar tidak menghabiskan uang terlalu cepat. Fase 1–3 menyelesaikan pencatatan transaksi, pengelolaan kategori, perencanaan anggaran per periode, rekomendasi berbasis AI dengan fallback deterministik, pemantauan sisa dana dan batas belanja harian, serta grafik pemantauan anggaran per periode. Visualisasi tren bulanan lintas periode dan ekspor laporan menjadi rencana lanjutan.
