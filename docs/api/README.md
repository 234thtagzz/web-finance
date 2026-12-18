# Referensi API

## Sumber Kebenaran

Spesifikasi mesin-terbaca ada di [openapi.yaml](./openapi.yaml) (OpenAPI 3.1). Spesifikasi itu diturunkan langsung dari `finance-backend/routes/api.php` dan controller di `finance-backend/app/Http/Controllers/Api/`.

## Endpoint Backend yang Tersedia (Fase 1)

| Method | Path | Autentikasi | Rate limit | Deskripsi |
|---|---|---|---|---|
| `POST` | `/api/register` | — | 10/menit per IP | Daftar akun dan terbitkan token Sanctum |
| `POST` | `/api/login` | — | 10/menit per email+IP dan 30/menit per IP | Login dan terbitkan token Sanctum |
| `POST` | `/api/logout` | Bearer Sanctum (`auth:sanctum`) | — | Cabut token yang sedang dipakai |
| `GET` | `/api/user` | Bearer Sanctum (`auth:sanctum`) | — | Profil pengguna yang sedang login |

Endpoint transaksi, kategori, dashboard, dan anggaran **belum ada** dan sengaja tidak dicantumkan di OpenAPI.

## Lapisan BFF Frontend (`/api/auth/*`)

Browser tidak memanggil backend Laravel secara langsung. Next.js menyediakan route handler same-origin yang memanggil backend lalu menyimpan token di cookie `HttpOnly`:

| Method | Path | Meneruskan ke backend | Perilaku |
|---|---|---|---|
| `POST` | `/api/auth/register` | `POST /api/register` | Set cookie sesi; respons `{message, data: user}` tanpa token |
| `POST` | `/api/auth/login` | `POST /api/login` | Set cookie sesi; respons `{message, data: user}` tanpa token |
| `GET` | `/api/auth/me` | `GET /api/user` | Kembalikan `{data: user}`; hapus cookie bila `401` |
| `POST` | `/api/auth/logout` | `POST /api/logout` | Selalu hapus cookie; cabut token bila ada |

Route BFF menolak request lintas origin (`Origin` tidak sama dengan `Host`) dengan `403 FORBIDDEN` dan mengembalikan `503 SERVICE_UNAVAILABLE` bila backend tidak dapat dihubungi. Detail di [../architecture/authentication-flow.md](../architecture/authentication-flow.md).

## Memanggil Endpoint Backend Langsung

```bash
# Register
curl -X POST http://127.0.0.1:8000/api/register \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"name":"Budi Santoso","email":"budi@example.com","password":"rahasia123","password_confirmation":"rahasia123"}'

# Profil dengan token dari respons register/login
curl http://127.0.0.1:8000/api/user \
  -H "Authorization: Bearer <sanctum_token>" \
  -H "Accept: application/json"
```

Tanpa token yang valid, `GET /api/user` merespons `401` dengan `{"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}` (detail di [errors.md](./errors.md)).

## Dokumen Pendukung

| Dokumen | Isi |
|---|---|
| [authentication.md](./authentication.md) | Mekanisme Sanctum, konfigurasi, kedaluwarsa token, rate limit, batasan |
| [errors.md](./errors.md) | Format error, kode error, dan kode status |
| [conventions.md](./conventions.md) | Konvensi header, envelope JSON, CORS, penamaan |
