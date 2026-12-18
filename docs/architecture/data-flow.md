# Alur Data (Data Flow)

## Alur Aktual

Satu-satunya alur data yang berjalan saat ini adalah pengambilan profil pengguna terautentikasi:

```mermaid
flowchart LR
    Client[Klien HTTP<br/>curl/browser]
    MW["auth:sanctum"]
    Route["GET /api/user<br/>closure"]
    Model["User model"]
    DB[(personal_access_tokens<br/>+ users)]
    Client -->|"Authorization: Bearer <token>"| MW
    MW -->|"token valid"| Route
    Route -->|" $request->user() "| Model
    Model --> DB
    DB -->|"data user (password disembunyikan)"| Route
    Route -->|"200 JSON"| Client
    MW -.->|"token hilang/invalid -> 401 JSON"| Client
```

## Alur yang Direncanakan (Belum Diimplementasikan)

Pembuatan transaksi dan dashboard pada spesifikasi awal **belum memiliki endpoint, tabel, maupun halaman**, sehingga tidak digambar sebagai diagram alur aktual. Saat fitur tersebut dibangun, rantai yang diharapkan:

```text
Form frontend → POST API (Bearer) → Form Request validasi → Controller
→ Eloquent (terfilter user_id) → tabel transactions/categories → JSON response
```

Rancangan skema usulannya dapat dilihat, dengan label jelas, di [../database/relationships.md](../database/relationships.md).
