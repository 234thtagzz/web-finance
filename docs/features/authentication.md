# Fitur: Autentikasi

| Aspek | Isi |
|---|---|
| Tujuan | Mengautentikasi pengguna dan melindungi data pribadi |
| Status | **Terbatas** |
| Endpoint | `GET /api/user` (`auth:sanctum`) — hanya untuk mengambil data pengguna yang sudah login |
| Tabel | `users`, `personal_access_tokens`, `sessions` |
| Frontend | Tidak ada halaman login/register maupun penyimpanan token |

## Yang Sudah Berjalan

- Middleware `auth:sanctum` memvalidasi Bearer Token / sesi stateful dan memberi akses ke `$request->user()`.
- Password di-hash bcrypt; kolom sensitif disembunyikan dari JSON.
- CORS mengizinkan origin frontend dan `sanctum/csrf-cookie`.

## Yang Belum Ada

Endpoint penerbitan (`POST /api/register`, `POST /api/login`) dan pencabutan token (`POST /api/logout`) belum diimplementasikan, begitu pula alur UI-nya. Rancangan perilakunya didokumentasikan sebagai batasan yang diketahui di [../api/authentication.md](../api/authentication.md) dan [../security/threat-model.md](../security/threat-model.md) — bukan sebagai fitur yang tersedia.
