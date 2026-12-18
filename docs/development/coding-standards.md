# Standar Coding

## Umum

- Ikuti pola kode yang sudah ada di layer yang disentuh; jangan memperkenalkan pola baru tanpa kebutuhan.
- Perubahan sekecil mungkin; refactor besar dipisah dari fitur.
- Dokumentasikan kontrak baru (API/DB/auth) pada commit yang sama.

## Backend (Laravel/PHP)

- Penamaan: Model `StudlyCase` singular (`Transaction`), controller `<Model>Controller`, tabel `snake_case` jamak, migration `create_<table>_table`.
- Validasi input lewat Form Request; jangan validasi manual di dalam controller untuk endpoint tulis.
- Query pengguna selalu melalui relasi pemilik (`$request->user()->transactions()`), bukan `user_id` dari input klien.
- Respons API mengikuti kontrak yang terdaftar di [../api/openapi.yaml](../api/openapi.yaml): envelope `{message?, data}` untuk sukses dan `{message, code?, errors?}` untuk error — perubahan kontrak harus memperbarui OpenAPI.
- Pesan error validasi/autentikasi untuk pengguna ditulis dalam Bahasa Indonesia; pesan kredensial salah harus generik.

## Frontend (Next.js/TypeScript)

- TypeScript `strict`. Alias `@/*` menunjuk root proyek frontend.
- Route = folder di `app/` dengan `page.tsx`; layout bersama di `layout.tsx`; route handler BFF di `app/api/**/route.ts`.
- Komponen: `PascalCase.tsx`; hook/context di `components/**` atau `hooks/` (`useAuth` saat ini diekspor dari `components/auth/auth-provider.tsx`); panggilan API terpusat di `lib/api/`.
- Teks UI berbahasa Indonesia dan memakai design system Neo-Brutalism (`app/globals.css`).
- Jangan memanggil backend Laravel langsung dari browser; gunakan BFF same-origin yang menyimpan token di cookie `HttpOnly`.
- Jangan menaruh nilai sensitif di variabel `NEXT_PUBLIC_*` (terekspos ke browser).

## Git &amp; Commit

Ikuti [../../CONTRIBUTING.md](../../CONTRIBUTING.md): penamaan branch dan Conventional Commits.
