# Gambaran Arsitektur

## Pola Arsitektur

Proyek memakai pola **monorepo terdekopling (decoupled monorepo)**: frontend dan backend adalah dua aplikasi mandiri dalam satu repository, berkomunikasi lewat REST API. Frontend tidak mengakses database secara langsung; backend adalah satu-satunya pemilik data.

```text
web-finance/
├── finance-frontend/   # Next.js App Router (port 3000)
├── finance-backend/    # Laravel REST API (port 8000)
├── docs/               # Dokumentasi ini
└── README.md, CONTRIBUTING.md, CHANGELOG.md, SECURITY.md
```

## Batas Sistem & Tanggung Jawab

| Layer | Tanggung jawab | Bukti implementasi |
|---|---|---|
| Frontend | Rendering UI, routing halaman, pemanggilan API | `app/layout.tsx`, `app/page.tsx` (landing bawaan) |
| Communication | HTTP/JSON, Bearer Token, CORS | `config/cors.php` |
| Backend | Routing API, autentikasi, logika bisnis, persistensi | `routes/api.php` (1 route), `app/Models/User.php` |
| Database | Penyimpanan data MySQL | 4 berkas migration bawaan Laravel |

## Yang Membedakan "Aktual" vs "Usulan"

Dokumentasi ini secara ketat memisahkan:

- **Aktual** — dapat dibuktikan dari source code saat ini.
- **Usulan/Direncanakan** — kebutuhan produk dari spesifikasi awal yang belum diimplementasikan (ditandai eksplisit, tidak pernah digambar sebagai komponen yang sudah ada).

Diagram C4 aktual: [system-context.md](./system-context.md), [container-architecture.md](./container-architecture.md), [component-architecture.md](./component-architecture.md).

## Keputusan Arsitektur

Keputusan penting dicatat sebagai ADR di [decisions/](./decisions/README.md). Saat ini belum ada ADR terbit karena riwayat keputusan proyek belum didokumentasikan; berkas template dan indeksnya tersedia.
