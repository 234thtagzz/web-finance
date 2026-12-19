# Perlindungan Data

## Yang Dilindungi Saat Ini

| Data | Perlindungan aktual |
|---|---|
| Kata sandi | Bcrypt ter-hash, disembunyikan dari serialisasi model (`#[Hidden]`) dan tidak pernah ada di `UserResource` |
| `remember_token` | Disembunyikan dari serialisasi model |
| Token Sanctum | Disimpan sebagai hash (`token` varchar(64) UNIQUE); teks asli hanya dikembalikan sekali pada respons register/login backend, lalu disimpan server Next.js di cookie `finance_session` (`HttpOnly`, `SameSite=Lax`, `Secure` di production) dan tidak pernah dikirim ke browser |
| Payload sesi | Tabel `sessions` (driver database default template) |
| Kredensial environment | `.env` dan `.env.local` ter-ignore; dokumentasi hanya menyebut nama variabel. `API_BASE_URL` adalah konfigurasi server-side (tanpa awalan `NEXT_PUBLIC_`) |
| Kredensial provider AI | `AI_API_KEY` hanya di environment backend; tidak pernah dikirim ke browser/frontend atau dicatat di log (log kegagalan hanya memuat kelas exception) |
| Data kategori | Dimiliki per `user_id`; semua query lewat relasi pengguna token; `user_id` tidak diekspos di resource; kategori milik orang lain → `404` generik |
| Data transaksi | Dimiliki per `user_id`; `category_id` harus milik pengguna yang sama; nominal string-safe dari `DECIMAL(15,2)`; resource tidak memuat `user_id` |
| Data anggaran (periode, alokasi, revisi) | Dimiliki per `user_id` melalui periode; semua query/aksi melalui relasi pengguna token atau periode yang sudah diverifikasi; resource tidak memuat `user_id`; nominal `DECIMAL(15,2)` dan dihitung dengan integer sen (`Money`) |

## Pencegahan SQL Injection

Akses data melalui Eloquent/Query Builder Laravel memakai parameter binding. Jangan pernah menyisipkan input pengguna mentah ke `DB::raw()`/query string — bila kelak dibutuhkan query kompleks, gunakan binding atau Query Builder. Filter `search` memakai binding `LIKE`; `sort_by`/`sort_direction` dibatasi enum sebelum masuk `orderBy`; query ringkasan anggaran memfilter `user_id` dan rentang `date` dengan binding.

## Validasi Input

- Server: `RegisterRequest`, `LoginRequest`, Form Request kategori/transaksi (`List/Store/UpdateCategoryRequest`, `TransactionRequest`, `List/Store/UpdateTransactionRequest`), periode anggaran (`ListBudgetPeriodsRequest`, `BudgetPeriodRequest`, `StoreBudgetPeriodRequest`, `UpdateBudgetPeriodRequest`), dan alokasi/rekomendasi (`ListBudgetsRequest`, `StoreBudgetRequest`, `UpdateBudgetRequest`, `RecommendationRequest`) memvalidasi seluruh input (trim/lowercase, tipe, panjang, format, enum, `confirmed`, aturan nominal aman dan tanggal kalender, rentang persentase 1–100, daftar kategori unik). Kegagalan → `422 VALIDATION_ERROR` dengan peta `errors` per field.
- Pelanggaran aturan domain anggaran (overlap, batas dana awal, duplikat kategori, status tidak sah, dsb.) dilempar sebagai `BudgetRuleViolation` → `422 {message, code, errors?}` tanpa membocorkan detail internal.
- Klien: `lib/auth/validation.ts`, `lib/finance/validation.ts`, dan `lib/finance/budget.ts` memberi umpan balik lebih awal dengan aturan yang selaras, tetapi validasi server tetap sumber kebenaran.
- BFF: `readJsonObject` menolak body yang bukan objek JSON (`400 INVALID_REQUEST`); `readOptionalJsonObject` mengizinkan body kosong untuk aksi tanpa body (`approve`/`activate`/`complete`) namun tetap menolak objek/JSON tidak valid; ID route harus bilangan bulat positif; payload/respons disaring kunci sensitifnya (`lib/finance/payload.ts`).
- Isolasi: `user_id` hanya dari `$request->user()`; `category_id` transaksi/alokasi harus milik pengguna yang sama; periode/alokasi asing → `404 NOT_FOUND` generik; ringkasan hanya menghitung transaksi milik pemilik periode dalam rentang tanggal periode.

## Pemrosesan Data oleh Provider AI (Opsional)

Saat `AI_API_KEY` terkonfigurasi dan `AI_RECOMMENDATIONS_ENABLED=true`, endpoint rekomendasi anggaran mengirim konteks agregat ke `POST {AI_BASE_URL}/chat/completions` milik provider yang Anda konfigurasi:

- **Dikirim:** tanggal mulai/selesai periode, dana awal (`initial_amount`), jumlah periode riwayat yang diperiksa, serta per kategori pengeluaran terpilih — `category_id`, nama kategori, status prioritas, total dan rata-rata pengeluaran historis.
- **Tidak dikirim:** email, nama pengguna, kata sandi, token Sanctum, deskripsi transaksi, ID pengguna, maupun data transaksi individual.
- Nama kategori diperlakukan sebagai data tidak tepercaya dalam prompt (bukan instruksi); keluaran model divalidasi ketat server (ID/nominal/confidence) dan total diskalakan agar tidak melebihi dana awal, sehingga prompt injection tidak dapat merusak batas anggaran.
- Bila AI nonaktif/gagal/timeout, tidak ada data yang dikirim dan sistem memakai fallback deterministik.
- Operator yang mengaktifkan AI bertanggung jawab atas kebijakan retensi/privasi provider dan kepatuhan yang berlaku; jangan aktifkan provider yang tidak dipercaya untuk data keuangan.

## XSS & Frontend

Frontend me-render teks dari input pengguna (nama, email, nama kategori/periode, deskripsi transaksi) melalui React yang meng-escape teks secara default; tidak ada pemakaian `dangerouslySetInnerHTML`. Token tidak tersimpan di `localStorage`/JavaScript, sehingga XSS tidak dapat mencuri token Sanctum. Jangan menambahkan `dangerouslySetInnerHTML` untuk konten pengguna tanpa sanitasi.

## CORS & CSRF

- CORS: `allowed_origins` = `env('FRONTEND_URL', 'http://localhost:3000')` dengan `supports_credentials=false`; untuk production ganti `FRONTEND_URL` dengan domain nyata (jangan `*`).
- CSRF: browser hanya memanggil BFF same-origin. Cookie sesi memakai `SameSite=Lax` sehingga tidak terkirim pada request lintas situs non-navigasi; ditambah pengecekan `Origin` vs `Host` pada semua mutasi BFF (`POST`/`PUT`/`PATCH`/`DELETE` di `/api/auth/*`, `/api/categories*`, `/api/transactions*`, `/api/budget-periods/**`) yang menolak request lintas origin dengan `403`.
- Sanctum memakai Bearer Token murni untuk BFF server-ke-server; CSRF berbasis cookie sesi Laravel stateful tidak dipakai oleh frontend.

## Data Keuangan

Data kategori, transaksi, dan anggaran adalah data sensitif:

| Data | Perlindungan aktual |
|---|---|
| Kategori | Dimiliki per `user_id`; semua query lewat relasi pengguna token; `user_id` tidak diekspos di resource; kategori milik orang lain → `404` generik |
| Transaksi | Dimiliki per `user_id`; `category_id` harus milik pengguna yang sama; nominal string-safe dari `DECIMAL(15,2)`; resource tidak memuat `user_id` |
| Anggaran | Periode/alokasi/revisi dimiliki per `user_id`; resource tidak memuat `user_id`; kategori pengeluaran milik pengguna; perhitungan uang integer sen; status/peringatan dihitung server |
| Uji isolasi | `CategoryIsolationTest`, `TransactionIsolationTest`, `BudgetPeriodTest` (isolasi periode), `BudgetAllocationTest` (isolasi alokasi), `BudgetRecommendationTest` (kepemilikan kategori), `BudgetMonitoringTest` (isolasi tanggal & pengguna) |
| Akses sebagian | `DELETE` kategori yang masih dipakai transaksi/alokasi → `422 CATEGORY_IN_USE`; `type` kategori terpakai tidak dapat diubah; periode selesai read-only; revisi menyimpan snapshot nama kategori |

Persyaratan produksi yang belum teruji: logging aplikasi tidak mencatat token/kredensial, `APP_DEBUG=false`, HTTPS + cookie `Secure`, dan backup terenkripsi/terbatas akses (prosedur manual di [../operations/backup-and-recovery.md](../operations/backup-and-recovery.md)).
