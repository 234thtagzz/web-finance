# Panduan Kontribusi

Dokumen ini menjelaskan cara berkontribusi pada proyek Personal Finance Management. Untuk panduan menjalankan proyek, lihat [docs/getting-started/installation.md](./docs/getting-started/installation.md).

## Prasyarat

- PHP 8.3+, Composer, Node.js 20+, MySQL (deploy lokal: Laragon di Windows).
- Git.

## Setup Repository

```bash
git clone <url-repository> web-finance
cd web-finance
```

> Catatan kondisi repo saat ini: `finance-frontend/` dan `finance-backend/` terekam sebagai gitlink/submodule tanpa berkas `.gitmodules`, sehingga `git submodule` tidak berfungsi. Perlakukan keduanya sebagai direktori biasa sampai struktur ini dirapikan oleh maintainer. Detail di [docs/development/workflow.md](./docs/development/workflow.md).

## Standar Branch

| Pola | Contoh | Kegunaan |
|---|---|---|
| `main` | — | Kode stabil |
| `feature/<nama>` | `feature/transactions` | Fitur baru |
| `fix/<nama>` | `fix/cors-localhost` | Perbaikan bug |
| `docs/<nama>` | `docs/openapi` | Dokumentasi |
| `chore/<nama>` | `chore/deps` | Pemeliharaan |

## Konvensi Commit (Conventional Commits)

Format: `<tipe>: <deskripsi singkat dalam Bahasa Inggris atau Indonesia yang konsisten>`

Tipe yang dipakai: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `style`.

Contoh:

```text
feat: add transaction CRUD endpoints
fix: resolve CORS error for localhost:3000
docs: document Sanctum authentication flow
```

## Alur Pull Request

1. Buat branch dari `main` mengikuti pola di atas.
2. Kerjakan perubahan sekecil mungkin; jangan mencampur refactor besar dengan fitur.
3. Jalankan verifikasi yang relevan: `php artisan test` (backend), `npm run lint` (frontend).
4. Perbarui dokumentasi yang terdampak (lihat bagian di bawah).
5. Buka pull request dengan deskripsi: masalah, solusi, cara verifikasi, dan tangkapan layar bila mengubah UI.
6. Minimal satu reviewer menyetujui sebelum merge.

## Ekspektasi Code Review

- Kebenaran logika dan keamanan (validasi input, isolasi data per pengguna).
- Konsistensi dengan kode yang ada.
- Test untuk perilaku baru atau bugfix.
- Dokumentasi diperbarui bila kontrak berubah.

## Kewajiban Dokumentasi

Perubahan berikut **wajib** disertai pembaruan dokumentasi:

| Jenis perubahan | Dokumen yang diperbarui |
|---|---|
| Skema database | `docs/database/` (schema, data-dictionary, relationships) + migration |
| Kontrak API | `docs/api/openapi.yaml`, `docs/api/README.md` |
| Autentikasi | `docs/api/authentication.md`, `docs/security/` |
| Arsitektur | `docs/architecture/` + ADR bila keputusan besar |
| Komponen/route frontend | `docs/development/frontend.md`, `docs/features/` |
| Perilaku bisnis | `docs/features/`, `docs/project/status.md` |
| Perilaku yang dirilis | `CHANGELOG.md` |

## Hal yang Tidak Boleh Dilakukan

- Meng-commit `.env`, kredensial, token, atau kunci rahasia.
- Mengubah source aplikasi tanpa test/verifikasi.
- Mendokumentasikan fitur sebagai "sudah ada" padahal belum diimplementasikan.
