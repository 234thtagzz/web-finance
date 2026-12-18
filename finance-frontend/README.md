# Uangku — Frontend (Next.js)

Frontend Personal Finance Management: Next.js 16.5.3 App Router, React 19.3.1, TypeScript strict, Tailwind CSS 4, desain Neo-Brutalism berbahasa Indonesia.

## Menjalankan

```bash
npm install
cp .env.example .env.local   # API_BASE_URL=http://127.0.0.1:8000/api
npm run dev                  # http://localhost:3000
```

Backend Laravel harus berjalan di `API_BASE_URL` (default `http://127.0.0.1:8000/api`).

## Skrip

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Build &amp; menjalankan production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit test Node (`tests/*.test.mjs`, butuh Node 22.18+) |

## Arsitektur Singkat

- `app/(auth)/login`, `app/(auth)/register` — halaman autentikasi.
- `app/dashboard/page.tsx` — halaman terproteksi (Server Component + `proxy.ts`), menampilkan profil pengguna dan roadmap fitur; belum ada data keuangan.
- `app/api/auth/{login,register,me,logout}/route.ts` — BFF same-origin yang memanggil Laravel dan menyimpan token Sanctum di cookie `HttpOnly` `finance_session`. Browser tidak pernah menerima token.
- `components/`, `lib/`, `types/` — komponen UI, klien Axios/fetch server, validasi, helper cookie/auth.

Dokumentasi lengkap proyek: [../docs/development/frontend.md](../docs/development/frontend.md) dan [../docs/project/status.md](../docs/project/status.md).
