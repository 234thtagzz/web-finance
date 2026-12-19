# ADR-0002: Ratakan Gitlink Aplikasi Menjadi Folder Biasa dalam Satu Repo

- **Status:** Proposed (keputusan sudah diterapkan di source code; persetujuan formal maintainer belum tercatat)
- **Tanggal:** 2026-12-18
- **Pengambil keputusan:** (belum ada — direncanakan)
- **Catatan:** Perataan sudah dilakukan: `finance-frontend/` dan `finance-backend/` kini tercatat sebagai berkas biasa (mode `100644`/`100755`) di repo root, bukan gitlink.

## Konteks

Index Git root mencatat `finance-frontend` dan `finance-backend` sebagai gitlink (mode `160000`) tanpa berkas `.gitmodules`. `finance-frontend/` memiliki repo Git bersarang berisi satu commit, sedangkan `finance-backend/` tidak memiliki `.git` sendiri. Akibatnya `git submodule update` gagal (`no submodule mapping`), perubahan di kedua folder tidak tampil sebagai diff berkas biasa, dan clone/deploy berisiko menghasilkan folder kosong.

## Keputusan

Meratakan (flatten) kedua folder menjadi berkas biasa yang dilacak langsung oleh repo root:

1. `.git` bersarang di `finance-frontend/` (dan bundle riwayatnya) dipindahkan ke cadangan di luar repository, bukan dihapus.
2. Entri gitlink dihapus dari index (`git rm --cached finance-backend finance-frontend`) lalu seluruh berkas kedua folder ditambahkan kembali sebagai berkas biasa.
3. `.gitignore` per aplikasi tetap berlaku sehingga `.env`, `vendor/`, `node_modules/`, dan `.next/` tidak ikut ter-stage.

## Alternatif yang Dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan ditolak/diterima |
|---|---|---|---|
| Konversi ke submodule sungguhan (`.gitmodules`) | Riwayat terpisah per aplikasi | Butuh repo remote terpisah untuk tiap aplikasi, alur kontribusi lebih rumit, folder backend belum punya repo sendiri | Ditolak — tidak ada remote terpisah yang tersedia |
| Biarkan gitlink apa adanya | Tanpa perubahan | Clone tidak lengkap, diff tidak terbaca, tooling submodule gagal | Ditolak — menghambat Fase 1 dan deploy |

## Konsekuensi

- Positif: satu repo, satu clone, diff dan review normal; `git status` tidak lagi menampilkan "modified content" untuk folder aplikasi.
- Negatif/risiko: riwayat commit lama `finance-frontend` tidak lagi menjadi bagian riwayat root; riwayat tersebut disimpan sebagai cadangan di luar repo (lihat laporan Fase 1).
- Tindak lanjut: commit seluruh perubahan Fase 1 dari repo root; jangan menambahkan `.git` bersarang baru di dalam aplikasi.

## Bukti & Referensi

- `git ls-files --stage` menunjukkan berkas biasa (mode `100644`/`100755`), bukan `160000`.
- `.gitignore` di root, `finance-backend/.gitignore`, dan `finance-frontend/.gitignore`.
- [../../development/workflow.md](../../development/workflow.md).
