# Architecture Decision Records (ADR)

Folder ini mencatat keputusan arsitektur penting. Format mengikuti templat ringan: judul, status, konteks, keputusan, alternatif yang dipertimbangkan, konsekuensi, dan tanggal. Gunakan [ADR-0001-template.md](./ADR-0001-template.md) untuk ADR baru.

## Indeks ADR

| ADR | Judul | Status | Tanggal |
|---|---|---|---|
| [ADR-0002](./ADR-0002-flatten-monorepo.md) | Ratakan gitlink aplikasi menjadi folder biasa dalam satu repo | Proposed | 2026-12-18 |
| [ADR-0003](./ADR-0003-bff-cookie-auth.md) | Autentikasi Sanctum melalui BFF Next.js dengan cookie HttpOnly | Proposed | 2026-12-18 |
| [ADR-0004](./ADR-0004-budget-lifecycle-and-monitoring.md) | Siklus hidup periode anggaran, alokasi, rekomendasi, dan pemantauan | Proposed | 2026-12-19 |
| [ADR-0005](./ADR-0005-ai-budget-recommendations.md) | Rekomendasi anggaran berbasis AI dengan validasi server dan fallback deterministik | Proposed | 2026-12-19 |

[ADR-0001-template.md](./ADR-0001-template.md) adalah templat kosong, bukan keputusan.

Catatan: keputusan ADR-0002, ADR-0003, ADR-0004, dan ADR-0005 sudah diterapkan di source code, tetapi statusnya tetap `Proposed` karena persetujuan formal maintainer belum tercatat (lihat kebijakan di bawah). Butir 5 ADR-0004 (rekomendasi deterministik tanpa AI) diamendemen oleh ADR-0005.

## Kebijakan

- ADR hanya dibuat untuk keputusan yang terbukti dari source code atau kebutuhan proyek yang dinyatakan eksplisit. Riwayat keputusan tidak boleh dikarang ulang (backfill) sebagai fakta; bila disimpulkan dari kode, tandai statusnya `Proposed` dan sebutkan dasar buktinya.
- Kandidat keputusan yang saat ini baru tampak dari struktur kode (belum tercatat resmi): pemisahan frontend/backend (monorepo), Next.js App Router, Laravel REST API, MySQL, dan Sanctum Bearer Token. Masing-masing perlu ADR dari maintainer bila ingin dijadikan catatan resmi.

## Cara Membuat ADR Baru

1. Salin templat, beri nomor berurutan (`ADR-0004-...md`).
2. Isi semua bagian; pilih status: `Proposed`, `Accepted`, `Deprecated`, atau `Superseded`.
3. Tambahkan barisnya ke indeks di atas.
