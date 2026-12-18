# Perlindungan Data

## Yang Dilindungi Saat Ini

| Data | Perlindungan aktual |
|---|---|
| Kata sandi | Bcrypt ter-hash, disembunyikan dari serialisasi model (`#[Hidden]`) dan tidak pernah ada di `UserResource` |
| `remember_token` | Disembunyikan dari serialisasi model |
| Token Sanctum | Disimpan sebagai hash (`token` varchar(64) UNIQUE); teks asli hanya dikembalikan sekali pada respons register/login backend, lalu disimpan server Next.js di cookie `finance_session` (`HttpOnly`, `SameSite=Lax`, `Secure` di production) dan tidak pernah dikirim ke browser |
| Payload sesi | Tabel `sessions` (driver database default template) |
| Kredensial environment | `.env` dan `.env.local` ter-ignore; dokumentasi hanya menyebut nama variabel. `API_BASE_URL` adalah konfigurasi server-side (tanpa awalan `NEXT_PUBLIC_`) |

## Pencegahan SQL Injection

Akses data melalui Eloquent/Query Builder Laravel memakai parameter binding. Jangan pernah menyisipkan input pengguna mentah ke `DB::raw()`/query string — bila kelak dibutuhkan query kompleks, gunakan binding atau Query Builder.

## Validasi Input

- Server: `RegisterRequest` dan `LoginRequest` memvalidasi seluruh input (normalisasi trim/lowercase, tipe string, panjang, format email, keunikan email, kebijakan kata sandi, `confirmed`). Kegagalan → `422 VALIDATION_ERROR` dengan peta `errors` per field.
- Klien: `lib/auth/validation.ts` memberi umpan balik lebih awal dengan aturan yang selaras, tetapi validasi server tetap menjadi sumber kebenaran.
- BFF: `readJsonObject` menolak body yang bukan objek JSON (`400 INVALID_REQUEST`); hanya field yang diizinkan yang diteruskan ke backend.
- Endpoint tulis fitur keuangan masa depan wajib memakai Form Request + isolasi `user_id`.

## XSS &amp; Frontend

Frontend me-render teks dari input pengguna (nama, email) melalui React yang meng-escape teks secara default; tidak ada pemakaian `dangerouslySetInnerHTML`. Token tidak tersimpan di `localStorage`/JavaScript, sehingga XSS tidak dapat mencuri token Sanctum. Jangan menambahkan `dangerouslySetInnerHTML` untuk konten pengguna tanpa sanitasi.

## CORS &amp; CSRF

- CORS: `allowed_origins` = `env('FRONTEND_URL', 'http://localhost:3000')` dengan `supports_credentials=false`; untuk production ganti `FRONTEND_URL` dengan domain nyata (jangan `*`).
- CSRF: browser hanya memanggil BFF same-origin. Cookie sesi memakai `SameSite=Lax` sehingga tidak terkirim pada request lintas situs non-navigasi; ditambah pengecekan `Origin` vs `Host` pada `POST /api/auth/login`, `/register`, dan `/logout` yang menolak request lintas origin dengan `403`.
- Sanctum memakai Bearer Token murni untuk BFF server-ke-server; CSRF berbasis cookie sesi Laravel stateful tidak dipakai oleh frontend.

## Data Keuangan (Masa Depan)

Data transaksi adalah data sensitif. Persyaratan minimum saat fitur itu dibangun: kepemilikan lewat `user_id` pada setiap baris, tidak ada nilai nominal yang ditampilkan lintas pengguna, logging aplikasi tidak mencatat token/kredensial, akses API melalui BFF/server-side (token tetap di cookie HttpOnly), dan backup disimpan terenkripsi/terbatas akses (prosedur manual di [../operations/backup-and-recovery.md](../operations/backup-and-recovery.md)).
