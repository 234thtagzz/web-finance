# Perlindungan Data

## Yang Dilindungi Saat Ini

| Data | Perlindungan aktual |
|---|---|
| Kata sandi | Bcrypt ter-hash, disembunyikan dari serialisasi model (`$hidden`) |
| `remember_token` | Disembunyikan dari serialisasi model |
| Token Sanctum | Disimpan sebagai hash (`token` varchar(64) UNIQUE); teks asli token hanya ada pada respons penerbitan (endpointnya belum ada) |
| Payload sesi | Tabel `sessions` (driver database default template) |
| Kredensial environment | `.env` tidak untuk di-commit; dokumentasi hanya menyebut nama variabel |

## Pencegahan SQL Injection

Akses data melalui Eloquent/Query Builder Laravel memakai parameter binding. Jangan pernah menyisipkan input pengguna mentah ke `DB::raw()`/query string — bila kelak dibutuhkan query kompleks, gunakan binding atau Query Builder.

## Validasi Input

Belum ada Form Request maupun endpoint bertuliskan body, jadi belum ada permukaan validasi aktual. Saat endpoint tulis dibangun, validasi server adalah kontrol wajib (input klien tidak pernah dipercaya), dilengkapi isolasi `user_id`.

## XSS &amp; Frontend

Frontend saat ini hanya me-render landing bawaan Next.js tanpa input pengguna. Mengandung React yang meng-escape teks secara default; bila kelak ada field bebas, jangan memakai `dangerouslySetInnerHTML` untuk konten pengguna tanpa sanitasi.

## CORS &amp; CSRF

- CORS: hanya `http://localhost:3000` yang diizinkan dengan `supports_credentials=true`; untuk production daftar ini harus diganti domain nyata (jangan `*`).
- CSRF: Sanctum memakai konfigurasi sesi `web` untuk domain stateful (`config/sanctum.php` menyediakan middleware `ValidateCsrfToken`, `EncryptCookies`, `AuthenticateSession`). Untuk Bearer Token murni, CSRF umumnya tidak relevan karena token tidak dikirim otomatis oleh browser.

## Data Keuangan (Masa Depan)

Data transaksi adalah data sensitif. Persyaratan minimum saat fitur itu dibangun: kepemilikan lewat `user_id` pada setiap baris, tidak ada nilai nominal yang ditampilkan lintas pengguna, logging aplikasi tidak mencatat token/kredensial, dan backup disimpan terenkripsi/terbatas akses (prosedur manual di [../operations/backup-and-recovery.md](../operations/backup-and-recovery.md)).
