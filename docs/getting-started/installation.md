# Instalasi

Panduan ini menjalankan proyek dari kondisi komputer baru. Setiap perintah mencantumkan direktori kerjanya. Hasil akhir yang diharapkan: backend di `http://localhost:8000`, frontend di `http://localhost:3000`, dan halaman `/login` dapat dibuka.

## 1. Ambil Repository

```bash
git clone <url-repository> web-finance
cd web-finance
```

Kedua aplikasi (`finance-frontend/` dan `finance-backend/`) dilacak langsung sebagai folder biasa dalam satu repo root (lihat [ADR-0002](../architecture/decisions/ADR-0002-flatten-monorepo.md)); tidak ada submodule yang perlu diinisialisasi.

## 2. Backend — Instalasi Dependensi

Direktori kerja: `finance-backend/`

```bash
composer install
```

## 3. Database MySQL

1. Jalankan MySQL (Laragon → **Start All**).
2. Buat database melalui phpMyAdmin/MySQL client:

```sql
CREATE DATABASE finance_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 4. Konfigurasi Environment Backend

Direktori kerja: `finance-backend/`

```bash
cp .env.example .env
php artisan key:generate
```

Lalu edit `.env` mengikuti [environment-setup.md](./environment-setup.md) (khususnya `DB_CONNECTION=mysql`, `DB_*`, `FRONTEND_URL`, dan `SANCTUM_EXPIRATION`).

## 5. Migration

Direktori kerja: `finance-backend/`

```bash
php artisan migrate
```

Membuat **14 tabel dari 9 berkas migration**: 9 tabel bawaan Laravel (`users`, `password_reset_tokens`, `sessions`, `personal_access_tokens`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`), `categories` dan `transactions` (Fase 2), serta `budget_periods`, `budgets`, dan `budget_revisions` (Fase 3).

## 6. Frontend — Instalasi Dependensi

Direktori kerja: `finance-frontend/`

```bash
npm install
cp .env.example .env.local
```

Pastikan `.env.local` berisi `API_BASE_URL=http://127.0.0.1:8000/api` (lihat [environment-setup.md](./environment-setup.md)).

## 7. Jalankan Kedua Server

Terminal 1 — direktori `finance-backend/`:

```bash
php artisan serve
```

Terminal 2 — direktori `finance-frontend/`:

```bash
npm run dev
```

Detail verifikasi ada di [first-run.md](./first-run.md). Bila gagal, lihat [../operations/troubleshooting.md](../operations/troubleshooting.md).
