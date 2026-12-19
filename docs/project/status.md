# Status Proyek

Satu-satunya sumber kebenaran status implementasi. Diperbarui berdasarkan inspeksi source code (manifest, route, model, migration, direktori `app/` dan `finance-frontend/`). Terakhir diverifikasi: 20 Desember 2026 (test backend 108 test/1044 assertion, test frontend 64 test).

## Ringkasan

| Area | Status |
|---|---|
| Fondasi monorepo & Git | Selesai — `finance-frontend/` (Next.js) & `finance-backend/` (Laravel) dalam satu repo |
| Autentikasi (Fase 1) | **Terimplementasi** — register, login, logout, profil, token Sanctum kedaluwarsa, rate limit, cookie HttpOnly via BFF |
| Kategori (Fase 2) | **Terimplementasi** — model/migration/CRUD API + isolasi pengguna + BFF + halaman `/categories` |
| Transaksi (Fase 2) | **Terimplementasi** — model/migration/CRUD API + filter/urut/paginasi + isolasi pengguna + BFF + halaman `/transactions` |
| Profil | **Terimplementasi** — halaman `/profile` read-only dari `/api/user` |
| Anggaran (Fase 3) | **Terimplementasi** — periode anggaran (`draft`/`active`/`completed`), alokasi manual per kategori, rekomendasi berbasis AI dengan validasi server dan fallback deterministik, persetujuan/aktivasi, riwayat revisi, ringkasan & pemantauan harian, grafik pemantauan Recharts (alokasi, rencana vs aktual, tren pengeluaran, utilisasi), BFF, halaman `/budget-periods`, `/budget-periods/[id]`, `/budget-periods/[id]/monitor` |
| Dashboard | **Kerangka terproteksi + panel anggaran aktif nyata**; ringkasan saldo/grafik tren bulanan lintas periode dan ekspor laporan **belum ada** |

## Detail per Area

### Frontend (`finance-frontend/`)

| Item | Status | Bukti |
|---|---|---|
| Next.js 16.5.3 App Router, React 19.3.1, TS strict, Tailwind v4 | Ada | `package.json`, `tsconfig.json`, `next.config.ts` |
| Root layout, font Space Grotesk + Inter, `AuthProvider` | Ada | `app/layout.tsx`, `app/globals.css`, `components/auth/auth-provider.tsx` |
| Halaman `/` | Ada — loading lalu redirect sesuai status sesi | `app/page.tsx` |
| Halaman `/login` dan `/register` | Ada — form validasi klien + server, error aksesibel, toggle kata sandi | `app/(auth)/login/page.tsx`, `app/(auth)/register/page.tsx`, `components/auth/{login,register}-form.tsx` |
| Halaman `/dashboard` terproteksi | Ada — validasi sesi server, profil pengguna nyata, pintasan fitur, panel ringkasan periode anggaran aktif (loading/error/empty/aktif) | `app/dashboard/page.tsx`, `components/dashboard/{dashboard-overview,active-budget-panel}.tsx`, `hooks/use-active-budget-summary.ts` |
| Halaman `/categories` | Ada — daftar per tipe, dialog tambah/ubah, konfirmasi hapus, banner umpan balik | `app/categories/page.tsx`, `components/categories/{categories-view,category-form-dialog}.tsx` |
| Halaman `/transactions` | Ada — filter tersinkron URL, daftar, paginasi, dialog tambah/ubah, konfirmasi hapus | `app/transactions/page.tsx`, `components/transactions/{transactions-view,transaction-filters,transaction-list,transaction-form-dialog}.tsx`, `lib/finance/transaction-query.ts` |
| Halaman `/budget-periods` | Ada — daftar periode, ringkasan status, filter status, dialog buat/ubah (draf), konfirmasi hapus | `app/budget-periods/page.tsx`, `components/budget-periods/{budget-periods-view,budget-period-form-dialog,status-chips}.tsx` |
| Halaman `/budget-periods/[id]` | Ada — detail periode, aksi setujui/aktifkan/selesaikan/hapus, daftar & dialog alokasi, dialog rekomendasi (pilih kategori/prioritas, ringkasan analisis AI, alasan/sumber/keyakinan, jumlah dapat diedit, terapkan ke anggaran), riwayat revisi | `app/budget-periods/[id]/page.tsx`, `components/budget-periods/{budget-period-detail-view,budget-allocation-form-dialog,budget-recommendation-dialog}.tsx` |
| Halaman `/budget-periods/[id]/monitor` | Ada — kartu sisa dana, batas belanja harian, pengeluaran aktual, dana belum dialokasikan, rincian dana, 4 grafik Recharts (donut alokasi dana, rencana vs aktual, tren pengeluaran harian/kumulatif, utilisasi + status server) dengan state loading/empty, legenda, tooltip, tabel data, panduan harian, daftar peringatan, realisasi per kategori + progress bar | `app/budget-periods/[id]/monitor/page.tsx`, `components/budget-periods/budget-monitor-view.tsx`, `components/budget-periods/charts/*`, `lib/finance/budget-charts.ts` |
| Halaman `/profile` | Ada — read-only dari sesi server | `app/profile/page.tsx`, `components/profile/profile-view.tsx` |
| Shell & navigasi bersama | Ada — `AppShell`, `AppNav` (Dashboard, Transaksi, Kategori, Anggaran, Profil), `ProtectedContent` | `components/layout/{app-shell,app-nav,protected-content}.tsx` |
| BFF auth | Ada | `app/api/auth/{login,register,me,logout}/route.ts`, `lib/auth/*` |
| BFF keuangan (kategori & transaksi) | Ada — token server-side, cek origin mutasi, sanitasi payload/respons, hapus cookie saat `401` | `app/api/categories/**`, `app/api/transactions/**`, `lib/api/finance-proxy.ts`, `lib/finance/payload.ts` |
| BFF anggaran | Ada — 10 berkas route handler `/api/budget-periods/**` (CRUD periode, approve/activate/complete, budgets CRUD, recommendations, summary, revisions); aksi `POST` tanpa body boleh kosong; ID divalidasi angka positif | `app/api/budget-periods/**`, `lib/api/finance-proxy.ts`, `lib/api/request.ts` |
| Integrasi API | Ada — Axios same-origin untuk BFF, fetch server untuk Laravel (`API_BASE_URL`) | `lib/api/{client,auth,server,request,budget-periods,categories,transactions}.ts`, hooks `use-{active-budget-summary,budget-period,budget-periods,budget-summary,categories,transactions}.ts`, `types/{auth,finance}.ts` |
| `axios`, `lucide-react` | Terpakai | `lib/api/*`, `components/**` |
| `recharts` ^3.11.3 | Terpakai — 4 komponen grafik pemantauan (`BudgetAllocationChart`, `BudgetPlannedVsActualChart`, `BudgetSpendingTrendChart`, `BudgetUtilizationChart`); dashboard tetap tanpa grafik | `components/budget-periods/charts/*` |
| Test frontend | Ada — **64 test** (Node built-in test runner, tanpa dependensi baru) | `tests/*.test.mjs` (9 berkas; `budget-domain.test.mjs` dan `budget-charts.test.mjs` mencakup validasi/format/helper anggaran serta transformasi data grafik) |
| Skrip | `dev`, `build`, `start`, `lint`, `typecheck`, `test` | `package.json` |

### Backend (`finance-backend/`)

| Item | Status | Bukti |
|---|---|---|
| Laravel ^13.17, PHP ^8.3, Sanctum ^4.0 | Ada | `composer.json`, `config/sanctum.php` |
| `POST /api/register` | Ada — `201`, validasi, token, throttle 10/menit/IP | `routes/api.php`, `AuthController::register`, `RegisterRequest` |
| `POST /api/login` | Ada — `200`, pesan generik `401`, throttle 10/email+IP & 30/IP per menit | `AuthController::login`, `LoginRequest`, `AppServiceProvider` |
| `POST /api/logout` | Ada — mencabut token aktif (`auth:sanctum`) | `AuthController::logout` |
| `GET /api/user` | Ada — `UserResource` dalam envelope `{data: user}` (`auth:sanctum`) | `UserController`, `UserResource` |
| CRUD `/api/categories` | Ada — list (filter `type`, paginasi 50/maks 100), create (`201`+`Location`), show, update, delete (`204`/`422 CATEGORY_IN_USE` termasuk bila kategori masih dipakai alokasi anggaran); unique case-insensitive per pengguna+tipe; tipe terpakai tidak bisa diubah | `CategoryController`, `Category`, `CategoryResource`, `Requests/Category/*`, migration `categories` |
| CRUD `/api/transactions` | Ada — list (filter `search,category_id,type,start_date,end_date,month,year`, sort `date|amount|created_at`, paginasi 15/maks 100, eager load `category`), create (`201`+`Location`, amount string-safe, `category_id` milik sendiri), show, update (kepemilikan dicek sebelum validasi), delete (`204`) | `TransactionController`, `Transaction`, `TransactionResource`, `Requests/Transaction/*`, migration `transactions` |
| Periode anggaran | Ada — `GET/POST /api/budget-periods`, `GET/PUT/DELETE /api/budget-periods/{id}`, `POST /api/budget-periods/{id}/{approve,activate,complete}`; rentang tanggal tidak tumpang tindih per pengguna; edit/hapus hanya draf; hapus draf ditolak bila ada transaksi dalam rentang; hanya satu periode aktif; aktivasi butuh persetujuan; minimal satu alokasi untuk approve; total alokasi ≤ dana awal | `BudgetPeriodController`, `BudgetPeriodService`, `BudgetPeriod`, `Requests/BudgetPeriod/*`, migration `budget_periods` |
| Alokasi anggaran | Ada — `GET/POST /api/budget-periods/{id}/budgets`, `PUT/DELETE /api/budget-periods/{id}/budgets/{budgetId}`; hanya kategori pengeluaran milik sendiri; unik per periode+kategori; batas total ≤ dana awal; periode selesai read-only; perubahan pada draf membatalkan `approved_at`; perubahan pada periode aktif mencatat `budget_revisions` | `BudgetController`, `BudgetAllocationService`, `Budget`, `Requests/Budget/*`, migration `budgets` |
| Rekomendasi anggaran | Ada — `POST /api/budget-periods/{id}/recommendations` (khusus draf); memakai provider AI OpenAI-compatible (`AI_RECOMMENDATIONS_ENABLED`, `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT`) dengan konteks agregat dan validasi server (ID/nominal/confidence, total diskalakan proporsional bila melebihi dana awal); fallback deterministik bila AI nonaktif/gagal/tidak valid (prioritas ×2, riwayat hingga 3 periode selesai sebelum periode mulai atau estimasi); tidak pernah menyimpan anggaran otomatis; respons memuat `summary` dan `data_source` `ai|historical|estimate` | `BudgetRecommendationController`, `BudgetRecommendationService`, `BudgetRecommendationAiClient`, `RecommendationRequest` |
| Pemantauan anggaran | Ada — `GET /api/budget-periods/{id}/summary`; menghitung pendapatan/pengeluaran aktual dari transaksi pengguna ber-tanggal dalam rentang periode (inklusif), dana tersedia = dana awal + pemasukan aktual, sisa dana, dana belum dialokasikan, sisa rencana belum terpakai, utilisasi, batas belanja harian (pembagian rata dibulatkan ke bawah per sen), status harian `available|deficit|no_funds|period_ended`, status kategori `safe|near_limit|exceeded|unallocated`, peringatan, seri `daily_spending[]` harian/kumulatif (hanya transaksi pengeluaran, satu entri per tanggal periode); `remaining_days=0` bila hari ini melewati tanggal selesai | `BudgetSummaryController`, `BudgetMonitoringService`, `Money` |
| Riwayat revisi | Ada — `GET /api/budget-periods/{id}/revisions` (paginasi 20); mencatat create/update/delete alokasi pada periode aktif lengkap dengan jumlah/ambang sebelum-sesudah, aktor, dan snapshot nama kategori | `BudgetRevisionController`, `BudgetRevision`, `BudgetRevisionResource`, migration `budget_revisions` |
| Aturan domain & uang | Ada — `Money` berbasis integer sen (string desimal aman, normalisasi 2 desimal, alokasi proporsional largest-remainder), exception `BudgetRuleViolation` dirender JSON `{message, code, errors?}`; kode aturan `PERIOD_*`, `ALLOCATION_LIMIT_EXCEEDED`, `CATEGORY_NOT_FOUND/ELIGIBLE`, `DUPLICATE_BUDGET_CATEGORY`, `ACTIVE_PERIOD_EXISTS`, `PERIOD_ALREADY_ACTIVE/APPROVED`, `PERIOD_HAS_NO_BUDGETS`, `PERIOD_OVERLAP` | `app/Support/Money.php`, `app/Exceptions/BudgetRuleViolation.php`, `app/Services/Budget/*` |
| Isolasi data pengguna | Ada — semua query lewat relasi `$request->user()`; resource asing → `404 NOT_FOUND` generik; `user_id` tidak pernah diambil dari body | `CategoryController`, `TransactionController`, controller anggaran, Form Request |
| Rate limiter `finance` | Ada — 120/menit per `user_id` (fallback IP) untuk kategori, transaksi, dan seluruh endpoint anggaran | `AppServiceProvider`, `routes/api.php` |
| Kedaluwarsa token | Ada — `SANCTUM_EXPIRATION` default 1440 menit, `expires_at` per token | `config/sanctum.php`, `AuthController::issueToken` |
| Format error JSON | Ada — `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `VALIDATION_ERROR`, `TOO_MANY_REQUESTS`, `NOT_FOUND`, `CATEGORY_IN_USE`, kode aturan anggaran via `BudgetRuleViolation` | `bootstrap/app.php`, `BudgetRuleViolation`, `CategoryController::destroy` |
| CORS | Ada — origin tunggal `FRONTEND_URL`, Bearer-only | `config/cors.php` |
| `GET /` web & health `/up` | Ada | `routes/web.php`, `bootstrap/app.php` |
| Model | Ada + factory — `User`, `Category`, `Transaction`, `BudgetPeriod` (state `active()`/`completed()`), `Budget`, `BudgetRevision` | `app/Models/*.php`, `database/factories/*Factory.php` |
| Test backend | Ada — **108 test, 1044 assertion** | `tests/Feature/Auth/*`, `tests/Feature/Category/*`, `tests/Feature/Transaction/*`, `tests/Feature/BudgetPeriod/BudgetPeriodTest.php`, `tests/Feature/Budget/{BudgetAllocationTest,BudgetRecommendationTest,BudgetMonitoringTest}.php`, contoh bawaan |

### Database & API

| Item | Status | Bukti |
|---|---|---|
| 14 tabel dari 9 migration | Ada — 9 tabel bawaan + `categories` + `transactions` + `budget_periods` + `budgets` + `budget_revisions` | `database/migrations/` |
| Tabel `budget_periods` | Ada — `user_id` cascade, nama 100, `start_date`/`end_date`, `initial_amount` DECIMAL(15,2), status enum `draft|active|completed`, timestamp `approved_at`/`activated_at`/`completed_at`, index `(user_id,status)` & `(user_id,start_date,end_date)` | `2026_12_19_000003_create_budget_periods_table.php` |
| Tabel `budgets` | Ada — `budget_period_id` cascade, `category_id` restrict, `planned_amount` DECIMAL(15,2), `alert_threshold` DECIMAL(5,2) default 80, unique `(budget_period_id, category_id)` | `2026_12_19_000004_create_budgets_table.php` |
| Tabel `budget_revisions` | Ada — `budget_period_id` cascade, `budget_id` nullable nullOnDelete, `user_id` cascade, `category_id` nullable nullOnDelete, snapshot `category_name`, `action`, nominal/ambang sebelum-sesudah nullable, index `(budget_period_id, created_at)` | `2026_12_19_000005_create_budget_revisions_table.php` |
| OpenAPI 3.1 | Ada — seluruh **29 operasi** endpoint aktual (4 auth/user + 5 kategori + 5 transaksi + 15 anggaran), termasuk `daily_spending` pada `BudgetSummary` | `docs/api/openapi.yaml` (versi 0.5.0) |
| `.env` backend, `.env.local` frontend | Ada di lokal (nilai tidak didokumentasikan) | ter-ignore; kunci `DB_*`, `FRONTEND_URL`, `SANCTUM_EXPIRATION`, `API_BASE_URL`, `AI_*` |

## Yang Belum Ada / Keterbatasan Diketahui

- Ringkasan saldo total, grafik tren bulanan lintas periode di dashboard, laporan agregat lintas periode, dan ekspor CSV/PDF belum ada. Grafik Recharts sudah dipakai untuk pemantauan per periode di `/budget-periods/[id]/monitor`.
- Verifikasi email dan reset kata sandi belum ada.
- Logout hanya mencabut token aktif; belum ada manajemen sesi perangkat maupun rotasi token.
- Belum ada konfigurasi deployment/CI (Dockerfile, GitHub Actions) dan pengujian browser otomatis (Playwright/Cypress); verifikasi E2E dilakukan manual lewat HTTP/skrip.
- Halaman `/profile` read-only (belum ada ubah profil/ganti kata sandi).
- Rekomendasi anggaran memakai provider AI OpenAI-compatible bila dikonfigurasi, dengan validasi server dan fallback deterministik berbasis riwayat/estimasi; hanya untuk periode draf, tidak otomatis menyimpan alokasi, dan tanpa konfigurasi `AI_*` akan selalu memakai fallback deterministik.
- Kualitas/latensi/biaya keluaran AI bergantung pada provider yang dikonfigurasi; belum ada evaluasi kualitas model maupun uji beban untuk panggilan eksternal.
- Pemetaan transaksi ke periode memakai tanggal transaksi (inklusif) dan periode tidak boleh tumpang tindih; transaksi di luar rentang periode diabaikan dari ringkasan.

## Ketidaksesuaian Spesifikasi Awal vs Source Code

| Spesifikasi Awal | Kondisi Aktual |
|---|---|
| Hanya `GET /api/user` | 29 operasi API tersedia (auth/user + kategori + transaksi + anggaran) |
| Tidak ada envelope | Envelope `{message, data}` / `{data}` / list `{message, data, links, meta}` digunakan konsisten |
| Tidak ada `422` validasi | Form Request validasi lengkap dengan kode error + aturan domain anggaran |
| Tidak ada kategori/transaksi | Kategori dan transaksi CRUD terimplementasi dengan isolasi pengguna |
| Tidak ada periode/anggaran | `budget_periods`, `budgets`, `budget_revisions` + rekomendasi + pemantauan + revisi terimplementasi |
| Frontend hanya landing | 11 halaman route (`/login`, `/register`, `/dashboard`, `/categories`, `/transactions`, `/profile`, `/budget-periods`, `/budget-periods/[id]`, `/budget-periods/[id]/monitor` + root & not-found) dengan desain Neo-Brutalism |
| Tidak ada test frontend | 64 test frontend (Node built-in test runner) |
| Tabel rencana `periods`/`budgets` | Diimplementasikan dengan nama `budget_periods`, `budgets`, `budget_revisions` |
