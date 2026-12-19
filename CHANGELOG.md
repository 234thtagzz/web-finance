# Changelog

Format berdasarkan [Keep a Changelog](https://keepachangelog.com/). Proyek belum memiliki rilis berversi; entri di bawah dicatat dari riwayat commit dan pekerjaan yang ada, tanpa nomor versi karangan.

## [Unreleased]

### Added — Peningkatan Fase 3: Grafik Pemantauan Anggaran (Recharts)

- `GET /api/budget-periods/{id}/summary` kini menyertakan `daily_spending[]` (`date`, `amount`, `cumulative_amount`): satu entri per tanggal kalender periode (inklusif, urut naik), hanya transaksi pengeluaran milik pengguna di dalam rentang periode, hari tanpa pengeluaran `0.00`, pemasukan dan transaksi pengguna lain tidak masuk; seluruh penjumlahan memakai integer sen `Money`. Field tambahan bersifat aditif (tanpa migration, tanpa perubahan kontrak lama).
- Frontend `/budget-periods/[id]/monitor` menambahkan 4 grafik Recharts (tanpa dependensi baru): donut alokasi dana (rencana per kategori + dana belum dialokasikan), rencana vs aktual per kategori, tren pengeluaran harian/kumulatif dari `daily_spending`, dan utilisasi kategori dengan status server (`safe|near_limit|exceeded`). Gaya Neo-Brutalism memakai border tebal, hard shadow, dan token warna yang sama; responsif di dalam kontainer `min-w-0` tanpa overflow horizontal.
- Helper murni `lib/finance/budget-charts.ts` (`parseSignedAmountToCents`, `buildAllocationChartData`, `buildPlannedVsActualData`, `buildSpendingTrendData`, `buildUtilizationData`, `utilizationAxisMax`, `formatCompactCurrency`, `truncateChartLabel`) memakai integer sen untuk semua nilai grafik dan BigInt untuk persentase porsi.
- Komponen grafik `components/budget-periods/charts/*` (`ChartCard`, `ChartTooltipCard`, `ChartLegend`, `ChartDataTable`, `ChartEmptyState`, 4 komponen grafik): loading mengikuti state halaman, empty state per grafik, error state halaman dengan coba lagi, legenda/tooltip/tabel data berteks (tidak hanya warna), `accessibilityLayer` Recharts, dan `isAnimationActive={false}` untuk menghormati reduced motion.
- Test backend `BudgetMonitoringTest` ditambah 1 test (total **108 test, 1044 assertion**); test frontend baru `tests/budget-charts.test.mjs` (10 test, total **64 test**).
- Dokumentasi disinkronkan: OpenAPI 3.1 versi 0.5.0 (`BudgetDailySpending`, `daily_spending` wajib pada `BudgetSummary`), fitur pemantauan/dashboard, arsitektur/alur data/komponen/kontainer, ADR-0004, testing, roadmap, status, dan CHANGELOG.

### Added — Fase 3: Perencanaan & Pemantauan Anggaran

- Migration/model/factory `BudgetPeriod` (`budget_periods`: `user_id` FK cascade, `name` 100, `start_date`, `end_date`, `initial_amount` DECIMAL(15,2), status enum `draft|active|completed`, `approved_at`/`activated_at`/`completed_at`, index `(user_id,status)` & `(user_id,start_date,end_date)`), `Budget` (`budgets`: `budget_period_id` FK cascade, `category_id` FK restrict, `planned_amount` DECIMAL(15,2), `alert_threshold` DECIMAL(5,2) default 80, unique `(budget_period_id, category_id)`), dan `BudgetRevision` (`budget_revisions`: snapshot kategori, aksi `created|updated|deleted`, nominal/ambang sebelum-sesudah nullable, `budget_id`/`category_id` nullable nullOnDelete, `user_id` cascade).
- Helper uang integer sen `App\Support\Money` (normalisasi string desimal, persentase integer, alokasi proporsional largest-remainder dengan bcmath) dan exception domain `BudgetRuleViolation` (render JSON `{message, code, errors?}`).
- Endpoint periode anggaran: `GET/POST /api/budget-periods`, `GET/PUT/DELETE /api/budget-periods/{id}`, `POST /api/budget-periods/{id}/{approve,activate,complete}`. Aturan: rentang tidak tumpang tindih per pengguna; edit/hapus hanya draf; hapus draf ditolak `PERIOD_HAS_TRANSACTIONS` bila ada transaksi dalam rentang; approve butuh ≥1 alokasi & total ≤ dana awal; hanya satu periode aktif (`ACTIVE_PERIOD_EXISTS`); aktivasi butuh persetujuan; selesai read-only.
- Endpoint alokasi: `GET/POST /api/budget-periods/{id}/budgets`, `PUT/DELETE /api/budget-periods/{id}/budgets/{budgetId}`; hanya kategori pengeluaran milik pengguna; unik per periode+kategori; batas total ≤ dana awal (`ALLOCATION_LIMIT_EXCEEDED`); perubahan draf membatalkan persetujuan; perubahan periode aktif dicatat ke `budget_revisions`; hapus kategori yang masih dipakai alokasi ditolak `CATEGORY_IN_USE`.
- Endpoint rekomendasi `POST /api/budget-periods/{id}/recommendations` (khusus draf, semula deterministik tanpa AI, kini memakai provider AI OpenAI-compatible dengan fallback deterministik): memilih kategori pengeluaran, prioritas bobot ×2, riwayat hingga 3 periode selesai sebelum periode mulai, fallback estimasi, alasan/sumber/keyakinan per kategori, tidak pernah menyimpan anggaran otomatis.
- Integrasi rekomendasi berbasis AI: `BudgetRecommendationAiClient` memanggil `POST {AI_BASE_URL}/chat/completions` (timeout dari `AI_TIMEOUT`) dengan konteks agregat tanpa email/nama pengguna/deskripsi transaksi/token; server memvalidasi keluaran AI (ID unik/valid, nominal string-safe via `Money::toCents`, enum `confidence`) dan menskalakan proporsional dengan `Money::allocateByWeights` bila total melebihi dana awal; respons `data_source: ai` dengan `summary` analisis AI, fallback deterministik (`summary: null`) saat AI nonaktif/gagal/tidak valid; konfigurasi `services.ai` + `AI_*` di `.env.example`; test `Http::fake` mencakup happy path, penskalaan, fallback HTTP gagal, dan payload tidak valid.
- Endpoint pemantauan `GET /api/budget-periods/{id}/summary`: pemetaan transaksi pengguna berdasarkan tanggal dalam rentang periode (inklusif), dana tersedia = dana awal + pemasukan aktual, sisa dana, dana belum dialokasikan, sisa rencana belum terpakai, utilisasi, `remaining_days`, `daily_spending_limit` (dibagi rata, floor per sen), status harian `available|deficit|no_funds|period_ended`, status kategori `safe|near_limit|exceeded|unallocated`, peringatan, serta `GET /api/budget-periods/{id}/revisions`.
- Test backend Fase 3: `BudgetPeriodTest`, `BudgetAllocationTest`, `BudgetRecommendationTest`, `BudgetMonitoringTest` — total backend **104 test, 968 assertion** (termasuk 4 test integrasi AI rekomendasi).
- BFF Next.js `/api/budget-periods/**` (10 route handler: CRUD periode, approve/activate/complete, budgets CRUD, recommendations, summary, revisions) memakai `proxyFinanceRequest` dengan opsi `allowEmptyBody` untuk aksi `POST` tanpa body; ID divalidasi angka positif; cek origin mutasi, sanitasi payload/respons, dan hapus cookie saat `401` tetap berlaku.
- Frontend Neo-Brutalism: `lib/finance/budget.ts` (validasi, format mata uang/tanggal, helper sen/status), `lib/api/budget-periods.ts`, hooks `use-budget-periods`, `use-budget-period`, `use-budget-summary`, `use-active-budget-summary`; halaman `/budget-periods`, `/budget-periods/[id]`, `/budget-periods/[id]/monitor`; dialog form periode, alokasi, rekomendasi; `ConfirmDialog` mendukung tone `primary`; navigasi `Anggaran` di `AppNav`; panel ringkasan periode aktif di `/dashboard` (`ActiveBudgetPanel`) dengan state loading/error/empty/aktif.
- Dialog rekomendasi menampilkan ringkasan analisis AI, label sumber `Analisis AI`/`Riwayat pengeluaran`/`Estimasi awal` dan keyakinan `Keyakinan tinggi`/`sedang`/`rendah`, serta teks penjelasan yang membedakan jalur AI dan fallback deterministik.
- ADR-0005 (rekomendasi anggaran berbasis AI dengan validasi server dan fallback deterministik) dan pembaruan OpenAPI 3.1 versi 0.4.0 (`data_source` `ai`, `confidence` `high`, field `summary` nullable), dokumentasi fitur/keamanan/konfigurasi/pengujian/status/roadmap/README disinkronkan.
- Test frontend baru `tests/budget-domain.test.mjs` (10 test) — total **54 test**.

### Added — Fase 2: Inti Keuangan (Kategori & Transaksi)

- Backend migration/model/factory `Category` (`categories`: `user_id` FK cascade, `name` 50, `type` enum `income|expense`, unique `(user_id, type, name)`) dan `Transaction` (`transactions`: `user_id` FK cascade, `category_id` FK restrict, `amount` DECIMAL(15,2), `description` nullable, `date`, index `(user_id, date)`, `(user_id, category_id, date)`, `(category_id, date)`; tanpa kolom `type`).
- Endpoint `/api/categories` dan `/api/categories/{id}`: list (filter `type`, paginasi 50/maks 100), create `201`+`Location`, show, update, delete `204` / `422 CATEGORY_IN_USE`; nama unik tanpa membedakan huruf besar/kecil per pengguna+tipe; `type` kategori yang sudah dipakai transaksi tidak dapat diubah (`422` pada `errors.type`).
- Endpoint `/api/transactions` dan `/api/transactions/{id}`: list dengan eager load `category`, filter `search`, `category_id`, `type`, `start_date`, `end_date`, `month`, `year`, urut `sort_by` (`date|amount|created_at`) + `sort_direction`, paginasi 15/maks 100; create/update dengan validasi nominal string-safe (`^\d{1,13}(\.\d{1,2})?$`, `>0`), tanggal kalender valid, `category_id` harus milik pengguna yang sama; delete `204`.
- Isolasi data pengguna: semua query melalui `$request->user()->categories()/transactions()`; `user_id` tidak pernah diambil dari body; resource milik pengguna lain → `404 {"message":"Data tidak ditemukan.","code":"NOT_FOUND"}` generik (termasuk `PUT` dengan payload tidak valid karena kepemilikan dicek di `prepareForValidation()`). Route ID dibatasi `whereNumber('id')`.
- Middleware `throttle:finance` (120 permintaan/menit per `user_id`, fallback IP) untuk seluruh route kategori/transaksi; render JSON `NotFoundHttpException` generik di `bootstrap/app.php`.
- Test Feature Fase 2: `CategoryTest`, `CategoryIsolationTest`, `TransactionTest`, `TransactionIsolationTest`, `TransactionFilterTest` + helper `tests/Concerns/AuthenticatesUsers.php` — total backend **70 test, 591 assertion**.
- BFF Next.js `/api/categories*` dan `/api/transactions*` (`lib/api/finance-proxy.ts`, `lib/finance/payload.ts`): token tetap di cookie `HttpOnly`, cek `Origin` pada mutasi (`403 FORBIDDEN`), teruskan query string filter, sanitasi kunci sensitif dari payload/respons, hapus cookie saat backend `401`, validasi ID positif (`404 NOT_FOUND`), body non-objek `400 INVALID_REQUEST`.
- Layanan klien `lib/api/{categories,transactions}.ts`, hooks `hooks/{use-categories,use-transactions}.ts`, tipe `types/finance.ts`.
- Frontend Neo-Brutalism: shell/navigasi bersama (`AppShell`, `AppNav`, `ProtectedContent`), halaman `/categories` (dikelompokkan pemasukan/pengeluaran, dialog form, konfirmasi hapus, banner umpan balik), `/transactions` (panel filter tersinkron URL, daftar, paginasi, dialog CRUD, konfirmasi hapus), `/profile` read-only; `/dashboard` diperbarui memakai `DashboardOverview` + `AppShell`.
- Utilitas murni `lib/finance/{format,validation,transaction-query,categories,payload}.ts`; komponen UI `neo-dialog`, `confirm-dialog`, `feedback-banner`, `select-field`.
- Test frontend baru: `finance-format.test.mjs`, `finance-validation.test.mjs`, `finance-query.test.mjs`, `finance-domain.test.mjs` — total **44 test** (Node test runner, tanpa dependensi baru).
- Verifikasi E2E HTTP terhadap MySQL + build production: register/login cookie, CRUD kategori/transaksi lewat BFF, validasi `422`, `CATEGORY_IN_USE`, filter/urut/paginasi, isolasi antar-pengguna, cek origin `403`, logout/hapus cookie, body invalid `400`.
- Dokumentasi disinkronkan: OpenAPI 3.1 versi 0.2.0 (14 endpoint), referensi API/error/konvensi, skema database + ERD + kamus data, fitur kategori/transaksi, alur data, arsitektur komponen, keamanan/threat model, pengujian, status/roadmap/requirements, README, CHANGELOG.

### Changed — Fase 2

- `finance-backend/routes/api.php`: menambahkan resource kategori/transaksi di bawah `auth:sanctum` + `throttle:finance`; `bootstrap/app.php` menangani `NotFoundHttpException` API; `AppServiceProvider` menambah limiter `finance`.
- `finance-backend/app/Models/User.php`: menambah relasi `categories()` dan `transactions()`.
- `finance-frontend/proxy.ts`: matcher diperluas ke `/dashboard`, `/categories`, `/transactions`, `/profile`.
- `finance-frontend/app/globals.css`: token dan kelas Neo-Brutalism untuk dialog, banner, select, dan shell/navigasi.
- `docs/database/migrations.md`, `docs/development/{backend,frontend,testing}.md`, `docs/getting-started/*`, `docs/operations/*`: status Fase 2, jumlah tabel/test, dan alur baru.

### Fixed — Fase 2

- `finance-frontend/components/transactions/transactions-view.tsx`: menghapus transaksi terakhir di halaman > 1 kini selalu mundur ke halaman sebelumnya meskipun filter aktif, sehingga tidak menyisakan halaman kosong.
- `finance-frontend/components/auth/{login,register}-form.tsx`: fokus ke field error pertama dari server dijalankan setelah state error dirender (`setTimeout(..., 0)`), sehingga tidak gagal saat field belum ber-`aria-invalid`.
- `finance-frontend/lib/api/finance-proxy.ts`: body JSON mutasi keuangan ikut disanitasi dari kunci sensitif sebelum diteruskan ke backend (konsisten dengan sanitasi respons).
- `finance-backend/app/Http/Controllers/Api/TransactionController.php`: impor `App\Models\Transaction` dan `Illuminate\Http\Response` menggantikan nama kelas lengkap inline (tanpa perubahan perilaku).
- Sinkronisasi dokumentasi: tanggal berkas migration kategori/transaksi (`2026_12_19_*`), catatan status BFF/ADR-0002/ADR-0003, `SECURITY.md`, dan daftar Form Request di glosarium tidak lagi menyebut fitur yang sudah diimplementasikan sebagai rencana.

### Added — Fase 1: Fondasi Autentikasi

- Backend Laravel: endpoint `POST /api/register`, `POST /api/login`, `POST /api/logout`, dan `GET /api/user` dengan Form Request (`RegisterRequest`, `LoginRequest`), `UserResource`, envelope JSON konsisten, pesan error Bahasa Indonesia, serta kode error `UNAUTHENTICATED`/`INVALID_CREDENTIALS`/`VALIDATION_ERROR`/`TOO_MANY_REQUESTS`.
- Kedaluwarsa token Sanctum dapat diatur via `SANCTUM_EXPIRATION` (default 1440 menit); respons penerbitan token menyertakan `expires_in` dan `expires_at`.
- Rate limiting login (10/menit per email+IP, 30/menit per IP) dan register (10/menit per IP).
- Test Feature autentikasi: `RegistrationTest`, `LoginTest`, `LogoutTest`, `CurrentUserTest`, `TokenExpirationTest` (total backend 70 test, 591 assertion bersama test kategori/transaksi dan contoh bawaan).
- Test frontend tanpa dependensi baru memakai Node test runner: validasi, normalisasi error, parser respons auth, atribut cookie, pemeriksaan origin, dan payload/domain keuangan (total 44 test).
- Frontend Next.js: halaman `/login` dan `/register` bergaya Neo-Brutalism berbahasa Indonesia dengan validasi klien/server dan aksesibilitas (`aria-invalid`, `aria-describedby`, `role="alert"`, focus field pertama yang error, toggle kata sandi).
- BFF Next.js `/api/auth/{login,register,me,logout}` yang menyimpan token Sanctum di cookie `HttpOnly` (`SameSite=Lax`, `Secure` di production), memeriksa origin pada `POST`, dan tidak pernah mengirim token ke browser.
- `AuthProvider`/`useAuth`, klien Axios (`lib/api/client.ts`), normalisasi error, dan pengalihan root `/` sesuai status sesi.
- Halaman `/dashboard` terproteksi (`proxy.ts` + validasi server `getCurrentUser`) menampilkan profil pengguna nyata dan roadmap fitur tanpa data keuangan palsu, plus tombol keluar dan state loading/error.
- Test frontend tanpa dependensi baru memakai Node test runner: validasi, normalisasi error, parser respons auth, atribut cookie, dan pemeriksaan origin (22 test) ditambah 4 test keuangan (total 44 test).
- Skrip `npm run test` dan `npm run typecheck`; `.env.example` frontend berisi `API_BASE_URL`.
- ADR-0002 (perataan gitlink monorepo) dan ADR-0003 (BFF cookie HttpOnly).
- Dokumentasi disinkronkan: OpenAPI 3.1 untuk 4 endpoint, referensi API/error/konvensi, alur autentikasi, arsitektur C4, keamanan & threat model, status, roadmap, requirement, panduan instalasi/environment/testing/troubleshooting.

### Changed

- `finance-backend/config/cors.php`: origin tunggal dari `FRONTEND_URL`, `supports_credentials=false`.
- `finance-backend/.env.example`: menambahkan `FRONTEND_URL` dan `SANCTUM_EXPIRATION`.
- `finance-backend/app/Models/User.php`: memakai `HasApiTokens`.
- Frontend memakai font Space Grotesk + Inter, token desain Neo-Brutalism di `app/globals.css`, dan `.env.local` beralih dari `NEXT_PUBLIC_API_URL` ke `API_BASE_URL` server-side.
- `README.md` root ditulis ulang mengikuti konvensi repository profesional dan menunjuk ke struktur dokumentasi baru (sebelumnya), lalu diperbarui untuk status Fase 1.

### Fixed — Fase 1

- Gitlink `finance-frontend`/`finance-backend` tanpa `.gitmodules` diratakan menjadi berkas biasa yang dilacak repo root (riwayat frontend lama dicadangkan di luar repository).
- Klaim dokumentasi lama yang menyatakan belum ada endpoint autentikasi, `expiration: null`, tidak ada envelope, dan frontend hanya landing bawaan telah dikoreksi agar sesuai source code.
- Artefak teks rusak pada checklist keamanan lama.

### Removed

- Berkas dokumentasi datar lama yang isinya telah dipindahkan ke struktur Diátaxis (sebelumnya).

## Initial commit — backend dan frontend (`d81867f`)

### Added

- Scaffold aplikasi Laravel (`finance-backend/`) dengan konfigurasi Sanctum dan migration bawaan.
- Scaffold aplikasi Next.js (`finance-frontend/`) dengan App Router.
