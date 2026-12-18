# C4 Level 2 — Container Architecture

```mermaid
flowchart LR
    User[Pengguna / Browser]
    subgraph Frontend["finance-frontend — Next.js 16.5.3 (App Router)"]
        UI[React 19 UI<br/>/login, /register, /dashboard<br/>AuthProvider + Axios]
        BFF[Route Handlers BFF<br/>/api/auth/login, register, me, logout<br/>cookie HttpOnly finance_session]
        Proxy[proxy.ts<br/>cek cookie /dashboard]
        UI -->|"same-origin fetch/XHR"| BFF
        Proxy -.->|"gate /dashboard"| UI
    end
    subgraph Backend["finance-backend — Laravel 13.17 / PHP 8.3"]
        API[REST API<br/>routes/api.php<br/>Sanctum Bearer + throttle]
    end
    DB[(MySQL<br/>finance_db)]
    User -->|"HTTP :3000"| UI
    BFF -->|"HTTP + JSON + Authorization: Bearer<br/>(server-ke-server, API_BASE_URL)"| API
    API -->|"Eloquent ORM"| DB
```

## Penjelasan Container

| Container | Teknologi | Port | Tanggung jawab |
|---|---|---|---|
| Frontend | Next.js 16.5.3, React 19.3.1, TypeScript ^5, Tailwind 4.3.3, Axios, Lucide React | 3000 | UI Neo-Brutalism berbahasa Indonesia, state sesi, BFF `/api/auth/*`. Halaman `/dashboard` menampilkan profil + kerangka fitur; ringkasan keuangan belum ada. |
| Backend | Laravel ^13.17, PHP ^8.3, Sanctum ^4.0 | 8000 | API JSON, autentikasi token, validasi, rate limit, akses data. |
| Database | MySQL (target proyek) / SQLite (default template) | 3306 | Persistensi. Koneksi diatur `DB_CONNECTION` di `.env`. |

Token Sanctum hanya berpindah antara BFF dan backend. Browser tidak pernah memanggil `:8000` secara langsung dan tidak pernah menerima token di body/JavaScript. `recharts` masih terpasang tetapi belum dipakai; jangan menganggapnya sebagai fitur yang berjalan.
