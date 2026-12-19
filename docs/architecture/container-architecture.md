# C4 Level 2 — Container Architecture

```mermaid
flowchart LR
    User[Pengguna / Browser]
    subgraph Frontend["finance-frontend — Next.js 16.5.3 (App Router)"]
        SPA[React 19.3.1<br/>app/page.tsx, app/layout.tsx<br/>Tailwind CSS 4.3.3]
    end
    subgraph Backend["finance-backend — Laravel 13.17 / PHP 8.3"]
        API[REST API<br/>routes/api.php<br/>Sanctum Bearer Auth]
    end
    DB[(MySQL<br/>finance_db<br/>atau SQLite saat development)]
    User -->|"HTTP :3000"| SPA
    SPA -.->|"REST + JSON + Authorization: Bearer<br/>(belum ada kode pemanggil di frontend)"| API
    API -->|"Eloquent ORM"| DB
```

## Penjelasan Container

| Container | Teknologi | Port | Tanggung jawab |
|---|---|---|---|
| Frontend | Next.js 16.5.3, React 19.3.1, TypeScript ^5, Tailwind 4.3.3 | 3000 | UI & navigasi. Saat ini hanya landing bawaan. |
| Backend | Laravel ^13.17, PHP ^8.3, Sanctum ^4.0 | 8000 | API JSON, autentikasi token, akses data. |
| Database | MySQL (target) / SQLite (default template) | 3306 | Persistensi. Koneksi diatur `DB_CONNECTION` di `.env`. |

Library frontend `axios`, `lucide-react`, dan `recharts` terpasang di `package.json` tetapi **belum diimpor di source mana pun** — garis putus-putus di atas menandakan jalur komunikasi yang direncanakan, bukan yang sudah berjalan dari frontend.
