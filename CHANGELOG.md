# Changelog

Format berdasarkan [Keep a Changelog](https://keepachangelog.com/). Proyek belum memiliki rilis berversi; entri di bawah dicatat dari pekerjaan dokumentasi yang telah dilakukan, tanpa nomor versi karangan.

## [Unreleased]

### Added

- Dokumentasi proyek lengkap (struktur Diátaxis): getting-started, architecture (C4 L1-L3 + deployment + ADR), api (OpenAPI 3.1 YAML), database (schema, relationships, data-dictionary, migrations), development (6 berkas), features (7 modul), operations (4 berkas), security (4 incl. threat model), project (requirements, roadmap, status, glossary), assets/diagrams.
- Desain UI Brutalisme: `docs/assets/css/brutalist.css` (stylesheet mentah, kontras tinggi, border tebal, tipografi monospace), `docs/index.html` (portal dokumentasi brutalis), dan elemen HTML brutalis pada `README.md` root serta `docs/README.md`.
- `CONTRIBUTING.md` dan `SECURITY.md` di root repository.
- Koreksi dokumentasi agar jujur terhadap source code aktual: hanya `GET /api/user` yang tersedia, fitur mahasiswa (periode uang saku, alokasi kategori, transaksi, budget, sisa aman per hari) ditandai sebagai rencana, bukan implemented.

### Changed

- `README.md` root ditulis ulang dengan visi mahasiswa & uang saku, status inisialisasi, dan elemen desain brutalis.
- Dokumen datar lama (`docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/API_DOCUMENTATION.md`, dst.) digantikan dokumen per-topik yang terpisah dan jujur terhadap kode untuk menghilangkan duplikasi serta klaim fitur yang tidak ada.
- Semua dokumen kini memisahkan **aktual** (terbukti dari source code) vs **rencana/proposed** (visi produk belum diimplementasikan).
