# Pengujian

## Backend — PHPUnit

Konfigurasi: `finance-backend/phpunit.xml` (test suite `Unit` → `tests/Unit`, `Feature` → `tests/Feature`). Environment test memakai SQLite in-memory (`DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`), cache/session array, antrean sync, dan `BCRYPT_ROUNDS=4` — sehingga test tidak bergantung pada MySQL lokal.

```bash
# dari finance-backend/
php artisan test
```

Cakupan saat ini (**108 test, 1044 assertion** — terverifikasi 20 Desember 2026):

| Berkas | Cakupan |
|---|---|
| `tests/Feature/Auth/RegistrationTest.php` | Registrasi sukses `201`, envelope & tanpa field sensitif, normalisasi nama/email, email duplikat, validasi field & kebijakan kata sandi, rate limit `429` |
| `tests/Feature/Auth/LoginTest.php` | Login sukses, email tidak terdaftar vs kata sandi salah (pesan & status identik), validasi, rate limit `429` |
| `tests/Feature/Auth/LogoutTest.php` | Pencabutan token aktif, token lain tetap hidup, tanpa/invalid/revoked token → `401` |
| `tests/Feature/Auth/CurrentUserTest.php` | Profil `GET /api/user` envelope `{data}`, tanpa `password`/`remember_token`, tanpa token → `401`, token invalid → `401` |
| `tests/Feature/Auth/TokenExpirationTest.php` | Token ditolak setelah kedaluwarsa, diterima sebelum kedaluwarsa, `expires_in`/`expires_at` sesuai konfigurasi |
| `tests/Feature/Category/CategoryTest.php` | CRUD kategori, envelope & `Location`, filter tipe, paginasi, normalisasi trim, duplikat case-insensitive, validasi nama/tipe, update, `CATEGORY_IN_USE` (`422`), larangan ubah tipe kategori terpakai, `204`, ID non-numerik/tidak ada → `404` |
| `tests/Feature/Category/CategoryIsolationTest.php` | Pengguna lain tidak melihat/mengubah/menghapus kategori; `PUT` foreign dengan payload valid maupun tidak → `404 NOT_FOUND` generik; `user_id` di body diabaikan |
| `tests/Feature/Transaction/TransactionTest.php` | CRUD transaksi, envelope & eager load `category`, `amount` string-safe & validasi (0/negatif/desimal >2/13+ digit), `description` trim→`null`, validasi tanggal kalender/kategori, `category_id` asing → `422`, `204`, ID tidak valid → `404` |
| `tests/Feature/Transaction/TransactionIsolationTest.php` | Daftar hanya milik sendiri, show/update/delete milik pengguna lain → `404 NOT_FOUND` (termasuk `PUT` payload tidak valid), `category_id` milik orang lain → `422` |
| `tests/Feature/Transaction/TransactionFilterTest.php` | Filter `search`, `category_id`, `type`, `start_date`/`end_date` (inklusif dan `end_date < start_date` → `422`), `month`, `year`, `sort_by`/`sort_direction`, `page`/`per_page`, kombinasi filter |
| `tests/Feature/BudgetPeriod/BudgetPeriodTest.php` | Buat periode draf (status/user_id body diabaikan, trim nama), validasi field & rentang tanggal, cegah overlap saat buat/ubah, update/hapus draf, draf dengan transaksi tidak dapat dihapus, periode aktif/selesai tidak dapat diubah/dihapus, approve butuh alokasi → activate → complete, hanya satu periode aktif, isolasi antar-pengguna, list/filter/urut/paginasi |
| `tests/Feature/Budget/BudgetAllocationTest.php` | CRUD alokasi pada draf, validasi duplikat/kategori pemasukan/kategori asing/nominal tidak valid, total tidak boleh melebihi dana awal, perubahan draf membatalkan persetujuan, perubahan periode aktif tercatat sebagai revisi (created/updated/deleted), periode selesai read-only, isolasi kepemilikan alokasi, kategori yang dipakai anggaran tidak dapat dihapus |
| `tests/Feature/Budget/BudgetRecommendationTest.php` | Estimasi setara tanpa riwayat & tidak menyimpan alokasi, prioritas ×2 pada mode estimasi, riwayat periode selesai dipakai bila relevan, fallback estimasi bila riwayat tidak memuat pengeluaran kategori terpilih, presisi desimal untuk total tidak rata, validasi kategori/prioritas/kepemilikan, hanya untuk periode draf; integrasi AI via `Http::fake` (happy path `data_source: ai` + `summary`/`confidence`, validasi request hanya konteks agregat tanpa email, penskalaan proporsional bila total AI melebihi dana awal, fallback saat HTTP gagal/payload tidak valid) |
| `tests/Feature/Budget/BudgetMonitoringTest.php` | Perhitungan dana/utilisasi/alert/panduan harian, alokasi `0` dan anggaran terlampaui secara aman, status defisit/dana habis/periode berakhir, transaksi tanggal mundur dipetakan lewat tanggal transaksi dan dihitung ulang setelah edit/hapus, isolasi berdasarkan rentang tanggal dan kepemilikan pengguna, seri `daily_spending` (satu entri per tanggal, hari nol, pengeluaran saja tanpa pemasukan, gabungan transaksi sehari, presisi sen, urutan naik, kumulatif, isolasi pengguna & rentang) |
| `tests/Feature/ExampleTest.php`, `tests/Unit/ExampleTest.php` | Contoh bawaan Laravel (GET `/` → 200, `assertTrue`) |

Helper test: `tests/Concerns/AuthenticatesUsers.php` (membuat/mengganti pengguna dan mengatur `Authorization` header). Catatan: test memanggil `$this->app['auth']->forgetGuards()` di antara request untuk meniru request HTTP baru.

## Frontend — Node Test Runner

Frontend memakai test runner bawaan Node (`node --test tests/`), tanpa dependensi tambahan. Berkas test berupa `.mjs` dan mengimpor modul `.ts` murni lewat ekstensi eksplisit; ini membutuhkan **Node.js 22.18+** (disarankan 24 LTS atau lebih baru) dengan dukungan type stripping bawaan.

```bash
# dari finance-frontend/
npm test
npm run lint
npm run typecheck
npm run build
```

Cakupan saat ini (**64 test** — terverifikasi 20 Desember 2026):

| Berkas | Cakupan |
|---|---|
| `tests/validation.test.mjs` | Aturan validasi form login/register (email, nama, kata sandi, konfirmasi) |
| `tests/errors.test.mjs` | Normalisasi error Axios/Laravel (422, 401, 429, timeout, network, payload rusak) |
| `tests/auth-helpers.test.mjs` | Parser respons auth/user, atribut cookie sesi (`HttpOnly`, `SameSite=Lax`, `Secure` produksi, `maxAge`), pengecekan origin BFF |
| `tests/finance-format.test.mjs` | Format rupiah/nominal, tanggal Indonesia, label & gaya tipe kategori |
| `tests/finance-validation.test.mjs` | Validasi form kategori (nama/tipe) dan transaksi (nominal, tanggal, kategori, deskripsi) |
| `tests/finance-query.test.mjs` | Parse/serialize filter transaksi ke URLSearchParams (`search`, `type`, `category_id`, `month`, `start_date`, `end_date`, `sort_by`, `sort_direction`, `page`), penanganan nilai tidak valid/default, reset filter |
| `tests/finance-domain.test.mjs` | Pengelompokan kategori per tipe, label/format pesan error domain (`CATEGORY_IN_USE`, validasi), helper payload/ID BFF (sanitasi kunci sensitif, validasi ID) |
| `tests/budget-domain.test.mjs` | Konversi nominal ke sen tanpa floating point, format rupiah/negatif, validasi form periode, validasi ambang 1–100 dan form alokasi (kategori/sisa dana), totalalokasi dan sisa dana berbasis sen, clamp persentase & deteksi nominal negatif, helper daftar periode (urut/filter/hitung status), `readOptionalJsonObject` untuk body kosong/objek valid/tidak valid |
| `tests/budget-charts.test.mjs` | Transformasi data grafik: parser nominal bertanda, donut alokasi (rencana per kategori + dana belum dialokasikan, alokasi berlebih, kondisi kosong, persentase), rencana vs aktual (filter kategori kosong, presisi sen), tren pengeluaran (urutan, label tanggal Indonesia, kumulatif), utilisasi (hanya rencana > 0, label, batas sumbu), format mata uang kompak/penuh, deteksi aktivitas pengeluaran, pemotongan label sumbu |

## Verifikasi Integrasi & End-to-End

Tidak ada suite Playwright/Cypress yang terpasang. Untuk verifikasi nyata, jalankan backend (`php artisan serve`) dan frontend (`npm run build && npm run start` atau `npm run dev`), lalu uji alur HTTP (cookie jar) atau browser. Alur E2E minimum Fase 1–2 yang sudah pernah dijalankan terhadap MySQL + build production:

1. `POST /api/auth/register` → `201`, respons tanpa `token`, `Set-Cookie: finance_session=...; HttpOnly; SameSite=Lax` (+ `Secure` saat production).
2. `GET /api/auth/me` dengan cookie → `200` data user; tanpa cookie → `401`; `GET /categories` tanpa cookie → `307` ke `/login`.
3. `GET /dashboard`, `/categories`, `/transactions`, `/profile` dengan cookie → `200`.
4. Kategori: buat income/expense (`201`), duplikat nama (beda huruf) & tipe invalid → `422`, filter `type` + paginasi envelope `links`/`meta`, mutasi `Origin` asing → `403 FORBIDDEN`, hapus kategori terpakai → `422 CATEGORY_IN_USE`, ubah tipe kategori terpakai → `422` pada `errors.type`, hapus kosong → `204`.
5. Transaksi: buat (`201`, nominal string dua desimal, `category` nested, tanpa `user_id`), validasi nominal/tanggal → `422`, filter kombinasi `search`/`type`/tanggal/`month`/`year`/sort, ubah (`200`), hapus (`204`).
6. Isolasi: pengguna B melihat daftar kosong, `GET`/`PUT`/`DELETE` resource pengguna A → `404 NOT_FOUND` generik, membuat transaksi dengan `category_id` pengguna A → `422`, ID non-numerik/tidak ada → `404 NOT_FOUND`.
7. Logout menghapus cookie; request berikutnya dengan cookie lama → `401`.
8. Body JSON kosong/tidak valid pada mutasi BFF → `400 INVALID_REQUEST`.
9. Backend dimatikan → halaman menampilkan penanganan `503` yang ramah (bukan crash).

Checklist E2E manual Fase 3 (belum tercatat sebagai run otomatis):

1. Buat periode draf, coba overlap → `422 PERIOD_OVERLAP`, buat alokasi (validasi duplikat, kategori pemasukan, batas dana awal), approve → activate → complete; coba dua periode aktif → `422 ACTIVE_PERIOD_EXISTS`; periode selesai menolak edit/hapus alokasi (`PERIOD_COMPLETED`).
2. Rekomendasi draf: tanpa `AI_*` atau saat AI gagal → tanpa riwayat `estimate`/`low`, prioritas ×2, total = dana awal; request tidak menambah baris `budgets`. Dengan riwayat periode selesai → `historical`, alasan dan keyakinan sesuai. Dengan provider AI terkonfigurasi + `AI_API_KEY` → `data_source: ai`, `summary` terisi, nominal/alasan/confidence dari AI tervalidasi server, dan total tidak pernah melebihi dana awal.
3. Periode aktif: create/update/delete alokasi menghasilkan entri `GET /revisions`; update tanpa perubahan tidak menambah revisi.
4. Ringkasan: transaksi dalam rentang (termasuk tanggal mundur) mengubah angka; transaksi di luar rentang diabaikan; cek batas harian, status kategori `unallocated` untuk anggaran 0, `safe`/`near_limit`/`exceeded`, dan status harian `available`/`deficit`/`no_funds`/`period_ended`.
5. BFF `/api/budget-periods/**`: ID non-numerik → `404 NOT_FOUND`, origin asing pada mutasi → `403 FORBIDDEN`, body kosong untuk approve/activate/complete diterima, query paginasi/filter diteruskan, `401` menghapus cookie.
6. UI `/budget-periods`, `/budget-periods/[id]`, `/budget-periods/[id]/monitor`, panel `/dashboard`: state loading/error/empty, dialog alokasi/rekomendasi, konfirmasi status/hapus, label Indonesia.

Lihat juga langkah verifikasi di [../getting-started/first-run.md](../getting-started/first-run.md) dan kontrak di [../api/openapi.yaml](../api/openapi.yaml).
