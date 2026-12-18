# Standar Coding

## Umum

- Ikuti pola kode yang sudah ada di layer yang disentuh; jangan memperkenalkan pola baru tanpa kebutuhan.
- Perubahan sekecil mungkin; refactor besar dipisah dari fitur.
- Dokumentasikan kontrak baru (API/DB/auth) pada commit yang sama.

## Backend (Laravel/PHP)

- Penamaan: Model `StudlyCase` singular (`Transaction`), controller `<Model>Controller`, tabel `snake_case` jamak, migration `create_<table>_table`.
- Validasi input lewat Form Request; jangan validasi manual di dalam controller untuk endpoint tulis.
- Query pengguna selalu melalui relasi pemilik (`$request->user()->transactions()`), bukan `user_id` dari input klien.
- Respons API mengikuti kontrak yang terdaftar di [../api/openapi.yaml](../api/openapi.yaml); tidak ada envelope saat ini — perubahan kontrak harus memperbarui OpenAPI.

## Frontend (Next.js/TypeScript)

- TypeScript `strict`. Alias `@/*` menunjuk root proyek frontend.
- Route = folder di `app/` dengan `page.tsx`; layout bersama di `layout.tsx`.
- Komponen: `PascalCase.tsx`; hook: `useXxx.ts`; service API terpusat di satu modul (rekomendasi — belum ada).
- Jangan menaruh nilai sensitif di variabel `NEXT_PUBLIC_*` (terekspos ke browser).

## Git &amp; Commit

Ikuti [../../CONTRIBUTING.md](../../CONTRIBUTING.md): penamaan branch dan Conventional Commits.
