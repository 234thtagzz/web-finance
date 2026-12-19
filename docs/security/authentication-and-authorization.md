# Autentikasi & Otorisasi

## Autentikasi

Endpoint yang dilindungi saat ini hanya `GET /api/user`, dijaga middleware `auth:sanctum`.
- Sanctum memeriksa guard `web` untuk domain stateful, kemudian Bearer Token (`config/sanctum.php`). Token personal disimpan ter-hash di `personal_access_tokens` dengan kolom `tokenable_*`, `abilities`, `last_used_at`, `expires_at`.
- Penerbitan dan pencabutan token **belum diimplementasikan**: tidak ada endpoint register/login/logout dan tidak ada panggilan `createToken()` di kode.
- `expiration` global adalah `null`: ketetapan kedaluwarsa per token masih bergantung pada `expires_at` saat token dibuat (bila kelak dibuat).

## Otorisasi

Belum ada sistem role/permission, policy, atau gate di source code. Model `User` tidak mengimplementasikan `MustVerifyEmail` (impornya masih ter-komentar pada `app/Models/User.php`), jadi verifikasi email tidak ditegakkan. Seluruh otorisasi yang ada hari ini hanya berupa gerbang login: token valid atau `401`.

## Hashing Kata Sandi

Cast `'password' => 'hashed'` membuat Laravel melakukan hashing bcrypt otomatis setiap kali atribut diisi. Factory pengujian memakai `Hash::make(...)`. `BCRYPT_ROUNDS` adalah variabel `.env` (template menyediakannya; produksi sebaiknya >= kekuatan default Laravel).

## Isolasi Data

Token terikat ke satu `User` melalui relasi polimorfik `tokenable`. Endpoint aktual hanya mengembalikan `$request->user()`, sehingga secara struktural tidak dapat membocorkan pengguna lain. Untuk fitur keuangan mendatang, isolasi wajib ditegakkan lewat `user_id` pada setiap query — lihat [data-protection.md](./data-protection.md).

## Endpoint yang Direncanakan (Belum Tersedia)

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/register` | POST | Registrasi pengguna baru + terbitkan token |
| `/api/login` | POST | Login + terbitkan token |
| `/api/logout` | POST | Cabut token saat ini |
