# C4 Level 3 — Component Architecture

Hanya komponen yang ada di source code (Fase 1 + Fase 2 + Fase 3) yang digambar penuh. Agregasi/grafik dashboard lanjutan dan ekspor laporan masih rencana produk.

```mermaid
flowchart TB
    subgraph FE["Frontend (Next.js App Router)"]
        RootLayout["RootLayout + AuthProvider<br/>app/layout.tsx"]
        Proxy["proxy.ts<br/>cek cookie halaman terproteksi"]
        AuthPages["/login, /register<br/>components/auth/*-form.tsx"]
        Protected["ProtectedContent + AppShell + AppNav<br/>components/layout/"]
        Dashboard["/dashboard<br/>DashboardOverview + ActiveBudgetPanel"]
        Categories["/categories<br/>CategoriesView + CategoryFormDialog"]
        Transactions["/transactions<br/>TransactionsView + Filters + List + FormDialog"]
        Profile["/profile<br/>ProfileView"]
        BudgetList["/budget-periods<br/>BudgetPeriodsView + FormDialog + StatusChips"]
        BudgetDetail["/budget-periods/[id]<br/>BudgetPeriodDetailView + AllocationFormDialog<br/>+ RecommendationDialog"]
        BudgetMonitor["/budget-periods/[id]/monitor<br/>BudgetMonitorView"]
        BFFAuth["app/api/auth/{login,register,me,logout}/route.ts"]
        BFFFinance["app/api/{categories,transactions}{?,/[id]}/route.ts"]
        BFFBudget["app/api/budget-periods/** (10 route.ts)"]
        ApiClient["lib/api/*<br/>Axios same-origin + fetch server-side"]
        Helpers["lib/auth/*, lib/finance/*, hooks/*"]
        RootLayout --> AuthPages
        RootLayout --> Protected
        Protected --> Dashboard
        Protected --> Categories
        Protected --> Transactions
        Protected --> Profile
        Protected --> BudgetList
        Protected --> BudgetDetail
        Protected --> BudgetMonitor
        AuthPages --> ApiClient
        Categories --> ApiClient
        Transactions --> ApiClient
        Dashboard --> ApiClient
        Profile --> ApiClient
        BudgetList --> ApiClient
        BudgetDetail --> ApiClient
        BudgetMonitor --> ApiClient
        Categories --> Helpers
        Transactions --> Helpers
        BudgetList --> Helpers
        BudgetDetail --> Helpers
        BudgetMonitor --> Helpers
        Dashboard --> Helpers
        ApiClient -->|"same-origin"| BFFAuth
        ApiClient -->|"same-origin"| BFFFinance
        ApiClient -->|"same-origin"| BFFBudget
        BFFAuth --> Helpers
        BFFFinance --> Helpers
        BFFBudget --> Helpers
        Proxy -.-> Protected
    end
    subgraph BE["Backend (Laravel)"]
        Routes["routes/api.php<br/>29 operasi: auth/user + categories + transactions + budget-periods"]
        MWAuth["auth:sanctum"]
        MWThrottle["throttle:finance 120/min"]
        AuthCtrl["Api\\AuthController + UserController"]
        CatCtrl["Api\\CategoryController"]
        TxnCtrl["Api\\TransactionController"]
        BudgetCtrl["Api\\BudgetPeriodController<br/>BudgetController<br/>BudgetRecommendationController<br/>BudgetSummaryController<br/>BudgetRevisionController"]
        Requests["Form Requests<br/>Auth / Category / Transaction / BudgetPeriod / Budget"]
        Resources["Resources<br/>User, Category, Transaction,<br/>BudgetPeriod, Budget, BudgetRevision"]
        Services["Services\\Budget\\*<br/>+ Support\\Money<br/>+ Exceptions\\BudgetRuleViolation"]
        Routes --> MWAuth
        MWAuth --> AuthCtrl
        MWAuth --> MWThrottle
        MWThrottle --> CatCtrl
        MWThrottle --> TxnCtrl
        MWThrottle --> BudgetCtrl
        CatCtrl --> Requests
        TxnCtrl --> Requests
        BudgetCtrl --> Requests
        CatCtrl --> Resources
        TxnCtrl --> Resources
        BudgetCtrl --> Resources
        AuthCtrl --> Resources
        BudgetCtrl --> Services
    end
    subgraph DB["Database"]
        Users[(users)]
        Tokens[(personal_access_tokens)]
        Cats[(categories)]
        Txns[(transactions)]
        Periods[(budget_periods)]
        Budgets[(budgets)]
        Revisions[(budget_revisions)]
    end
    BFFAuth -->|"Bearer server-side"| Routes
    BFFFinance -->|"Bearer server-side"| Routes
    BFFBudget -->|"Bearer server-side"| Routes
    CatCtrl --> Cats
    TxnCtrl --> Txns
    TxnCtrl --> Cats
    BudgetCtrl --> Periods
    BudgetCtrl --> Budgets
    BudgetCtrl --> Revisions
    Services --> Txns
    Services --> Cats
    AuthCtrl --> Users
    AuthCtrl --> Tokens
```

## Inventaris Komponen Aktual

### Frontend

| Komponen | Lokasi | Keterangan |
|---|---|---|
| Root layout | `app/layout.tsx` | Font Space Grotesk + Inter, metadata Uangku, membungkus `AuthProvider` |
| Halaman root | `app/page.tsx` | Mengalihkan ke `/dashboard` atau `/login` berdasarkan status sesi |
| Grup auth | `app/(auth)/layout.tsx`, `login/page.tsx`, `register/page.tsx` | Halaman masuk/daftar; pengguna terautentikasi dialihkan ke `/dashboard` |
| Form auth | `components/auth/{login-form,register-form,auth-provider,auth-layout}.tsx` | Validasi klien, submit Axios, error server per field, `useAuth` |
| Shell & proteksi | `components/layout/{app-shell,app-nav,protected-content,dashboard-skeleton,dashboard-unavailable,logout-button,brand-mark}.tsx` | Shell aplikasi bersama, navigasi `/dashboard`, `/categories`, `/transactions`, `/budget-periods`, `/profile`, validasi sesi server, state loading/error |
| UI kit | `components/ui/{text-field,password-field,select-field,form-alert,feedback-banner,loading-screen,neo-dialog,confirm-dialog}.tsx` | Komponen form/dialog aksesibel sesuai design system Neo-Brutalism (`ConfirmDialog` mendukung `tone` `danger`/`primary`) |
| Dashboard | `app/dashboard/page.tsx`, `components/dashboard/{dashboard-overview,active-budget-panel}.tsx`, `hooks/use-active-budget-summary.ts` | Profil pengguna nyata, pintasan fitur, panel ringkasan periode `active` (loading/error/empty/aktif) dari `/api/budget-periods?status=active` + `/summary`; tanpa grafik/angka lintas periode |
| Kategori | `app/categories/page.tsx`, `components/categories/{categories-view,category-form-dialog}.tsx` | Daftar dikelompokkan pemasukan/pengeluaran, tambah/ubah/hapus, banner umpan balik |
| Transaksi | `app/transactions/page.tsx`, `components/transactions/{transactions-view,transaction-filters,transaction-list,transaction-form-dialog}.tsx` | Filter tersinkron URL, daftar, paginasi, dialog CRUD, konfirmasi hapus |
| Periode anggaran | `app/budget-periods/page.tsx`, `components/budget-periods/{budget-periods-view,budget-period-form-dialog,status-chips}.tsx`, `hooks/{use-budget-periods,use-budget-period}.ts` | Daftar periode + filter status, buat/ubah draf, hapus draf dengan konfirmasi |
| Detail anggaran | `app/budget-periods/[id]/page.tsx`, `components/budget-periods/{budget-period-detail-view,budget-allocation-form-dialog,budget-recommendation-dialog}.tsx` | Detail periode, aksi setujui/aktifkan/selesaikan/hapus, CRUD alokasi per kategori pengeluaran, dialog rekomendasi (pilih kategori/prioritas, lihat alasan/sumber/keyakinan, edit jumlah, terapkan manual ke alokasi), riwayat revisi |
| Pemantauan | `app/budget-periods/[id]/monitor/page.tsx`, `components/budget-periods/budget-monitor-view.tsx`, `components/budget-periods/charts/*`, `hooks/use-budget-summary.ts`, `lib/finance/budget-charts.ts` | Kartu sisa dana, batas belanja harian, pengeluaran aktual, dana belum dialokasikan, rincian dana, grafik Recharts (donut alokasi, rencana vs aktual, tren pengeluaran harian/kumulatif, utilisasi + status server) dengan loading/empty state, legenda & tooltip, tabel data, panduan harian, peringatan, realisasi per kategori |
| Profil | `app/profile/page.tsx`, `components/profile/{profile-view,profile-card}.tsx` | Tampilan read-only data pengguna |
| BFF auth | `app/api/auth/*` | Proxy same-origin; cookie HttpOnly; cek origin mutasi; tanpa token di respons |
| BFF keuangan | `app/api/categories/**`, `app/api/transactions/**`, `lib/api/finance-proxy.ts` | Proxy same-origin; token server-side; cek origin mutasi; sanitasi payload/respons; hapus cookie saat `401` |
| BFF anggaran | `app/api/budget-periods/**` (10 route handler) | CRUD periode, aksi `approve`/`activate`/`complete` (body kosong diizinkan), alokasi, rekomendasi, ringkasan, revisi; validasi ID angka positif; query GET dipertahankan |
| Proxy | `proxy.ts` | Redirect optimistis halaman terproteksi ke `/login` bila cookie sesi tidak ada |
| Library & hooks | `lib/api/{client,auth,server,request,finance-proxy,categories,transactions,budget-periods}.ts`, `lib/auth/*`, `lib/finance/{format,validation,transaction-query,categories,payload,budget,budget-charts}.ts`, `hooks/{use-categories,use-transactions,use-budget-periods,use-budget-period,use-budget-summary,use-active-budget-summary}.ts`, `lib/utils/{errors,user}.ts`, `types/{auth,finance}.ts` | Klien Axios, fetch server, helper cookie/validasi/query/filter, normalisasi error, safe money formatting/validasi anggaran, transformasi data grafik berbasis integer sen, tipe |
| Skrip & test | `package.json`, `tests/*.test.mjs` (9 berkas) | Test unit Node (64 test) untuk validasi, error, helper auth/BFF, format, validasi/query keuangan, domain keuangan, domain anggaran, dan transformasi data grafik anggaran |

### Backend

| Komponen | Lokasi | Keterangan |
|---|---|---|
| Route API | `routes/api.php` | 29 operasi: auth/user (4), categories (5), transactions (5), budget-periods (15) di bawah `auth:sanctum` + `throttle:finance` untuk rute keuangan; ID `whereNumber` |
| Auth controller | `app/Http/Controllers/Api/AuthController.php` | Register, login, logout, token dengan `expires_at` |
| User controller | `app/Http/Controllers/Api/UserController.php` | `UserResource` pengguna login |
| Category controller | `app/Http/Controllers/Api/CategoryController.php` | CRUD via `$request->user()->categories()`, `CATEGORY_IN_USE` bila dirujuk transaksi atau alokasi anggaran |
| Transaction controller | `app/Http/Controllers/Api/TransactionController.php` | CRUD via `$request->user()->transactions()`, filter/sort/paginasi, eager load `category` |
| Budget controllers | `app/Http/Controllers/Api/{BudgetPeriodController,BudgetController,BudgetRecommendationController,BudgetSummaryController,BudgetRevisionController}.php` | Periode (list/show/create/update/delete/approve/activate/complete), alokasi, rekomendasi, ringkasan, revisi — semuanya lewat relasi pengguna |
| Form Request | `app/Http/Requests/{Auth,Category,Transaction,BudgetPeriod,Budget}/*.php` | Normalisasi input, validasi, pesan Indonesia; cek kepemilikan periode/alokasi/kategori sebelum validasi field |
| Resource | `app/Http/Resources/{User,Category,Transaction,BudgetPeriod,Budget,BudgetRevision}Resource.php` | Bentuk JSON aman (tanpa `user_id`, password, token) |
| Model | `app/Models/{User,Category,Transaction,BudgetPeriod,Budget,BudgetRevision}.php` | Relasi Eloquent, `#[Fillable]`, `#[Hidden]`, cast `hashed`/`decimal:2`/`date`; helper status periode |
| Service anggaran | `app/Services/Budget/{BudgetPeriodService,BudgetAllocationService,BudgetRecommendationService,BudgetRecommendationAiClient,BudgetMonitoringService}.php` | Aturan domain status/overlap/aktivasi, batas alokasi & revisi, rekomendasi AI dengan validasi server + fallback deterministik, ringkasan, status pemantauan, dan seri `daily_spending` berbasis tanggal transaksi |
| Uang & exception | `app/Support/Money.php`, `app/Exceptions/BudgetRuleViolation.php` | Integer sen, format/normalisasi `DECIMAL(15,2)`, alokasi proporsional largest-remainder; error domain `422 {message, code, errors?}` |
| Rate limiter | `app/Providers/AppServiceProvider.php` | `login` (10/email+IP, 30/IP), `register` (10/IP), `finance` (120/menit per user_id fallback IP) |
| Exception JSON | `bootstrap/app.php` | Format seragam `UNAUTHENTICATED`, `VALIDATION_ERROR`, `TOO_MANY_REQUESTS`, `NOT_FOUND`; `BudgetRuleViolation` untuk aturan anggaran |
| Factory | `database/factories/{User,Category,Transaction,BudgetPeriod,Budget}Factory.php` | Data uji |

**Belum ada:** agregasi/grafik tren dashboard lintas periode, ekspor laporan, verifikasi email dan reset password, manajemen sesi perangkat, ubah profil/ganti kata sandi.

## Lifecycle Request Aktual

### `POST /api/transactions` lewat BFF

1. UI memanggil `POST /api/transactions` same-origin; Axios menyertakan cookie `finance_session`.
2. Route handler BFF memeriksa cookie → token; menolak body bukan objek JSON (`400 INVALID_REQUEST`); memeriksa `Origin` mutasi (`403 FORBIDDEN` bila lintas origin); menyaring kunci sensitif; memanggil Laravel dengan Bearer token.
3. Router Laravel menjalankan `auth:sanctum` lalu `throttle:finance` → `StoreTransactionRequest`.
4. `TransactionRequest` menormalkan `amount`/`description`; rules memvalidasi `category_id` ada dan milik pengguna yang sama, `amount` string angka positif aman, `date` valid.
5. `TransactionController::store` menyimpan lewat `$request->user()->transactions()->create(...)`, memuat relasi `category`, mengembalikan `201` + header `Location` + `{message, data}`.
6. BFF menyaring kunci sensitif dari respons lalu meneruskannya ke browser. Bila backend `401`, cookie sesi dihapus.
7. Error validasi `422`/auth `401`/rate limit `429` memakai envelope dari `bootstrap/app.php`.

### `POST /api/budget-periods/{id}/budgets` lewat BFF

1. Form dialog alokasi mengirim payload JSON same-origin ke route handler `/api/budget-periods/[id]/budgets`; Axios membawa cookie sesi.
2. BFF memvalidasi `id` angka positif (`404 NOT_FOUND` bila tidak), memeriksa `Origin` vs `Host` untuk mutasi, menyaring payload, lalu memanggil Laravel dengan Bearer token.
3. Router Laravel menjalankan `auth:sanctum` + `throttle:finance`; Form Request memastikan periode/alokasi milik pengguna sebelum validasi field (`StoreBudgetRequest` memvalidasi `category_id` kategori pengeluaran pengguna, `planned_amount` string aman, `alert_threshold` 1–100).
4. `BudgetController::store` meneruskan ke `BudgetAllocationService::create` dalam transaksi database: mengunci periode, menolak periode selesai (`PERIOD_COMPLETED`), memeriksa duplikat kategori (`DUPLICATE_BUDGET_CATEGORY`) dan total ≤ dana awal (`ALLOCATION_LIMIT_EXCEEDED`), menyimpan alokasi, lalu mencatat `budget_revisions` bila periode `active` atau menghapus `approved_at` bila draf.
5. Respons `201` + `Location` + `{message, data: Budget}` (dengan `category`) kembali melewati BFF; frontend memuat ulang daftar/total tanpa menghitung ulang aturan batas di klien.
6. Pemantauan memakai `GET /api/budget-periods/{id}/summary`: `BudgetMonitoringService` membaca transaksi pengguna dalam rentang tanggal inklusif, menghitung integer sen, dan mengirim status/alert siap tampil.
