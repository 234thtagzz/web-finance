# Instalasi

Panduan ini menjalankan proyek dari kondisi komputer baru. Setiap perintah mencantumkan direktori kerjanya. Hasil akhir yang diharapkan: backend di `http://localhost:8000`, frontend di `http://localhost:3000`.

## 1. Ambil Repository

```bash
git clone <url-repository> web-finance
cd web-finance
```

> Kondisi khusus repo ini: `finance-frontend/` dan `finance-backend/` saat ini terekam di repo root sebagai gitlink tanpa `.gitmodules`. Setelah clone, kedua folder tetap terisi dari snapshot yang ter-commit; perubahan di dalamnya harus di-commit dari masing-masing repo nested atau dirapikan maintainer (lihat [../development/workflow.md](../development/workflow.md)).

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

Lalu edit `.env` mengikuti [environment-setup.md](./environment-setup.md) (khususnya `DB_CONNECTION=mysql` dan `DB_*`).

## 5. Migration

Direktori kerja: `finance-backend/`

```bash
php artisan migrate
```

Membuat 9 tabel bawaan Laravel (`users`, `password_reset_tokens`, `sessions`, `personal_access_tokens`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`). Tabel fitur keuangan belum ada.

## 6. Frontend — Instalasi Dependensi

Direktori kerja: `finance-frontend/`

```bash
npm install
```

Pastikan `.env.local` berisi `NEXT_PUBLIC_API_URL` (lihat [environment-setup.md](./environment-setup.md)).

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
