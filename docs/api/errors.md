# Format Error & Kode Status

## Perilaku Laravel di Proyek Ini

`finance-backend/bootstrap/app.php` mengonfigurasi:

```php
$exceptions->shouldRenderJsonWhen(
    fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
);
```

Selain itu ada `render` khusus untuk path `api/*`:

| Exception | Status | Body |
|---|---|---|
| `AuthenticationException` | `401` | `{"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}` |
| `ValidationException` | `422` | `{"message":"...","code":"VALIDATION_ERROR","errors":{field: [pesan, ...]}}` |
| `ThrottleRequestsException` | `429` | `{"message":"Terlalu banyak percobaan. Silakan coba lagi nanti.","code":"TOO_MANY_REQUESTS"}` + header `Retry-After`, `X-RateLimit-*` |

## Kode Status yang Dapat Muncul dari Endpoint Aktual

| Kode | Kapan | Bentuk respons |
|---|---|---|
| `200` | Login/logout/profil berhasil | Envelope `message`/`data` sesuai [conventions.md](./conventions.md) |
| `201` | Registrasi berhasil | `{"message":"Registrasi berhasil.","data":{...}}` |
| `401` | Token hilang/invalid/kedaluwarsa | `{"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}` |
| `401` | Login dengan email/kata sandi salah | `{"message":"Email atau kata sandi salah.","code":"INVALID_CREDENTIALS"}` |
| `404` | Path API tidak terdaftar | JSON error bawaan Laravel |
| `422` | Validasi Form Request gagal | `{"message":"...","code":"VALIDATION_ERROR","errors":{...}}` |
| `429` | Melebihi rate limit register/login | `{"message":"Terlalu banyak percobaan. Silakan coba lagi nanti.","code":"TOO_MANY_REQUESTS"}` |
| `500` | Exception tak tertangani | JSON error bawaan Laravel (detail disembunyikan bila `APP_DEBUG=false`) |

## Contoh

Tanpa token:

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}
```

Login gagal (pesan generik, tidak membedakan email tidak terdaftar dan kata sandi salah):

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"message":"Email atau kata sandi salah.","code":"INVALID_CREDENTIALS"}
```

Validasi gagal:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{
  "message": "Email sudah terdaftar.",
  "code": "VALIDATION_ERROR",
  "errors": {
    "email": ["Email sudah terdaftar."]
  }
}
```

## Errors pada Lapisan BFF Next.js

Route handler `/api/auth/*` meneruskan status error backend (`4xx`/`5xx`) beserta `message`, `code`, `errors`, dan header `Retry-After` (untuk `429`). Error khusus BFF:

| Status | Kode | Kapan |
|---|---|---|
| `400` | `INVALID_REQUEST` | Body request bukan objek JSON yang valid |
| `403` | `FORBIDDEN` | Header `Origin` ada tetapi tidak sama dengan `Host` (perlindungan CSRF same-origin) |
| `502` | `BAD_GATEWAY` | Respons sukses backend tidak sesuai kontrak |
| `503` | `SERVICE_UNAVAILABLE` | Backend tidak dapat dihubungi/melewati batas waktu |

Untuk `429`, formulir menampilkan pesan dari backend dan menyarankan mencoba lagi nanti.
