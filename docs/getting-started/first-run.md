# Menjalankan Pertama Kali

## Prasyarat Selesai

Anda sudah mengikuti [installation.md](./installation.md) dan [environment-setup.md](./environment-setup.md).

## Jalankan Server

Terminal 1 (direktori `finance-backend/`):

```bash
php artisan serve
```

Terminal 2 (direktori `finance-frontend/`):

```bash
npm run dev
```

## Verifikasi

1. Buka `http://localhost:3000` — halaman landing bawaan Next.js muncul. Ini normal: halaman produk belum dibuat.
2. Buka `http://localhost:8000/up` — health check Laravel merespons.
3. Uji endpoint terproteksi tanpa token; respons yang benar adalah `401`:

```bash
curl -i http://localhost:8000/api/user
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"message":"Unauthenticated."}
```

`401` pada langkah ini **berarti berhasil**: routing + middleware `auth:sanctum` + error JSON berfungsi. Endpoint login belum ada sehingga token personal belum dapat dibuat lewat aplikasi; lihat [../api/authentication.md](../api/authentication.md).

## Hasil yang Diharapkan

| Pemeriksaan | Hasil |
|---|---|
| Frontend `:3000` | Landing Next.js tampil |
| Backend `/up` | Respons sukses |
| `GET /api/user` tanpa token | `401 {"message":"Unauthenticated."}` |

Bila salah satu tidak sesuai, buka [../operations/troubleshooting.md](../operations/troubleshooting.md).
