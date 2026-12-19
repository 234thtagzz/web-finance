# Fitur: Dashboard

| Aspek | Isi |
|---|---|
| Tujuan | Menyediakan halaman ringkasan setelah login: profil, pintasan fitur, dan (bila ada) ringkasan periode anggaran aktif |
| Status | **Terimplementasi (dasar)** — panel anggaran aktif nyata; ringkasan saldo lintas periode dan grafik tren bulanan belum ada |
| Frontend | `/dashboard` (Server Component terproteksi) → `DashboardOverview` + `ActiveBudgetPanel` |
| Backend | Tidak ada endpoint agregasi khusus dashboard; panel memakai `GET /api/budget-periods?status=active` dan `GET /api/budget-periods/{id}/summary` yang sudah ada |
| Tabel | `budget_periods`, `budgets`, `transactions`, `categories` (melalui endpoint anggaran) |
| Dependensi | `recharts` ^3.11.3 terpasang dan dipakai grafik pemantauan di `/budget-periods/[id]/monitor`; dashboard belum memakai grafik |

## Yang Sudah Berjalan

- Route `/dashboard` dilindungi dua lapis: `proxy.ts` (redirect cepat bila cookie `finance_session` tidak ada) dan validasi server di `app/dashboard/page.tsx` lewat `GET /api/user`. Token tidak valid/kedaluwarsa mengalihkan pengguna ke `/login`; backend tidak dapat dihubungi menampilkan state "Dashboard belum dapat dimuat" tanpa merusak sesi.
- Data profil yang ditampilkan (nama, email, ID, tanggal terdaftar) berasal dari API Laravel, bukan data palsu.
- `AppShell`/`AppNav` menyediakan navigasi bersama ke `/dashboard`, `/categories`, `/transactions`, `/budget-periods`, dan `/profile` beserta tombol keluar yang memanggil `/api/auth/logout`.
- **Panel anggaran aktif** (`ActiveBudgetPanel`, hook `use-active-budget-summary`):
  - Memuat periode berstatus `active` (maksimal satu per pengguna) lalu ringkasan `/summary`.
  - Menampilkan state loading, error (dengan coba lagi), kosong ("belum ada periode aktif" + tautan ke `/budget-periods`), dan aktif berisi sisa dana, batas belanja harian beserta statusnya, pengeluaran aktual, dana belum dialokasikan, dan peringatan kategori.
  - Semua angka/status berasal dari server; tidak ada agregasi palsu.

## Yang Belum Ada

- Ringkasan saldo total lintas periode dan grafik tren bulanan lintas periode di dashboard (Recharts sudah dipakai di monitor periode, tetapi belum untuk agregasi dashboard).
- Ekspor laporan dan notifikasi/peringatan di luar halaman (mis. email/push).

Kebutuhan lanjutan dan status: [../project/roadmap.md](../project/roadmap.md), [../project/status.md](../project/status.md).
