# Alur Data (Data Flow)

## Alur Aktual — Autentikasi (Fase 1)

```mermaid
flowchart LR
    Browser[Browser<br/>form React]
    BFF["Next.js BFF<br/>/api/auth/*"]
    Cookie["Cookie finance_session<br/>HttpOnly; SameSite=Lax"]
    API["Laravel API<br/>/api/login, /api/register,<br/>/api/logout, /api/user"]
    DB[(MySQL<br/>users + personal_access_tokens)]

    Browser -->|"POST JSON same-origin"| BFF
    BFF -->|"Bearer / kredensial"| API
    API -->|"Hash::check / createToken / delete token"| DB
    API -->|"envelope JSON"| BFF
    BFF -->|"Set-Cookie / hapus cookie"| Cookie
    Cookie -->|"otomatis saat request"| BFF
    BFF -->|"data user tanpa token"| Browser
```

- Browser hanya berkomunikasi dengan origin Next.js (`:3000`). Axios memanggil `/api/auth/*`.
- BFF membaca `API_BASE_URL` (server-side env) dan memanggil Laravel di `:8000`.
- Saat halaman dimuat, `AuthProvider` memanggil `/api/auth/me`; route ini meneruskan token cookie ke `GET /api/user`. Bila `401`, cookie dihapus dan pengguna dianggap belum login.
- Server Component `/dashboard` memanggil `getCurrentUser()` → `GET /api/user` secara server-side (tanpa melewati BFF HTTP) untuk memvalidasi sesi sebelum merender halaman.

## Alur Aktual — Kategori & Transaksi (Fase 2)

Browser tetap hanya berbicara ke origin Next.js; token Sanctum diambil BFF dari cookie `HttpOnly` dan dikirim server-ke-server sebagai Bearer Token:

```mermaid
flowchart LR
    Browser["Browser<br/>/categories, /transactions"]
    BFF["Next.js BFF<br/>/api/categories*, /api/transactions*<br/>+ origin check & sanitasi"]
    Cookie["Cookie finance_session<br/>HttpOnly; SameSite=Lax"]
    API["Laravel API<br/>CategoryController /<br/>TransactionController"]
    MW["auth:sanctum + throttle:finance"]
    DB[(MySQL<br/>categories + transactions)]

    Browser -->|"fetch JSON same-origin"| BFF
    Cookie -->|"token server-side"| BFF
    BFF -->|"Bearer + query/body tersaring"| MW
    MW --> API
    API -->|"query lewat user()->categories()/transactions()"| DB
    DB -->|"Resource JSON"| API
    API -->|"envelope JSON"| BFF
    BFF -->|"JSON tanpa kunci sensitif; hapus cookie bila 401"| Browser
```

- Server Component `/categories` dan `/transactions` memvalidasi sesi lewat `getCurrentUser()` lalu merender `ProtectedContent`/`AppShell`.
- Filter transaksi di URL (`search`, `type`, `category_id`, `month`, `start_date`, `end_date`, `sort_by`, `sort_direction`, `page`) diteruskan BFF apa adanya ke backend (`request.nextUrl.search`).
- Mutasi (`POST`/`PUT`/`DELETE`) dari origin asing ditolak BFF dengan `403 FORBIDDEN` sebelum mencapai Laravel.
- Backend membatasi setiap query ke `user_id` pemilik token; resource milik pengguna lain menghasilkan `404 NOT_FOUND` generik.

## Alur Aktual — Anggaran & Pemantauan (Fase 3)

```mermaid
flowchart LR
    Browser["Browser<br/>/budget-periods, /budget-periods/[id],<br/>/budget-periods/[id]/monitor, /dashboard"]
    BFF["Next.js BFF<br/>/api/budget-periods/** (10 route)<br/>cookie, origin check, sanitasi, ID check"]
    Ctrl["Budget*Controller<br/>auth:sanctum + throttle:finance"]
    Req["Form Requests<br/>validasi + kepemilikan"]
    Svc["Services\\Budget\\*<br/>Period / Allocation / Recommendation / Monitoring<br/>+ Money (integer sen)"]
    DB[(MySQL<br/>budget_periods, budgets,<br/>budget_revisions, transactions, categories)]

    Browser -->|"JSON same-origin + cookie HttpOnly"| BFF
    BFF -->|"Bearer server-side + query/body tersaring"| Ctrl
    Ctrl --> Req
    Ctrl --> Svc
    Svc -->|"query lewat relasi pengguna"| DB
    Svc -->|"model / array ringkasan"| Ctrl
    Ctrl -->|"Resource JSON / envelope"| BFF
    BFF -->|"JSON tanpa kunci sensitif; 401 hapus cookie"| Browser
```

Aturan alur yang berlaku:

- **Periode**: `draft` dibuat/diubah/dihapus lewat `/api/budget-periods`; rentang tanggal inklusif tidak boleh tumpang tindih per pengguna. `approve` hanya untuk draf dengan ≥1 alokasi dan total ≤ dana awal; `activate` memerlukan persetujuan dan tidak ada periode aktif lain; `complete` mengubah periode aktif menjadi `completed` (read-only). Hanya draf yang dapat dihapus, dan ditolak bila ada transaksi pengguna pada rentang tanggalnya.
- **Alokasi & revisi**: `GET/POST /budget-periods/{id}/budgets`, `PUT/DELETE /budget-periods/{id}/budgets/{budgetId}` hanya menerima kategori pengeluaran milik pengguna, unik per periode, total ≤ `initial_amount`, dan `alert_threshold` 1–100. Perubahan draf menghapus `approved_at`; perubahan pada periode aktif mencatat `budget_revisions` (created/updated/deleted) dengan snapshot nama kategori.
- **Rekomendasi**: `POST /budget-periods/{id}/recommendations` khusus draf dan tidak menyimpan data. Bila provider AI OpenAI-compatible dikonfigurasi (`AI_*`), backend mengirim konteks agregat, memvalidasi output AI, menskalakan bila total melebihi dana awal, dan mengembalikan `data_source: ai`. Bila AI nonaktif/gagal/tidak valid, fallback deterministik memakai rata-rata pengeluaran pada hingga 3 periode `completed` sebelum periode mulai atau estimasi setara; kategori prioritas ×2; pembagian integer sen dengan largest-remainder.
- **Pemantauan**: `GET /budget-periods/{id}/summary` membaca transaksi pengguna dengan `date` inklusif dalam rentang periode (transaksi di luar rentang diabaikan). `available_funds = initial_amount + actual_income`, `remaining_funds = available_funds - total_actual_expenses`, `unallocated_funds = available_funds - total_planned_expenses`. Batas belanja harian dihitung server dari `remaining_days`, `remaining_funds`, dan dana yang masih tersedia setelah memperhitungkan sisa rencana; status harian `available|deficit|no_funds|period_ended`, status kategori `safe|near_limit|exceeded|unallocated`. Respons yang sama memuat `daily_spending[]` (satu entri per tanggal periode berisi `amount` harian dan `cumulative_amount`, hanya transaksi pengeluaran pengguna di dalam rentang) yang menjadi sumber grafik tren di halaman monitor.
- **Grafik pemantauan**: `/budget-periods/[id]/monitor` menurunkan data grafik di klien dari `/summary` (`lib/finance/budget-charts.ts`) untuk donut alokasi dana (rencana per kategori + `unallocated_funds`), rencana vs aktual per kategori, tren pengeluaran harian/kumulatif dari `daily_spending`, dan utilisasi per kategori dengan status server. Klien tidak menghitung ulang saldo/status; nilai grafik memakai integer sen dan hanya pembulatan tampilan yang dilakukan di klien.
- **Panel dashboard**: `/dashboard` memanggil `/api/budget-periods?status=active` (maks 1 periode) lalu `/api/budget-periods/{id}/summary` untuk menampilkan ringkasan periode aktif; bukan agregasi lintas periode.
- **Isolasi**: seluruh controller memakai relasi `$request->user()->budgetPeriods()` atau periode yang sudah diverifikasi kepemilikannya; resource pengguna lain → `404 NOT_FOUND` generik. Detail keputusan: [decisions/ADR-0004-budget-lifecycle-and-monitoring.md](./decisions/ADR-0004-budget-lifecycle-and-monitoring.md) dan [decisions/ADR-0005-ai-budget-recommendations.md](./decisions/ADR-0005-ai-budget-recommendations.md).

## Alur yang Direncanakan (Belum Diimplementasikan)

Agregasi saldo total lintas periode, grafik tren bulanan lintas periode di dashboard, notifikasi terjadwal, dan ekspor laporan CSV/PDF belum memiliki endpoint maupun halaman, sehingga tidak digambar sebagai diagram alur aktual. Perlu dicatat: `recharts` sudah dipakai untuk grafik pemantauan per periode di `/budget-periods/[id]/monitor`. Status: [../project/roadmap.md](../project/roadmap.md).
