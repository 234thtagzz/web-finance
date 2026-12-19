# Panduan Frontend (Next.js)

## Stack Aktual

| Item | Nilai | Sumber |
|---|---|---|
| Framework | Next.js 16.5.3 (App Router), React 19.3.1 | `finance-frontend/package.json` |
| Bahasa | TypeScript ^5, strict mode, alias `@/*` | `tsconfig.json` |
| Styling | Tailwind CSS 4.3.3 (`@import "tailwindcss"`) + design tokens Neo-Brutalism | `app/globals.css`, `@tailwindcss/turbopack` di `next.config.ts` |
| HTTP klien | Axios (`lib/api/client.ts`, same-origin BFF) | `package.json` |
| Ikon | `lucide-react` | `components/**` |
| Grafik | `recharts` ^3.11.3 — grafik pemantauan di `/budget-periods/[id]/monitor` | `package.json`, `components/budget-periods/charts/*` |
| Skrip | `dev`, `build`, `start`, `lint`, `typecheck`, `test` | `package.json` |

## Struktur Direktori Aktual

```text
finance-frontend/
├── app/
│   ├── layout.tsx              # Root layout: font Space Grotesk + Inter, metadata Uangku, AuthProvider
│   ├── page.tsx                # Redirect klien ke /dashboard atau /login sesuai status sesi
│   ├── globals.css             # Tailwind v4 + token warna/shadow + komponen neo-*
│   ├── (auth)/                 # layout, login/page.tsx, register/page.tsx
│   ├── dashboard/page.tsx      # DashboardOverview + ActiveBudgetPanel (Suspense + getCurrentUser)
│   ├── categories/page.tsx     # ProtectedContent -> AppShell -> CategoriesView
│   ├── transactions/page.tsx   # ProtectedContent -> AppShell -> TransactionsView
│   ├── profile/page.tsx        # Profil read-only pengguna login
│   ├── budget-periods/
│   │   ├── page.tsx            # Daftar periode, filter status, buat/ubah/hapus draf
│   │   └── [id]/
│   │       ├── page.tsx        # Detail periode: status, alokasi, rekomendasi, revisi
│   │       └── monitor/page.tsx # Pemantauan: ringkasan, grafik Recharts, batas harian, kategori, peringatan
│   └── api/
│       ├── auth/{login,register,me,logout}/route.ts     # BFF auth
│       ├── categories/route.ts, categories/[id]/route.ts
│       ├── transactions/route.ts, transactions/[id]/route.ts
│       └── budget-periods/route.ts, budget-periods/[id]/route.ts,
│           budget-periods/[id]/{approve,activate,complete}/route.ts,
│           budget-periods/[id]/{recommendations,summary,revisions}/route.ts,
│           budget-periods/[id]/budgets/route.ts,
│           budget-periods/[id]/budgets/[budgetId]/route.ts   # total 10 route BFF anggaran
├── components/
│   ├── auth/                   # auth-provider, auth-layout, login-form, register-form
│   ├── layout/                 # app-shell, app-nav, protected-content, brand-mark, logout-button, skeleton, unavailable
│   ├── categories/             # categories-view, category-form-dialog
│   ├── transactions/           # transactions-view, transaction-filters, transaction-list, transaction-form-dialog
│   ├── profile/                # profile-view, profile-card
│   ├── dashboard/              # dashboard-overview, active-budget-panel
│   ├── budget-periods/         # budget-periods-view, budget-period-form-dialog, status-chips,
│   │                           # budget-period-detail-view, budget-allocation-form-dialog,
│   │                           # budget-recommendation-dialog, budget-monitor-view
│   │   └── charts/             # chart-card, chart-tooltip, chart-legend, chart-data-table,
│   │                           # chart-empty-state, chart-theme, budget-{allocation,planned-vs-actual,
│   │                           # spending-trend,utilization}-chart
│   └── ui/                     # text-field, password-field, select-field, form-alert, feedback-banner, neo-dialog, confirm-dialog (tone danger/primary), loading-screen
├── hooks/                      # use-categories, use-transactions, use-budget-periods, use-budget-period, use-budget-summary, use-active-budget-summary
├── lib/
│   ├── api/                    # client (Axios), auth, server (fetch Laravel), request, finance-proxy, categories, transactions, budget-periods
│   ├── auth/                   # session, server, response, validation, cookie-options, origin, constants, bff
│   ├── finance/                # format, validation, transaction-query, categories, payload, budget, budget-charts
│   └── utils/                  # errors, user
├── types/                      # auth.ts, finance.ts (termasuk tipe BudgetPeriod/Budget/BudgetSummary)
├── proxy.ts                    # Cek cookie optimistis untuk halaman terproteksi
├── tests/                      # 9 berkas *.test.mjs (Node built-in test runner)
├── next.config.ts              # cacheComponents, partialPrefetching, rule CSS Turbopack
└── .env.example                # API_BASE_URL (server-side)
```

## Design System (Neo-Brutalism)

Aturan visual utama ada di `app/globals.css` dan wajib dipakai konsisten di semua halaman:

- Palet: kuning `#FDE047` (primary), latar hangat `#FFFDF5`, tinta hitam `#171717`, aksen hijau/biru/pink, merah `#B91C1C` untuk error.
- Border tebal 2–3px hitam, hard offset shadow (`--shadow-neo-sm`, `--shadow-neo`, `--shadow-neo-lg`), radius kecil 4–10px.
- Tipografi: Space Grotesk untuk heading/display, Inter untuk body (dimuat lewat `next/font/google`).
- Kelas utilitas komponen: `.neo-card`, `.neo-btn`, `.neo-input`, `.neo-label`, `.neo-chip`, `.neo-link`, `.neo-grid-bg`.
- Navigasi/shell bersama: `AppShell`, `AppNav` (Dashboard, Transaksi, Kategori, Anggaran, Profil), `ProtectedContent` dipakai semua halaman terproteksi agar identitas konsisten.
- Dialog (`NeoDialog`, `ConfirmDialog`) dan banner (`FeedbackBanner`) memakai fokus/aria yang sama di seluruh halaman; aksi destruktif memakai konfirmasi (`tone="danger"`).
- Semua teks UI berbahasa Indonesia; status anggaran memakai label Indonesia; hormati `prefers-reduced-motion`.
- Halaman anggaran memakai state loading/error/empty yang eksplisit dan dapat diakses (tombol coba lagi, pesan error server, konfirmasi untuk aksi status/hapus).

## Konvensi Kode

- Halaman baru di `app/` (route group untuk layout berbeda); komponen presentasi di `components/`, logika API di `lib/`.
- Jangan memanggil backend Laravel langsung dari komponen klien. Tambahkan route handler BFF di `app/api/**` yang membaca token dari cookie `HttpOnly`, memakai `lib/api/finance-proxy.ts` (token server-side, cek origin mutasi, sanitasi payload/respons, hapus cookie saat `401`), dan `readOptionalJsonObject` untuk aksi tanpa body.
- Axios bersama ada di `lib/api/client.ts` (`baseURL: "/api"`, `withCredentials: true`); interceptor `401` memancarkan event `auth:unauthorized`.
- Sesi hanya dari `/api/auth/me`; jangan menyimpan token di `localStorage`/state JavaScript.
- State filter transaksi disimpan di URL (`lib/finance/transaction-query.ts`); jangan menduplikasi state filter di React yang bisa desync. Hindari `setState` di dalam effect (aturan ESLint React 19 `react-hooks/set-state-in-effect`); gunakan remount via `key`.
- Logika murni (format, validasi, query URL, payload, validasi/format anggaran, transformasi grafik) diletakkan di `lib/finance/*` tanpa impor alias `@/` atau Next agar dapat diuji Node test runner. `lib/finance/budget.ts` sengaja self-contained; `lib/finance/budget-charts.ts` mengimpor helper dari `budget.ts` memakai ekstensi `.ts` eksplisit (didukung `allowImportingTsExtensions` di `tsconfig.json`) agar Node type stripping dapat meresolvenya.
- Status, peringatan, dan batas belanja harian anggaran adalah **server-authoritative** — jangan menghitung ulang status atau nominal di klien; tampilkan nilai dari `/summary`.
- Rekomendasi anggaran tidak boleh disimpan otomatis; pengguna harus meninjau/mengedit dan menerapkan sendiri lewat endpoint alokasi. Sumber data dapat berupa `ai` (dengan `summary` analisis AI) atau fallback `historical|estimate` (`summary: null`).
- Konteks ke provider AI dibangun **hanya di backend Laravel** dari data agregat; frontend tidak pernah memanggil provider AI atau mengetahui kredensial `AI_*`.
- `cacheComponents` + `partialPrefetching` aktif di `next.config.ts`: pemakaian `cookies()` atau fetch dinamis di Server Component harus berada di dalam `<Suspense>` (lihat halaman dashboard/keuangan).
- Next.js 16 memakai `proxy.ts` (bukan `middleware.ts`).

## Menjalankan

Dari `finance-frontend/`:

```bash
npm install
cp .env.example .env.local   # sesuaikan API_BASE_URL bila perlu
npm run dev      # http://localhost:3000
npm run build    # build production
npm run start    # jalankan hasil build
npm run lint     # ESLint
npm run typecheck
npm test         # Node test runner (tests/*.test.mjs) — 64 test
```

Backend Laravel harus berjalan di `API_BASE_URL` (default `http://127.0.0.1:8000/api`).

Detail kriteria review & dokumentasi: [../../CONTRIBUTING.md](../../CONTRIBUTING.md) dan [coding-standards.md](./coding-standards.md).
