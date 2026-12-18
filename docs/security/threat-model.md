# Threat Model Ringan

Model ancaman ini didasarkan pada source code aktual. Kolom "Status" menunjukkan apakah mitigasinya sudah ada atau masih rekomendasi.

| # | Ancaman | Komponen terdampak | Dampak potensial | Mitigasi yang sudah ada | Mitigasi yang direkomendasikan | Status |
|---|---|---|---|---|---|---|
| T1 | Token bocor (mis. dari penyimpanan klien) dipakai terus-menerus | API Sanctum | Akses akun tanpa batas waktu | Token tersimpan ter-hash; `expires_at` per token (default 24 jam via `SANCTUM_EXPIRATION`); token hanya di cookie `HttpOnly` server-side (tidak terekspos ke JavaScript); cookie `Secure` di production | Rotasi token, daftar sesi perangkat, dan penguatan `SANCTUM_EXPIRATION` di production | **Sebagian** — kedaluwarsa + HttpOnly sudah ada; rotasi belum |
| T2 | Brute-force login | `POST /api/login`, `POST /api/register` | Pengambilalihan akun | Rate limiter `login` (10/menit per email+IP, 30/menit per IP) dan `register` (10/menit per IP); pesan error generik; bcrypt | Pertimbangkan CAPTCHA/lockout bertingkat dan logging percobaan gagal di production | **Sebagian** — rate limit & pesan generik sudah ada |
| T3 | Akses data pengguna lain (IDOR) | Fitur keuangan masa depan | Kebocoran data keuangan | Endpoint aktual hanya mengembalikan data pengguna login | Filter `user_id` di semua query + test isolasi | Aktual aman; fitur masa depan **belum diuji** |
| T4 | `.env` ter-commit / key bocor | Seluruh aplikasi | Kompromi total (database &amp; sesi) | `.env` di-ignore per aplikasi (root `.gitignore` mencakup `.env`); frontend `.env.example` di-commit tanpa nilai rahasia; gitlink sudah diratakan sehingga status Git akurat | Audit berkala, rotasi `APP_KEY` bila pernah terekspos, jangan isi secret di `NEXT_PUBLIC_*` | **Sebagian** — audit repo belum formal |
| T5 | CORS terlalu lebar di production | API | Request lintas origin tak sah | `allowed_origins` = `FRONTEND_URL` (default `http://localhost:3000`), `supports_credentials=false` | Set `FRONTEND_URL` ke domain production; batasi methods/headers bila perlu | Sebagian (dev aman) |
| T6 | SQL injection lewat input | `register`/`login`, endpoint tulis masa depan | Kebocoran/manipulasi data | Eloquent/Query Builder parameter binding; Form Request memvalidasi tipe input | Larangan `DB::raw` dari input; review query kompleks | Sebagian (bawaan) |
| T7 | XSS / CSRF pada autentikasi | Frontend + BFF | Pencurian sesi / aksi tak sah | Token di cookie `HttpOnly` + `SameSite=Lax`; route `POST` BFF menolak `Origin` asing (`403`); React meng-escape teks; tidak ada `dangerouslySetInnerHTML` | Tetap tanpa `localStorage` untuk token; review setiap komponen yang merender HTML mentah; pertimbangkan CSP | **Sebagian** — mitigasi utama ada; CSP belum |
| T8 | Kebocoran error detail | API | Informasi internal terungkap | Handler exception JSON khusus `api/*` untuk auth/validasi/throttle; `APP_DEBUG` dapat dimatikan | `APP_DEBUG=false` di production | Konfigurasi server |
| T9 | Tanpa verifikasi/pemulihan akun | Autentikasi | Akun tak terverifikasi atau tak dapat dipulihkan | Tabel `password_reset_tokens` tersedia | Implementasikan alur email verification &amp; reset password | **Belum ada** |
| T10 | Rate limit di belakang proxy tidak akurat | Laravel | Limit per IP salah / bisa dilewati | Limiter memakai `$request->ip()` | Konfigurasikan trusted proxies bila deploy di balik reverse proxy | Rekomendasi deployment |

## Catatan Kejujuran

Tidak ada klaim "aplikasi aman" dalam dokumen ini. Daftar di atas adalah pekerjaan keamanan konkret yang tersisa sebelum production, terutama: rotasi/daftar sesi token, verifikasi email &amp; reset password, CSP, isolasi data fitur keuangan dan test-nya, serta konfigurasi `APP_DEBUG`, HTTPS, dan trusted proxy di server.
