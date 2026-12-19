# Glosarium

| Istilah | Arti dalam proyek ini |
|---|---|
| API Resource | Kelas Laravel di `app/Http/Resources/` untuk memilih atribut respons (`UserResource`, `CategoryResource`, `TransactionResource`) |
| App Router | Sistem routing Next.js berbasis folder di `finance-frontend/app/` |
| Bearer Token | Token pada header `Authorization: Bearer <token>` untuk mengakses API |
| BFF (Backend-for-Frontend) | Pola arsitektur di mana server Next.js menjadi perantara antara browser dan backend Laravel; diterapkan untuk `/api/auth/*`, `/api/categories*`, `/api/transactions*` |
| CORS | Mekanisme browser mengizinkan origin frontend (`http://localhost:3000`) memanggil API lintas port |
| Diátaxis | Kerangka organisasi dokumentasi: tutorial, how-to, referensi, penjelasan |
| Eloquent | ORM bawaan Laravel untuk memodelkan tabel database (`App\Models\...`) |
| Form Request | Kelas validasi Laravel di `app/Http/Requests/`; proyek memakai `Auth/{Register,Login}Request`, `Category/{List,Store,Update}CategoryRequest`, dan `Transaction/{Transaction,List,Store,Update}TransactionRequest` |
| Gitlink | Entri commit submodule di repo induk; `finance-frontend/` dan `finance-backend/` telah diratakan menjadi folder biasa dalam satu repo root (ADR-0002 selesai) |
| Health check | Endpoint `GET /up` bawaan Laravel untuk memeriksa aplikasi hidup |
| HttpOnly | Atribut cookie yang mencegah JavaScript membaca cookie; digunakan untuk cookie `finance_session` di BFF Next.js |
| Migration | Berkas skema versi di `database/migrations/` yang dijalankan via `php artisan migrate` |
| Monorepo terdekopling | Satu repository berisi frontend &amp; backend mandiri yang berkomunikasi via API |
| Personal Access Token | Token akses per-pengguna yang diterbitkan Sanctum dan disimpan ter-hash di `personal_access_tokens` |
| Rate limiting | Pembatasan jumlah request per waktu (`throttle`) untuk mencegah brute-force; lihat `AppServiceProvider` |
| Sanctum | Paket autentikasi API Laravel (`laravel/sanctum`) yang dipakai proyek |
| Stateful domain | Domain yang diperlakukan Sanctum sebagai aplikasi first-party (cookie sesi) |
| Turbopack | Bundler Next.js; proyek mengonfigurasi rule CSS-nya di `next.config.ts` |
