# C4 Level 2 — Container Architecture

```mermaid
flowchart LR
    User[Pengguna / Browser]
    subgraph Frontend["finance-frontend — Next.js 16.5.3 (App Router)"]
        UI[React 19 UI<br/>/login, /register, /dashboard, /categories,<br/>/transactions, /profile, /budget-periods,<br/>/budget-periods/[id], /budget-periods/[id]/monitor<br/>AuthProvider + Axios]
        BFF[Route Handlers BFF<br/>/api/auth/*, /api/categories*, /api/transactions*,<br/>/api/budget-periods/**<br/>cookie HttpOnly finance_session]
        Proxy[proxy.ts<br/>cek cookie untuk halaman terproteksi]
        UI -->|"same-origin fetch/XHR"| BFF
        Proxy -.->|"gate halaman terproteksi"| UI
    end
    subgraph Backend["finance-backend — Laravel 13.17 / PHP 8.3"]
        API[REST API 29 operasi<br/>routes/api.php<br/>Sanctum Bearer + throttle login/register/finance<br/>Service anggaran + Money integer sen]
    end
    DB[(MySQL finance_db<br/>14 tabel)]
    User -->|"HTTP :3000"| UI
    BFF -->|"HTTP + JSON + Authorization: Bearer<br/>(server-ke-server, API_BASE_URL)"| API
    API -->|"Eloquent ORM"| DB
```

## Penjelasan Container

| Container | Teknologi | Port | Tanggung jawab |
|---|---|---|---|
| Frontend | Next.js 16.5.3, React 19.3.1, TypeScript ^5, Tailwind 4.3.3, Axios, Lucide React | 3000 | UI Neo-Brutalism berbahasa Indonesia (shell/navigasi bersama, form auth, kategori, transaksi dengan filter URL, profil read-only, daftar/detail/monitor periode anggaran), state sesi, panel anggaran aktif di dashboard, BFF `/api/auth/*`, `/api/categories*`, `/api/transactions*`, `/api/budget-periods/**`. |
| Backend | Laravel ^13.17, PHP ^8.3, Sanctum ^4.0 | 8000 | API JSON, autentikasi token, validasi Form Request, rate limit, isolasi data per pengguna, CRUD kategori/transaksi, siklus hidup periode anggaran, alokasi & revisi, rekomendasi AI dengan fallback deterministik, ringkasan pemantauan harian berbasis integer sen. |
| Database | MySQL (target proyek, `finance_db`) / SQLite (default template) | 3306 | Persistensi 14 tabel: 9 tabel bawaan Laravel, `categories`, `transactions`, `budget_periods`, `budgets`, `budget_revisions`. Koneksi diatur `DB_CONNECTION` di `.env`. |

Token Sanctum hanya berpindah antara BFF dan backend. Browser tidak pernah memanggil `:8000` secara langsung dan tidak pernah menerima token di body/JavaScript. `recharts` dipakai untuk grafik pemantauan per periode di `/budget-periods/[id]/monitor`; grafik tren bulanan lintas periode di dashboard dan ekspor laporan belum diimplementasikan.
