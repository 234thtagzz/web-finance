# C4 Level 1 — System Context

Diagram konteks menunjukkan sistem Personal Finance Management terhadap aktor dan sistem eksternal. Hanya komponen yang terbukti dari source code yang digambar utuh; rencana produk diberi label eksplisit.

```mermaid
flowchart TB
    User[Pengguna<br/>individu pengelola keuangan]
    subgraph PFM["Personal Finance Management"]
        System[Sistem Personal Finance Management<br/>Frontend Next.js + Backend Laravel API]
    end
    MySQL[(MySQL<br/>finance_db)]
    User -->|"membuka aplikasi web (HTTPS/HTTP)"| System
    System -->|"menyimpan & membaca data<br/>via Eloquent ORM"| MySQL
```

## Keterangan

| Elemen | Keterangan |
|---|---|
| Pengguna | Satu-satunya aktor manusia. Tidak ada role admin terpisah di source code saat ini. |
| Sistem | Terdiri dari frontend (`:3000`) dan backend (`:8000`); detail di Level 2. |
| MySQL | Basis data `finance_db`. Konfigurasi koneksi di `config/database.php`; driver default template adalah SQLite, MySQL dipilih lewat `.env`. |

Tidak ada sistem eksternal lain (payment gateway, email provider, storage cloud) yang benar-benar terhubung di source code. Konfigurasi mail/AWS di `.env.example` adalah bawaan template Laravel dan belum dipakai aplikasi.
