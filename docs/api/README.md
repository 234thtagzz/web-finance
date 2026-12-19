# Referensi API

## Sumber Kebenaran

Spesifikasi mesin-terbaca ada di [openapi.yaml](./openapi.yaml) (OpenAPI 3.1). Spesifikasi itu diturunkan langsung dari `finance-backend/routes/api.php` — satu-satunya berkas yang mendaftarkan route API.

## Endpoint yang Tersedia

| Method | Path | Autentikasi | Deskripsi |
|---|---|---|---|
| `GET` | `/api/user` | Bearer Sanctum (`auth:sanctum`) | Profil pengguna yang sedang login |

Tidak ada endpoint lain. Secara khusus, endpoint berikut **belum ada** dan sengaja tidak dibuat dalam OpenAPI: `POST /api/register`, `POST /api/login`, `POST /api/logout`, seluruh `/api/periods*`, `/api/categories*`, `/api/transactions*`, `/api/budgets*`.

## Memanggil Endpoint

```bash
curl http://localhost:8000/api/user \
  -H "Authorization: Bearer <sanctum_token>" \
  -H "Accept: application/json"
```

Tanpa token yang valid, responsnya `401` dengan body `{"message":"Unauthenticated."}` (detail di [errors.md](./errors.md)).

## Dokumen Pendukung

| Dokumen | Isi |
|---|---|
| [authentication.md](./authentication.md) | Mekanisme Sanctum, konfigurasi, batasan saat ini |
| [errors.md](./errors.md) | Format error Laravel untuk request API |
| [conventions.md](./conventions.md) | Konvensi header, format JSON, kode status |

## Endpoint yang Direncanakan (Belum Tersedia)

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/register` | POST | Registrasi pengguna baru |
| `/api/login` | POST | Login dan terbitkan token |
| `/api/logout` | POST | Logout dan cabut token |
| `/api/periods` | GET/POST | Daftar dan buat periode uang saku |
| `/api/periods/{id}` | GET/PUT/DELETE | Detail, ubah, hapus periode |
| `/api/categories` | GET/POST | Daftar dan buat kategori |
| `/api/categories/{id}` | GET/PUT/DELETE | Detail, ubah, hapus kategori |
| `/api/transactions` | GET/POST | Daftar dan catat transaksi |
| `/api/transactions/{id}` | GET/PUT/DELETE | Detail, ubah, hapus transaksi |
| `/api/budgets` | GET/POST | Daftar dan buat alokasi budget |
| `/api/budgets/{id}` | GET/PUT/DELETE | Detail, ubah, hapus budget |

Endpoint di atas adalah **rencana**, belum diimplementasikan.
