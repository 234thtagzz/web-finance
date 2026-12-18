# Format Error & Kode Status

## Perilaku Laravel di Proyek Ini

`finance-backend/bootstrap/app.php` mengonfigurasi:

```php
$exceptions->shouldRenderJsonWhen(
    fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
);
```

Artinya, request ke path `api/*` (atau yang mengirim `Accept: application/json`) selalu menerima error dalam format JSON. Inilah satu-satunya kontrak error yang benar-benar berlaku saat ini, karena satu-satunya endpoint API adalah `GET /api/user`.

## Kode Status yang Dapat Muncul dari Endpoint Aktual

| Kode | Kapan | Bentuk respons |
|---|---|---|
| `200` | Token valid | Objek user JSON (tanpa `password`/`remember_token`) |
| `401` | Token hilang/invalid/kedaluwarsa | `{"message":"Unauthenticated."}` |
| `404` | Path API tidak terdaftar | JSON error bawaan Laravel |
| `500` | Exception tak tertangani | JSON error bawaan Laravel (detail disembunyikan bila `APP_DEBUG=false`) |

## Contoh

Tanpa token:

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"message":"Unauthenticated."}
```

## Yang Belum Ada

- Belum ada endpoint yang menerima body, sehingga `422` (validasi) belum dapat muncul dari kode saat ini.
- Belum ada struktur envelope seragam (`{success, data, message}`) maupun API Resource — respons sukses endpoint satu-satunya adalah serialisasi model `User` langsung. Struktur seperti itu adalah usulan masa depan (lihat [../development/backend.md](../development/backend.md)), bukan kontrak yang berlaku.
