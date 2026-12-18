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
4. Klik **Keluar** — Anda kembali ke `/login`; membuka `/dashboard` lagi akan dialihkan ke `/login`.
5. Login kembali di `/login` dengan akun tersebut. Coba kata sandi salah → muncul pesan `Email atau kata sandi salah.`
6. Buka `http://localhost:8000/up` — health check Laravel merespons.
7. Uji endpoint terproteksi tanpa token; respons yang benar adalah `401`:

```bash
curl -i http://127.0.0.1:8000/api/user
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}
```

Catatan: browser tidak memanggil `:8000` secara langsung; permintaan dari UI selalu melewati route handler Next.js `/api/auth/*`.

## Hasil yang Diharapkan

| Pemeriksaan | Hasil |
|---|---|
| `http://localhost:3000` tanpa sesi | Dialihkan ke `/login` |
| Register lewat `/register` | Status `201` di BFF, cookie `finance_session` HttpOnly terset, redirect ke `/dashboard` |
| `/dashboard` dengan sesi valid | Halaman menampilkan nama, email, ID, tanggal terdaftar |
| Logout | Cookie dihapus, redirect ke `/login`, `/dashboard` terproteksi kembali |
| Backend `/up` | Respons sukses |
| `GET /api/user` tanpa token | `401 {"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}` |

Bila salah satu tidak sesuai, buka [../operations/troubleshooting.md](../operations/troubleshooting.md).
