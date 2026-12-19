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
| Frontend (UI) | Rendering UI, routing halaman | `app/layout.tsx`, `app/page.tsx` (landing bawaan Next.js) |
| Communication | HTTP/JSON, Bearer Token, CORS | `config/cors.php` |
| Backend | Routing API, autentikasi Sanctum, logika bisnis dasar | `routes/api.php` (1 route: `GET /user`), `app/Models/User.php` |
| Database | Penyimpanan data MySQL | 4 berkas migration (9 tabel bawaan Laravel) |
| Visual | Tidak ada design system kustom; Tailwind bawaan | `app/globals.css` |

## Yang Membedakan "Aktual" vs "Usulan"

Dokumentasi ini secara ketat memisahkan:

- **Aktual** — dapat dibuktikan dari source code saat ini.
- **Usulan/Direncanakan** — kebutuhan produk untuk mahasiswa (periode uang saku, alokasi kategori, transaksi, budget, sisa aman per hari) yang **belum diimplementasikan**. Tidak pernah digambar sebagai komponen yang sudah ada.

Diagram C4 aktual: [system-context.md](./system-context.md), [container-architecture.md](./container-architecture.md), [component-architecture.md](./component-architecture.md).

## Keputusan Arsitektur

Keputusan penting dicatat sebagai ADR di [decisions/](./decisions/README.md). Saat ini belum ada ADR terbit karena riwayat keputusan proyek belum didokumentasikan.
