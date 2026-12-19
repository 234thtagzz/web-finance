# ADR-0005: Rekomendasi Anggaran Berbasis AI dengan Validasi Server dan Fallback Deterministik

- **Status:** Proposed (keputusan sudah diterapkan di source code; persetujuan formal maintainer belum tercatat)
- **Tanggal:** 2026-12-19
- **Pengambil keputusan:** (belum ada — direncanakan)
- **Catatan:** Mengamendemen butir 5 ADR-0004 untuk rekomendasi anggaran; aturan siklus hidup periode, alokasi, revisi, dan pemantauan di ADR-0004 tetap berlaku.

## Konteks

Kebutuhan produk kini meminta hasil rekomendasi alokasi dana menggunakan analisis dan perhitungan dari AI, bukan hanya bobot deterministik. Di sisi lain, data keuangan bersifat sensitif, angka anggaran harus tetap aman (tidak boleh melebihi dana awal), kegagalan provider eksternal tidak boleh memblokir pengguna, dan rekomendasi tetap tidak boleh disimpan otomatis tanpa persetujuan pengguna.

## Keputusan

1. **Provider OpenAI-compatible via HTTP client Laravel** — `BudgetRecommendationAiClient` memanggil `POST {AI_BASE_URL}/chat/completions` dengan Bearer `AI_API_KEY` (server-side, dari environment backend) dan model `AI_MODEL`. Fitur aktif bila `AI_RECOMMENDATIONS_ENABLED=true` dan `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` terisi; timeout request `AI_TIMEOUT` detik (default 20) dan connect timeout 5 detik.
2. **Konteks minimal dan agregat** — hanya tanggal & dana awal periode, jumlah periode riwayat, serta per kategori terpilih: `category_id`, nama, status prioritas, total dan rata-rata pengeluaran historis. Tidak mengirim email, nama pengguna, deskripsi transaksi, atau token. Nama kategori diperlakukan sebagai data tidak tepercaya dalam prompt.
3. **AI menghitung nominal; server memvalidasi** — AI mengembalikan JSON `summary` dan `categories[]` (nominal string desimal, alasan, keyakinan `high|medium|low`). Server memeriksa kelengkapan/keunikan `category_id`, format nominal via `Money::toCents` (integer sen, non-negatif, tiap nominal ≤ dana awal), serta total. Respons valid menghasilkan `data_source: ai` dan `confidence` dari AI; `priority` tetap dari input pengguna. Bila total AI melebihi dana awal, nominal diskalakan proporsional memakai `Money::allocateByWeights`, sehingga total ≤ dana awal.
4. **Fallback deterministik** — bila AI nonaktif/tidak dikonfigurasi, request gagal/timeout, atau JSON/struktur/nominal tidak valid, service memakai mesin deterministik ADR-0004 (`historical`/`estimate`, bobot rata-rata riwayat hingga 3 periode selesai, prioritas ×2, largest-remainder). Respons fallback memuat `summary: null`. Bentuk respons API sama untuk kedua jalur.
5. **Tidak ada penyimpanan otomatis** — endpoint rekomendasi tidak menulis ke tabel `budgets`; frontend hanya menampilkan usulan dan pengguna tetap mengedit/menerapkan secara manual.
6. **Privasi & keandalan** — hanya aktif bila operator mengonfigurasi provider; log kegagalan hanya mencatat kelas exception. Dokumen keamanan mencatat bahwa konteks agregat dikirim ke provider eksternal yang dikonfigurasi.

## Alternatif yang Dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan ditolak/diterima |
|---|---|---|---|
| Tetap hanya deterministik tanpa AI | Tanpa dependensi eksternal, sepenuhnya deterministik | Tidak memenuhi kebutuhan analisis & perhitungan AI | Ditolak — kebutuhan produk berubah |
| Memakai SDK vendor khusus | Fitur lengkap per vendor | Menambah dependensi dan mengikat satu provider | Ditolak — HTTP client Laravel sudah tersedia dan cukup untuk chat completions |
| Memakai nominal AI tanpa validasi/penskalasan | Paling harapan "mentah AI" | Bisa melebihi dana awal atau memuat ID/format tidak sah | Ditolak — melanggar invariant anggaran dan keamanan input |
| Mengembalikan error saat AI gagal | Jelas bahwa AI tidak tersedia | Pengguna kehilangan rekomendasi saat provider gangguan | Ditolak — fallback deterministik mempertahankan ketersediaan |

## Konsekuensi

- Positif: rekomendasi memakai analisis dan nominal AI, tetapi invariant uang dan total ≤ dana awal tetap ditegakkan server; perilaku fallback teruji dan tidak menyimpan apa pun otomatis.
- Negatif/risiko: bergantung pada ketersediaan, latensi, biaya, dan kualitas provider AI; keluaran non-deterministik sehingga test mengandalkan `Http::fake`; konteks agregat keuangan dikirim ke provider eksternal saat AI diaktifkan.
- Tindak lanjut: bila AI dipakai di production, tetapkan kebijakan privasi provider, pantau biaya/timeout, dan pertimbangkan batas laju khusus endpoint rekomendasi.

## Bukti & Referensi

- `finance-backend/app/Services/Budget/BudgetRecommendationAiClient.php`
- `finance-backend/app/Services/Budget/BudgetRecommendationService.php`
- `finance-backend/config/services.php`, `finance-backend/.env.example`
- `finance-backend/tests/Feature/Budget/BudgetRecommendationTest.php`
- [ADR-0004](./ADR-0004-budget-lifecycle-and-monitoring.md), [../../features/budgeting.md](../../features/budgeting.md), [../../api/openapi.yaml](../../api/openapi.yaml)
