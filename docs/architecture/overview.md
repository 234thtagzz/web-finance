# Gambaran Arsitektur

## Pola Arsitektur

Proyek memakai pola **monorepo terdekopling (decoupled monorepo)**: frontend dan backend adalah dua aplikasi mandiri dalam satu repository, berkomunikasi lewat REST API. Frontend tidak mengakses database secara langsung; backend adalah satu-satunya pemilik data.

Seperti repo biasa (bukan submodule), `finance-frontend/` dan `finance-backend/` kini dilacak langsung oleh Git root setelah perapian gitlink di Fase 1.

```text
web-finance/
├── finance-frontend/   # Next.js App Router (port 3000) — UI + BFF /api/auth/*
├── finance-backend/    # Laravel REST API (port 8000)
├── docs/               # Dokumentasi ini
└── README.md, CONTRIBUTING.md, CHANGELOG.md, SECURITY.md
```

## Batas Sistem & Tanggung Jawab

| Layer | Tanggung jawab | Bukti implementasi |
|---|---|---|
| Frontend (UI) | Rendering UI, routing halaman, form autentikasi, state sesi | `app/layout.tsx`, `app/(auth)/*`, `app/dashboard/page.tsx`, `components/`, `lib/api/client.ts` |
| BFF Next.js | Proxy same-origin `/api/auth/*`, penyimpanan token di cookie `HttpOnly`, validasi origin | `app/api/auth/*/route.ts`, `lib/auth/*` |
| Communication | HTTP/JSON server-ke-server, Bearer Token, CORS origin tunggal | `lib/api/server.ts`, `config/cors.php` |
| Backend | Routing API, autentikasi Sanctum, validasi, rate limit, logika bisnis, persistensi | `routes/api.php` (4 route), `app/Http/Controllers/Api/`, `app/Http/Requests/Auth/`, `app/Http/Resources/UserResource.php` |
| Database | Penyimpanan data MySQL | 4 berkas migration bawaan Laravel (9 tabel) |

## Yang Membedakan "Aktual" vs "Usulan"

Dokumentasi ini secara ketat memisahkan:

- **Aktual** — dapat dibuktikan dari source code saat ini.
- **Usulan/Direncanakan** — kebutuhan produk dari spesifikasi awal yang belum diimplementasikan (ditandai eksplisit, tidak pernah digambar sebagai komponen yang sudah ada).

Diagram C4 aktual: [system-context.md](./system-context.md), [container-architecture.md](./container-architecture.md), [component-architecture.md](./component-architecture.md).

## Keputusan Arsitektur

Keputusan penting dicatat sebagai ADR di [decisions/](./decisions/README.md):

- [ADR-0002](./decisions/ADR-0002-flatten-monorepo.md) — meratakan gitlink menjadi folder biasa dalam satu repo.
- [ADR-0003](./decisions/ADR-0003-bff-cookie-auth.md) — autentikasi Sanctum melalui BFF Next.js dengan cookie `HttpOnly`.
