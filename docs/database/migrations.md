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

## Membuat Migration Baru (Rencana Fitur Mahasiswa)

Untuk menambahkan tabel fitur mahasiswa, buat migration satu per satu:

```bash
php artisan make:migration create_periods_table
php artisan make:migration create_categories_table
php artisan make:migration create_budgets_table
php artisan make:migration create_transactions_table
```

Edit berkas di `database/migrations/` (method `up()` membuat, `down()` membatalkan). Untuk relasi baru, gunakan `foreignId(...)->constrained()->onDelete('cascade')` atau `onDelete('restrict')` secara eksplisit.

Contoh pola migration `periods`:

```php
Schema::create('periods', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->onDelete('cascade');
    $table->string('name');
    $table->decimal('total_amount', 15, 2);
    $table->date('start_date');
    $table->date('end_date');
    $table->enum('status', ['active', 'closed', 'archived'])->default('active');
    $table->timestamps();
});
```

Jalankan `php artisan migrate` setelah selesai. Perbarui [schema.md](./schema.md), [data-dictionary.md](./data-dictionary.md), dan [relationships.md](./relationships.md) pada commit yang sama ([../../CONTRIBUTING.md](../../CONTRIBUTING.md)).

## Seeder yang Ada

`database/seeders/DatabaseSeeder.php` hanya membuat satu pengguna contoh (`Test User`/`test@example.com`) bila dijalankan. Factory ada di `database/factories/UserFactory.php`. Jalankan dengan `php artisan db:seed` bila dibutuhkan untuk pengujian lokal — bukan data produksi.

## Larangan

- Jangan mengedit migration yang sudah dijalankan di environment lain; buat migration baru.
- Jangan menjalankan `migrate:fresh` pada database yang berisi data penting.
