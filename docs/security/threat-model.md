# Threat Model Ringan

Model ancaman ini didasarkan pada source code aktual. Kolom "Status" menunjukkan apakah mitigasinya sudah ada atau masih rekomendasi.

| # | Ancaman | Komponen terdampak | Dampak potensial | Mitigasi yang sudah ada | Mitigasi yang direkomendasikan | Status |
|---|---|---|---|---|---|---|
| T1 | Token bocor (mis. dari penyimpanan klien) dipakai terus-menerus | API Sanctum | Akses akun tanpa batas waktu | Token tersimpan ter-hash; `last_used_at` tercatat | Tetapkan `expiration`/rotasi token, simpan di cookie httpOnly | **Belum ada** (`expiration: null`, endpoint penerbit belum ada) |
| T2 | Brute-force login | Endpoint auth (belum ada) | Pengambilalihan akun | — (belum ada endpoint) | Rate limiting (`throttle`) + login endpoint saat dibangun | **Belum ada** |
| T3 | Akses data pengguna lain (IDOR) | Fitur keuangan masa depan | Kebocoran data keuangan | Endpoint aktual hanya `$request->user()` | Filter `user_id` di semua query + test isolasi | Aktual aman; fitur masa depan **belum diuji** |
| T4 | `.env` ter-commit / key bocor | Seluruh aplikasi | Kompromi total (database &amp; sesi) | `.env` di-ignore per aplikasi (status gitlink perlu diaudit) | Audit `.gitignore` root, rotasi `APP_KEY` bila pernah terekspos | **Perlu audit repo** |
| T5 | CORS terlalu lebar di production | API | Request lintas origin tak sah | Origin dikunci ke `localhost:3000` (dev) | Ganti origin production; batasi methods/headers | Sebagian (dev aman) |
| T6 | SQL injection lewat input masa depan | Endpoint tulis | Kebocoran/manipulasi data | Eloquent parameter binding (bawaan) | Form Request + larangan `DB::raw` dari input | Sebagian (bawaan) |
| T7 | XSS lewat data pengguna masa depan | Frontend | Pencurian token dari penyimpanan JS | React escape bawaan; belum ada input pengguna | Hindari `dangerouslySetInnerHTML`; token di httpOnly cookie | Sebagian |
| T8 | Kebocoran error detail | API | Informasi internal terungkap | Error JSON terpusat; `APP_DEBUG` dapat dimatikan | `APP_DEBUG=false` di production bertiket deploy | Konfigurasi server |
| T9 | Tanpa verifikasi/pemulihan akun | Autentikasi | Akun tak terverifikasi atau tak dapat dipulihkan | Tabel `password_reset_tokens` tersedia | Implementasikan alur email verification &amp; reset password | **Belum ada** |

## Catatan Kejujuran

Tidak ada klaim "aplikasi aman" dalam dokumen ini. Daftar di atas adalah pekerjaan keamanan konkret yang tersisa sebelum production, terutama: endpoint autentikasi dengan rate limiting dan kedaluwarsa token, isolasi data fitur keuangan dan test-nya, serta audit gitlink/`.gitignore`.
