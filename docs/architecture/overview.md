# Gambaran Arsitektur

## Pola Arsitektur

Proyek memakai pola **monorepo terdekopling (decoupled monorepo)**: frontend dan backend adalah dua aplikasi mandiri dalam satu repository, berkomunikasi lewat REST API. Frontend tidak mengakses database secara langsung; backend adalah satu-satunya pemilik data dan perhitungan keuangan.

```text
web-finance/
├── finance-frontend/   # Next.js App Router (port 3000) — UI + BFF /api/auth/*, /api/categories*, /api/transactions*, /api/budget-periods*
├── finance-backend/    # Laravel REST API (port 8000)
├── docs/               # Dokumentasi ini
└── README.md, CONTRIBUTING.md, CHANGELOG.md, SECURITY.md
```

## Batas Sistem & Tanggung Jawab

| Layer | Tanggung jawab | Bukti implementasi |
|---|---|---|
| Frontend (UI) | Rendering UI, routing halaman, form auth/keuangan, state sesi dan filter URL, tampilan periode/alokasi/rekomendasi/pemantauan | `app/(auth)/*`, `app/{dashboard,categories,transactions,profile,budget-periods}/**`, `components/{layout,ui,auth,categories,transactions,profile,dashboard,budget-periods}/`, `lib/finance/*` |
| BFF Next.js | Proxy same-origin `/api/auth/*`, `/api/categories*`, `/api/transactions*`, `/api/budget-periods*`; token di cookie `HttpOnly`, cek origin mutasi, sanitasi payload/respons, validasi ID, query GET dipertahankan | `app/api/**`, `lib/auth/*`, `lib/api/finance-proxy.ts`, `lib/api/request.ts`, `lib/finance/payload.ts` |
| Communication | HTTP/JSON server-ke-server, Bearer Token, CORS origin tunggal | `lib/api/server.ts`, `config/cors.php` |
| Backend | Routing API (29 operasi), autentikasi Sanctum, validasi Form Request, rate limit, isolasi data per pengguna, CRUD kategori/transaksi, aturan domain anggaran & pemantauan di service | `routes/api.php`, `app/Http/Controllers/Api/`, `app/Http/Requests/`, `app/Http/Resources/`, `app/Services/Budget/`, `app/Support/Money.php` |
| Database | Penyimpanan data MySQL (`finance_db`) | 9 berkas migration (14 tabel) |
| Visual | Design system Neo-Brutalism terpusat (token warna, border tebal, hard shadow) | `app/globals.css`, komponen `components/**` |

## Yang Membedakan "Aktual" vs "Usulan"

Dokumentasi ini secara ketat memisahkan:

- **Aktual** — dapat dibuktikan dari source code saat ini (Fase 1 + Fase 2 + Fase 3): autentikasi, kategori, transaksi, periode anggaran fleksibel, alokasi per kategori, rekomendasi AI dengan validasi server dan fallback deterministik, persetujuan/aktivasi/penyelesaian, riwayat revisi, ringkasan pemantauan server-side, grafik pemantauan Recharts di halaman monitor (alokasi, rencana vs aktual, tren pengeluaran, utilisasi), dan panel anggaran aktif di dashboard.
- **Usulan/Direncanakan** — kebutuhan produk yang belum diimplementasikan: grafik tren bulanan/agregasi dashboard lintas periode, ekspor laporan CSV/PDF, verifikasi email/reset kata sandi, manajemen sesi perangkat, dan ubah profil (ditandai eksplisit, tidak pernah digambar sebagai komponen yang sudah ada).

Diagram C4 aktual: [system-context.md](./system-context.md), [container-architecture.md](./container-architecture.md), [component-architecture.md](./component-architecture.md).

## Keputusan Arsitektur

Keputusan penting dicatat sebagai ADR di [decisions/](./decisions/README.md):

- ADR-0002 — meratakan gitlink menjadi folder biasa dalam satu repo.
- ADR-0003 — autentikasi Sanctum melalui BFF Next.js dengan cookie `HttpOnly`; Fase 2 dan Fase 3 mengikuti pola BFF yang sama.
- ADR-0004 — siklus hidup periode anggaran, alokasi, rekomendasi deterministik (fallback), revisi, dan pemantauan berbasis tanggal transaksi dengan uang integer sen.
- ADR-0005 — rekomendasi anggaran berbasis AI (OpenAI-compatible) dengan validasi server dan fallback deterministik.

Detail status per fitur: [../project/status.md](../project/status.md).
