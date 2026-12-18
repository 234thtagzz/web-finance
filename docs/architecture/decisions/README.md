# Architecture Decision Records (ADR)

Folder ini mencatat keputusan arsitektur penting. Format mengikuti templat ringan: judul, status, konteks, keputusan, alternatif yang dipertimbangkan, konsekuensi, dan tanggal. Gunakan [ADR-0001-template.md](./ADR-0001-template.md) untuk ADR baru.

## Indeks ADR

| ADR | Judul | Status | Tanggal |
|---|---|---|---|
| — | (belum ada ADR terbit) | — | — |

## Kebijakan

- ADR hanya dibuat untuk keputusan yang terbukti dari source code atau kebutuhan proyek yang dinyatakan eksplisit. Riwayat keputusan tidak boleh dikarang ulang (backfill) sebagai fakta; bila disimpulkan dari kode, tandai statusnya `Proposed` dan sebutkan dasar buktinya.
- Kandidat keputusan yang saat ini baru tampak dari struktur kode (belum tercatat resmi): pemisahan frontend/backend (monorepo), Next.js App Router, Laravel REST API, MySQL, dan Sanctum Bearer Token. Masing-masing perlu ADR dari maintainer bila ingin dijadikan catatan resmi.

## Cara Membuat ADR Baru

1. Salin templat, beri nomor berurutan (`ADR-0002-...md`).
2. Isi semua bagian; pilih status: `Proposed`, `Accepted`, `Deprecated`, atau `Superseded`.
3. Tambahkan barisnya ke indeks di atas.
