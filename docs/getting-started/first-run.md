# Menjalankan Pertama Kali

## Prasyarat Selesai

Anda sudah mengikuti [installation.md](./installation.md) dan [environment-setup.md](./environment-setup.md).

## Jalankan Server

Terminal 1 (direktori `finance-backend/`):

```bash
php artisan serve
```

Terminal 2 (direktori `finance-frontend/`):

```bash
npm run dev
```

## Verifikasi

1. Buka `http://localhost:3000` — halaman root mengalihkan ke `/login` (karena belum ada sesi).
2. Buka `http://localhost:3000/register` — daftar akun baru (nama, email, kata sandi minimal 8 karakter berisi huruf dan angka, konfirmasi). Setelah berhasil, Anda diarahkan ke `/dashboard` yang menampilkan profil pengguna.
3. Muat ulang `/dashboard` — sesi tetap aktif (dipulihkan lewat cookie `HttpOnly` dan `/api/auth/me`).
4. Buka **Kategori** (`/categories`) — buat kategori pemasukan (mis. Gaji) dan pengeluaran (mis. Makan). Coba nama duplikat dengan huruf besar/kecil berbeda → pesan validasi dari server.
5. Buka **Transaksi** (`/transactions`) — catat transaksi dengan salah satu kategori, nominal (mis. `125000.50`), tanggal, dan keterangan. Coba filter tipe/bulan/pencarian dan ganti urutan; perhatikan URL ikut berubah dan tetap benar setelah halaman dimuat ulang.
6. Buka **Anggaran** (`/budget-periods`) — buat periode draf, mis. nama "Uang saku Desember", tanggal `2026-12-01` s.d. `2026-12-31`, dana awal `1500000`. Coba periode dengan rentang tumpang tindih → `PERIOD_OVERLAP`.
7. Buka detail periode (`/budget-periods/[id]`):
   - Tambah alokasi untuk kategori pengeluaran (mis. Makan `500000`, ambang `80`). Coba kategori yang sama dua kali → `DUPLICATE_BUDGET_CATEGORY`; coba nominal yang membuat total melebihi dana awal → `ALLOCATION_LIMIT_EXCEEDED`.
   - Klik **Rekomendasi** pada periode draf, pilih kategori dan prioritas, lihat alasan/sumber/keyakinan, lalu terapkan manual ke anggaran. Rekomendasi tidak mengubah anggaran sebelum Anda menerapkannya.
   - Klik **Setujui**, lalu **Aktifkan**. Hanya satu periode aktif per pengguna (`ACTIVE_PERIOD_EXISTS`).
   - Ubah nominal alokasi pada periode aktif lalu buka riwayat revisi — perubahan tercatat dengan nominal/ambang sebelum-sesudah.
8. Buka **Pemantauan** (`/budget-periods/[id]/monitor`) — periksa sisa dana, batas belanja harian, pengeluaran aktual, dana belum dialokasikan, dan peringatan. Transaksi yang tanggalnya di luar rentang periode tidak dihitung; transaksi di dalam rentang langsung memengaruhi ringkasan tanpa mengubah rencana.
9. Kembali ke `/dashboard` — panel anggaran aktif menampilkan ringkasan periode `active` (sisa dana, batas harian, peringatan) atau state kosong bila belum ada periode aktif.
10. Coba hapus kategori yang sudah dipakai transaksi atau alokasi anggaran → muncul pesan bahwa kategori masih digunakan (`CATEGORY_IN_USE`); hapus transaksi/alokasi terkait dulu.
11. Buka **Profil** (`/profile`) — data pengguna tampil dari `/api/user`.
12. Klik **Keluar** — Anda kembali ke `/login`; membuka `/dashboard` atau `/categories` lagi akan dialihkan ke `/login`.
13. Login kembali di `/login` dengan akun tersebut. Coba kata sandi salah → muncul pesan `Email atau kata sandi salah.`
14. Buka `http://localhost:8000/up` — health check Laravel merespons.
15. Uji endpoint terproteksi tanpa token; respons yang benar adalah `401`:

```bash
curl -i http://127.0.0.1:8000/api/categories
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}
```

Catatan: browser tidak memanggil `:8000` secara langsung; permintaan dari UI selalu melewati route handler Next.js (`/api/auth/*`, `/api/categories*`, `/api/transactions*`, `/api/budget-periods/**`).

## Hasil yang Diharapkan

| Pemeriksaan | Hasil |
|---|---|
| `http://localhost:3000` tanpa sesi | Dialihkan ke `/login` |
| Register lewat `/register` | Status `201` di BFF, cookie `finance_session` HttpOnly terset, redirect ke `/dashboard` |
| `/dashboard` dengan sesi valid | Halaman menampilkan nama, email, ID, tanggal terdaftar, navigasi fitur, dan panel ringkasan periode anggaran aktif (atau state kosong) |
| `/categories` | Daftar kategori per tipe; tambah/ubah/hapus berfungsi; kategori terpakai ditolak `422 CATEGORY_IN_USE` |
| `/transactions` | CRUD transaksi berfungsi; filter tersinkron URL; paginasi/urutan sesuai |
| `/budget-periods` & `/budget-periods/[id]` | CRUD draf, alokasi, rekomendasi tidak otomatis tersimpan, setujui/aktifkan/selesaikan, riwayat revisi berfungsi |
| `/budget-periods/[id]/monitor` | Ringkasan server-side, batas belanja harian, status kategori, dan peringatan tampil |
| `/profile` | Data pengguna read-only dari `/api/user` |
| Logout | Cookie dihapus, redirect ke `/login`, halaman terproteksi mengalihkan kembali ke `/login` |
| Backend `/up` | Respons sukses |
| `GET /api/categories` tanpa token | `401 {"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}` |

Bila salah satu tidak sesuai, buka [../operations/troubleshooting.md](../operations/troubleshooting.md).
