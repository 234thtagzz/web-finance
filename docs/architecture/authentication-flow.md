# Alur Autentikasi (Diagram Dinamis)

Mekanisme: Laravel Sanctum. Guard `web` (session) dicek untuk domain stateful, selain itu token Bearer dari header `Authorization` dipakai — sesuai `config/sanctum.php` (`'guard' => ['web']`).

## Yang Aktual: Akses `GET /api/user`

```mermaid
sequenceDiagram
    participant C as Klien
    participant M as auth:sanctum
    participant DB as personal_access_tokens
    participant R as GET /api/user

    C->>M: GET /api/user<br/>Authorization: Bearer <token>
    M->>DB: cari token (hash)
    alt token ditemukan & belum kedaluwarsa
        DB-->>M: pemilik token (User)
        M->>R: $request->user() = User
        R-->>C: 200 JSON profil user
    else token tidak ada / tidak valid
        M-->>C: 401 {"message":"Unauthenticated."}
    end
```

## Yang Belum Tersedia

Endpoint untuk **menerbitkan** token belum ada:

| Endpoint yang direncanakan | Status |
|---|---|
| `POST /api/register` | Belum diimplementasikan |
| `POST /api/login` | Belum diimplementasikan |
| `POST /api/logout` (pencabutan token) | Belum diimplementasikan |
| Penyimpanan token di frontend | Belum ada kode frontend |

Detail konfigurasi dan implikasi keamanannya: [../api/authentication.md](../api/authentication.md) dan [../security/authentication-and-authorization.md](../security/authentication-and-authorization.md).
