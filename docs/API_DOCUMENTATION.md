# API Documentation — Personal Finance Management

## Gambaran Umum

Dokumentasi ini mencakup seluruh REST API yang **benar-benar tersedia** berdasarkan inspeksi source code aktual di `finance-backend/routes/api.php`.

> **Peringatan:** Hanya **satu endpoint API** yang tersedia saat ini: `GET /api/user` dengan middleware `auth:sanctum`. Endpoint untuk autentikasi (login, register), transaksi, kategori, dashboard, dan fitur keuangan lainnya **belum diimplementasikan**.

## Konfigurasi API

| Item | Nilai |
|------|-------|
| Base URL (Development) | `http://localhost:8000` |
| API Prefix | `/api` |
| Format Respons | JSON |
| Autentikasi | Bearer Token (Laravel Sanctum) |
| Content-Type Request | `application/json` |
| Content-Type Response | `application/json` |

## Grup Endpoint

### Authentication

Tidak ada endpoint autentikasi yang tersedia. Endpoint seperti `POST /api/register`, `POST /api/login`, dan `POST /api/logout` belum diimplementasikan.

### User

#### GET /api/user

Mengembalikan data pengguna yang sedang terautentikasi.

| Item | Nilai |
|------|-------|
| HTTP Method | `GET` |
| URL | `http://localhost:8000/api/user` |
| Deskripsi | Mengambil profil pengguna yang login |
| Autentikasi | Diperlukan (`auth:sanctum`) |
| Middleware | `auth:sanctum` |

**Request Headers:**

```http
GET /api/user HTTP/1.1
Host: localhost:8000
Accept: application/json
Authorization: Bearer <sanctum_token>
```

**Request Body:** Tidak ada

**Parameter:** Tidak ada

**Validation Rules:** Tidak ada (hanya memerlukan token valid)

**Success Response (HTTP 200):**

```json
{
    "id": 1,
    "name": "Test User",
    "email": "test@example.com",
    "email_verified_at": null,
    "created_at": "2026-12-18T10:00:00.000000Z",
    "updated_at": "2026-12-18T10:00:00.000000Z"
}
```

**Error Response:**

| Status Code | Kondisi | Contoh Respons |
|-------------|---------|----------------|
| `401 Unauthorized` | Token tidak valid atau tidak disertakan | `{"message":"Unauthenticated."}` |
| `404 Not Found` | Route tidak ditemukan | Laravel default 404 HTML/JSON |

**Contoh Respons Error 401:**

```json
{
    "message": "Unauthenticated."
}
```

### Categories

Tidak ada endpoint kategori yang tersedia. Belum diimplementasikan.

### Transactions

Tidak ada endpoint transaksi yang tersedia. Belum diimplementasikan.

### Dashboard

Tidak ada endpoint dashboard yang tersedia. Belum diimplementasikan.

### Budgeting

Tidak ada endpoint budgeting yang tersedia. Belum diimplementasikan.

## Daftar Lengkap Endpoint yang Tersedia

| Method | Endpoint | Deskripsi | Autentikasi | Status |
|--------|----------|-----------|-------------|--------|
| `GET` | `/api/user` | Data pengguna terautentikasi | Diperlukan (Sanctum) | Tersedia |

## Struktur Respons JSON

Respons sukses untuk endpoint yang tersedia mengikuti struktur model `User` Eloquent:

```json
{
    "id": "<integer>",
    "name": "<string>",
    "email": "<string>",
    "email_verified_at": "<datetime|null>",
    "created_at": "<datetime>",
    "updated_at": "<datetime>"
}
```

Kolom `password` dan `remember_token` disembunyikan (dilindungi melalui `$hidden` pada model `User`).

## Kode Status HTTP yang Digunakan

| Kode | Keterangan |
|------|------------|
| `200` | Berhasil (OK) |
| `401` | Tidak terautentikasi (Unauthorized) |
| `404` | Tidak ditemukan (Not Found) |
| `422` | Error validasi (Unprocessable Entity) — belum ada endpoint yang menggunakannya |
| `500` | Error server internal (Internal Server Error) |

## Contoh Penggunaan dengan Axios (Frontend)

Frontend menggunakan Axios untuk berkomunikasi dengan backend. Berikut contoh pola penggunaan (tidak ada code service aktual di frontend):

```javascript
// Contoh pola penggunaan Axios (tidak ada implementasi aktual di frontend)
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Menambahkan token ke setiap request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sanctum_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Mengambil data pengguna
const getUser = async () => {
  const response = await api.get('/user');
  return response.data;
};
```

> **Catatan:** Kode di atas adalah contoh pola penggunaan, bukan code yang ada di repository. Frontend saat ini tidak memiliki service API, hook, atau komponen untuk berkomunikasi dengan backend.

## Validasi

Tidak ada Form Request atau class validasi kustom di backend. Validasi saat ini tidak ada karena hanya ada satu endpoint (`GET /api/user`) yang tidak menerima input body.

## Error Handling

Backend Laravel mengubah exception menjadi JSON untuk request yang mengarahkan ke `api/*` atau men-format JSON (`bootstrap/app.php`):

```php
$exceptions->shouldRenderJsonWhen(
    fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
);
```

Untuk request yang tidak terautentikasi ke endpoint yang dilindungi `auth:sanctum`, Laravel akan mengembalikan respons JSON dengan status `401 Unauthorized`.

## Perbedaan Spesifikasi Awal vs Implementasi Aktual

| Modul | Endpoint yang Diusulkan | Status Aktual |
|-------|------------------------|---------------|
| Authentication | `POST /api/register`, `POST /api/login`, `POST /api/logout` | Tidak tersedia |
| User | `GET /api/user` | Tersedia |
| Categories | `GET/POST/PUT/DELETE /api/categories` | Tidak tersedia |
| Transactions | `GET/POST/PUT/DELETE /api/transactions` | Tidak tersedia |
| Dashboard | `GET /api/dashboard/*` | Tidak tersedia |
| Budgeting | `GET/POST /api/budgets/*` | Tidak tersedia |