# Glosarium

| Istilah | Arti dalam proyek ini |
|---|---|
| App Router | Sistem routing Next.js berbasis folder di `finance-frontend/app/` |
| Bearer Token | Token pada header `Authorization: Bearer <token>` untuk mengakses API |
| CORS | Mekanisme browser mengizinkan origin frontend (`http://localhost:3000`) memanggil API lintas port |
| Diátaxis | Kerangka organisasi dokumentasi: tutorial, how-to, referensi, penjelasan |
| Eloquent | ORM bawaan Laravel untuk memodelkan tabel database (`App\Models\...`) |
| Form Request | Kelas validasi Laravel di `app/Http/Requests/` (belum ada saat ini) |
| Gitlink | Entri commit submodule di repo induk; folder app proyek saat ini masih gitlink tanpa `.gitmodules` |
| Health check | Endpoint `GET /up` bawaan Laravel untuk memeriksa aplikasi hidup |
| Migration | Berkas skema versi di `database/migrations/` yang dijalankan via `php artisan migrate` |
| Monorepo terdekopling | Satu repository berisi frontend &amp; backend mandiri yang berkomunikasi via API |
| Personal Access Token | Token akses per-pengguna yang diterbitkan Sanctum dan disimpan ter-hash di `personal_access_tokens` |
| Sanctum | Paket autentikasi API Laravel (`laravel/sanctum`) yang dipakai proyek |
| Stateful domain | Domain yang diperlakukan Sanctum sebagai aplikasi first-party (cookie sesi) |
| Turbopack | Bundler Next.js; proyek mengonfigurasi rule CSS-nya di `next.config.ts` |
