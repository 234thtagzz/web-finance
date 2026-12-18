# Panduan Frontend (Next.js)

## Stack Aktual

| Item | Nilai | Sumber |
|---|---|---|
| Framework | Next.js 16.5.3 (App Router), React 19.3.1 | `finance-frontend/package.json` |
| Bahasa | TypeScript ^5, strict mode, alias `@/*` | `tsconfig.json` |
| Styling | Tailwind CSS 4.3.3 (`@import "tailwindcss"`) | `app/globals.css`, `@tailwindcss/turbopack` di `next.config.ts` |
| Skrip | `dev`, `build`, `start`, `lint` | `package.json` |

## Struktur Direktori Aktual

```text
finance-frontend/
├── app/
│   ├── layout.tsx    # Root layout: font Geist, metadata bawaan, globals.css
│   ├── page.tsx      # Landing page bawaan Next.js (belum halaman produk)
│   ├── globals.css   # Import Tailwind + CSS variables + dark mode media query
│   └── favicon.ico
├── public/           # SVG bawaan (next.svg, vercel.svg, dst.)
├── next.config.ts    # Turbopack CSS rule, cacheComponents, partialPrefetching
├── tsconfig.json
└── eslint.config.mjs # eslint-config-next (core-web-vitals + typescript)
```

Belum ada direktori `components/`, `hooks/`, `services/`, atau `lib/`. Library `axios` (^1.22.0), `lucide-react` (^1.94.0), dan `recharts` (^3.11.3) terpasang tetapi belum diimpor di source mana pun — anggap sebagai dependensi siap pakai, bukan fitur yang berjalan.

## Menjalankan

Dari `finance-frontend/`:

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build production
npm run lint     # ESLint
```

## Konvensi Bila Fitur Dibangun (Usulan Terbuka)

- Taruh service API di satu modul (`lib/api.ts`) dengan satu instance Axios yang membaca `NEXT_PUBLIC_API_URL` dan menyisipkan `Authorization: Bearer <token>` lewat interceptor — jangan membuat instance per halaman.
- Komponen presentasi di `components/`, hook data di `hooks/`; halaman cukup mengorkestrasi.
- Semua konvensi di atas adalah rekomendasi untuk pekerjaan mendatang, bukan pola yang sudah ada.

Detail kriteria review &amp; dokumentasi: [../../CONTRIBUTING.md](../../CONTRIBUTING.md) dan [coding-standards.md](./coding-standards.md).
