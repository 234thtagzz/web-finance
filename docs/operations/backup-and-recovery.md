# Backup & Pemulihan

Dokumen ini berisi prosedur **usulan operasional** untuk database MySQL `finance_db`. Saat ini tidak ada skrip backup di repository, jadi langkah berikut adalah panduan manual yang aman untuk dijalankan developer/operator.

## Backup Manual (MySQL)

```bash
mysqldump -u root -p finance_db > backup-finance_db-YYYYMMDD.sql
```

Simpan berkas hasil dump di luar repo dan jangan pernah meng-commit-nya (dapat berisi data pengguna). Untuk SQLite development, cukup salin berkas `database/database.sqlite` saat aplikasi tidak menulis.

## Pemulihan

```sql
CREATE DATABASE IF NOT EXISTS finance_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

```bash
mysql -u root -p finance_db < backup-finance_db-YYYYMMDD.sql
```

Setelah pemulihan, verifikasi dengan `php artisan migrate:status` dari `finance-backend/` dan uji `GET /api/categories` (harus tetap `401` tanpa token).

## Catatan

- `php artisan migrate:fresh` menghapus seluruh tabel — gunakan hanya pada database development yang memang boleh hilang.
- Jadwal backup otomatis, retensi, dan penyimpanan off-site adalah keputusan operasional yang belum ditetapkan proyek; bila ditetapkan, dokumentasikan sebagai ADR/prosedur baru.
