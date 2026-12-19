# Fitur: Sisa Aman Per Hari

| Aspek | Isi |
|---|---|
| Tujuan (rencana produk) | Menghitung dana tersisa yang aman digunakan per hari sampai periode uang saku berakhir, sehingga mahasiswa tidak habiskan uang terlalu cepat |
| Status | **Belum diimplementasikan** |
| Frontend | Tidak ada tampilan sisa aman per hari |
| Backend | Tidak ada endpoint agregasi |
| Tabel | Bergantung pada `periods`, `transactions`, `budgets` |

## Rumus Rencana

```
sisa_aman_per_hari = (total_dana - total_pengeluaran) / hari_tersisa_dalam_periode
```

- `total_dana` = `periods.total_amount`
- `total_pengeluaran` = jumlah `transactions.type = 'expense'` dalam periode
- `hari_tersisa` = selisih hari antara hari ini dan `periods.end_date`

Peringatan: jika `sisa_aman_per_hari` menurun drastis atau kategori mendekati alokasi budget, tampilkan peringatan.

Detail status ada di [../project/status.md](../project/status.md).
