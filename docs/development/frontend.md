# Panduan Frontend (Next.js)

## Stack Aktual

| Item | Nilai | Sumber |
|---|---|---|
| Framework | Next.js 16.5.3 (App Router), React 19.3.1 | `finance-frontend/package.json` |
| Bahasa | TypeScript ^5, strict mode, alias `@/*` | `tsconfig.json` |
| Styling | Tailwind CSS 4.3.3 (`@import "tailwindcss"`) + design tokens Neo-Brutalism | `app/globals.css`, `@tailwindcss/turbopack` di `next.config.ts` |
| HTTP klien | Axios (`lib/api/client.ts`, same-origin `/api/auth/*`) | `package.json` |
| Ikon | `lucide-react` | `components/**` |
| Grafik | `recharts` terpasang, **belum dipakai** | `package.json` |
| Skrip | `dev`, `build`, `start`, `lint`, `typecheck`, `test` | `package.json` |

## Struktur Direktori Aktual

```text
finance-frontend/
├── app/
│   ├── layout.tsx              # Root layout: font Space Grotesk + Inter, metadata Uangku, AuthProvider
│   ├── page.tsx                # Redirect klien ke /dashboard atau /login sesuai status sesi
│   ├── globals.css             # Tailwind v4 + token warna/shadow/radius + komponen neo-*
│   ├── (auth)/
│   │   ├── layout.tsx          # Pengguna terautentikasi dialihkan ke /dashboard
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── dashboard/page.tsx      # Server Component terproteksi (Suspense + getCurrentUser)
│   └── api/auth/
│       ├── login/route.ts      # BFF POST login  -> set cookie HttpOnly
│       ├── register/route.ts   # BFF POST register -> set cookie HttpOnly
│       ├── me/route.ts         # BFF GET profil; hapus cookie bila 401
│       └── logout/route.ts     # BFF POST logout; selalu hapus cookie
├── components/
│   ├── auth/                   # auth-provider, auth-layout, login-form, register-form
│   ├── layout/                 # brand-mark, dashboard-shell, logout-button, skeleton, unavailable
│   └── ui/                     # text-field, password-field, form-alert, loading-screen
├── lib/
│   ├── api/                    # client (Axios), auth, server (fetch Laravel), request
│   ├── auth/                   # session, server, response, validation, cookie-options, origin, constants, bff
│   └── utils/errors.ts         # Normalisasi error API untuk form
├── types/auth.ts               # Tipe User, payload, respons, error
├── proxy.ts                    # Cek cookie optimistis untuk /dashboard
├── tests/                      # *.test.mjs (Node built-in test runner)
├── next.config.ts              # cacheComponents, partialPrefetching, rule CSS Turbopack
└── .env.example                # API_BASE_URL (server-side)
```

## Design System (Neo-Brutalism)

Aturan visual utama ada di `app/globals.css` dan wajib dipakai konsisten di semua halaman:

- Palet: kuning `#FDE047` (primary), latar hangat `#FFFDF5`, tinta hitam `#171717`, aksen hijau/biru/pink, merah `#B91C1C` untuk error.
- Border tebal 2–3px hitam, hard offset shadow (`--shadow-neo-sm`, `--shadow-neo`, `--shadow-neo-lg`), radius kecil 4–10px.
- Tipografi: Space Grotesk untuk heading/display, Inter untuk body (dimuat lewat `next/font/google`).
- Kelas utilitas komponen: `.neo-card`, `.neo-btn`, `.neo-input`, `.neo-label`, `.neo-chip`, `.neo-link`, `.neo-grid-bg`.
- Semua teks UI berbahasa Indonesia; hormati `prefers-reduced-motion`.

## Konvensi Kode

- Halaman baru di `app/` (route group untuk layout berbeda); komponen presentasi di `components/`, logika API di `lib/`.
- Jangan memanggil backend Laravel langsung dari komponen klien. Tambahkan route handler BFF di `app/api/**` yang membaca token dari cookie `HttpOnly` dan memanggil Laravel via `lib/api/server.ts` (`API_BASE_URL`).
- Axios bersama ada di `lib/api/client.ts` (`baseURL: "/api"`, `withCredentials: true`); interceptor `401` memancarkan event `auth:unauthorized`.
- Sesi hanya dari `/api/auth/me`; jangan menyimpan token di `localStorage`/state JavaScript.
- `cacheComponents` + `partialPrefetching` aktif di `next.config.ts`: pemakaian `cookies()` atau fetch dinamis di Server Component harus berada di dalam `<Suspense>` (lihat `app/dashboard/page.tsx`).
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
npm test         # Node test runner (tests/*.test.mjs)
```

Backend Laravel harus berjalan di `API_BASE_URL` (default `http://127.0.0.1:8000/api`).

Detail kriteria review &amp; dokumentasi: [../../CONTRIBUTING.md](../../CONTRIBUTING.md) dan [coding-standards.md](./coding-standards.md).
