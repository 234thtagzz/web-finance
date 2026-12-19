# Panduan Frontend (Next.js)

## Stack Aktual

| Item | Nilai | Sumber |
|---|---|---|
| Framework | Next.js 16.5.3 (App Router), React 19.3.1 | `finance-frontend/package.json` |
| Bahasa | TypeScript ^5, strict mode, alias `@/*` | `tsconfig.json` |
| Styling | Tailwind CSS 4.3.3 (`@import "tailwindcss"`) | `app/globals.css`, `@tailwindcss/turbopack` di `next.config.ts` |
| HTTP klien | Axios (terpasang, belum dipakai) | `package.json` |
| Ikon | Lucide React (terpasang, belum dipakai) | `package.json` |
| Grafik | Recharts (terpasang, belum dipakai) | `package.json` |
| Skrip | `dev`, `build`, `start`, `lint` | `package.json` |

## Struktur Direktori Aktual

```text
finance-frontend/
├── app/
│   ├── layout.tsx      # Root layout: font Geist, metadata bawaan, globals.css
│   ├── page.tsx        # Halaman landing bawaan Next.js
│   ├── globals.css     # Tailwind v4 import + CSS variables + dark mode media query
│   └── favicon.ico
├── public/             # SVG bawaan (next.svg, vercel.svg, dst.)
├── next.config.ts      # Turbopack CSS rule, cacheComponents, partialPrefetching
├── tsconfig.json
└── eslint.config.mjs   # eslint-config-next (core-web-vitals + typescript)
```

Belum ada direktori `components/`, `hooks/`, `services/`, `lib/`, `types/`, `app/api/`, `app/(auth)/`, `app/dashboard/`, `app/categories/`, `app/transactions/`, `app/profile/`. Library `axios`, `lucide-react`, dan `recharts` terpasang di `package.json` tetapi belum diimpor di source mana pun.

## Design System (Neo-Brutalism) — Rencana

Belum ada design system kustom yang diimplementasikan. Saat membangun fitur frontend, desain harus mengikuti kebijakan Neo-Brutalism dari `AGENTS.md`:

- Border tebal hitam, hard offset shadow, kontras tinggi.
- Tipografi ekspresif, spacing sengaja, komponen interaktif yang mencolok.
- Layout responsif, kontras warna yang dapat diakses, navigasi keyboard.
- Tidak ada glassmorphism, gradient acak, atau card generik berulang tanpa tujuan.

## Menjalankan

Dari `finance-frontend/`:

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build production
npm run start    # jalankan hasil build
npm run lint     # ESLint
```

Detail kriteria review & dokumentasi: [../../CONTRIBUTING.md](../../CONTRIBUTING.md) dan [coding-standards.md](./coding-standards.md).
