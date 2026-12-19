# Standar Coding

## Umum

- Ikuti pola kode yang sudah ada di layer yang disentuh; jangan memperkenalkan pola baru tanpa kebutuhan.
- Perubahan sekecil mungkin; refactor besar dipisah dari fitur.
- Dokumentasikan kontrak baru (API/DB/auth) pada commit yang sama.

## Backend (Laravel/PHP)

- Penamaan: Model `StudlyCase` singular (`Transaction`), controller `<Model>Controller`, tabel `snake_case` jamak, migration `create_<table>_table`.
- Validasi input lewat Form Request; jangan validasi manual di dalam controller untuk endpoint tulis.
- Query pengguna selalu melalui relasi pemilik (`$request->user()->transactions()` / `budgetPeriods()`), bukan `user_id` dari input klien. Untuk endpoint ber-ID, verifikasi kepemilikan sebelum aturan domain.
- Aturan domain multi-tabel/status diletakkan di service (`app/Services/Budget/*`), memakai transaksi database + `lockForUpdate()` bila mengubah status/alokasi.
- Nominal uang adalah string desimal dua angka di belakang koma; perhitungan memakai integer sen melalui `App\Support\Money`, bukan `float`.
- Pelanggaran aturan domain gunakan `BudgetRuleViolation` dengan kode `UPPER_SNAKE_CASE` terdaftar di [../api/errors.md](../api/errors.md) dan bentuk `{message, code, errors?}`.
- Respons API mengikuti kontrak yang terdaftar di [../api/openapi.yaml](../api/openapi.yaml) dengan envelope `{message, data}`/`{data}`/list `{message, data, links, meta}`; perubahan kontrak harus memperbarui OpenAPI.

## Frontend (Next.js/TypeScript)

- TypeScript `strict`. Alias `@/*` menunjuk root proyek frontend.
- Route = folder di `app/` dengan `page.tsx`; layout bersama di `layout.tsx`.
- Komponen: `PascalCase.tsx`; hook: `useXxx.ts`; service API terpusat di `lib/api/` (`client`, `auth`, `server`, `request`, `finance-proxy`, `categories`, `transactions`, `budget-periods`).
- Jangan menaruh nilai sensitif di variabel `NEXT_PUBLIC_*` (terekspos ke browser).
- Logika murni di `lib/finance/*` tanpa impor alias `@/`/Next agar dapat diuji Node test runner; JSDoc/tipe ketat untuk input form dan parser payload.
- UI berbahasa Indonesia dan memakai design system Neo-Brutalism bersama (`AppShell`, `AppNav`, `NeoDialog`, `ConfirmDialog`, `FeedbackBanner`, kelas `neo-*`).
- Status/peringatan/batas harian anggaran tidak boleh dihitung ulang di klien; tampilkan data server. Rekomendasi tidak boleh disimpan otomatis tanpa aksi eksplisit pengguna.

## Git & Commit

Ikuti [../../CONTRIBUTING.md](../../CONTRIBUTING.md): penamaan branch dan Conventional Commits.
