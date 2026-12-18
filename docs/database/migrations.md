# Panduan Migration

Seluruh perintah dijalankan dari direktori `finance-backend/`.

## Perintah Dasar

```bash
php artisan migrate            # jalankan migration yang belum jalan
php artisan migrate:status     # lihat status tiap migration
php artisan migrate:rollback   # batalkan batch terakhir
php artisan migrate:fresh      # hapus semua tabel lalu migrate ulang (DATA HILANG)
```

Di development dengan SQLite, berkas database berada di `database/database.sqlite`. Dengan MySQL, pastikan database `finance_db` sudah dibuat dan `DB_*` di `.env` benar sebelum migration pertama.

## Membuat Migration Baru

```bash
php artisan make:migration create_transactions_table
```

1. Edit berkas di `database/migrations/` (method `up()` membuat/mengubah, `down()` membatalkan).
2. Untuk relasi baru, gunakan `foreignId(...)->constrained()` secara eksplisit, dan tetapkan perilaku hapus (`onDelete`) secara sadar — migration bawaan proyek saat ini tidak mendefinisikannya.
3. Jalankan `php artisan migrate`.
4. Perbarui [schema.md](./schema.md), [data-dictionary.md](./data-dictionary.md), dan [relationships.md](./relationships.md) pada commit yang sama ([../../CONTRIBUTING.md](../../CONTRIBUTING.md)).

## Seeder yang Ada

`database/seeders/DatabaseSeeder.php` hanya membuat satu pengguna contoh (`Test User`/`test@example.com`) bila `User::factory()->create(...)` dijalankan; factory ada di `database/factories/UserFactory.php`. Jalankan dengan `php artisan db:seed` bila dibutuhkan untuk pengujian lokal — bukan data produksi.

## Larangan

- Jangan mengedit migration yang sudah dijalankan di environment lain; buat migration baru.
- Jangan menjalankan `migrate:fresh` pada database yang berisi data penting.
