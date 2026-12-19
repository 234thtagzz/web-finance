# ADR-0003: Autentikasi Sanctum melalui BFF Next.js dengan Cookie HttpOnly

- **Status:** Proposed
- **Tanggal:** 2026-12-18
- **Pengambil keputusan:** (belum ada — direncanaan)
- **Catatan:** BFF Next.js dengan cookie HttpOnly **belum diimplementasikan**; frontend saat ini hanya halaman landing bawaan, tanpa route handler `/api/auth/*` maupun cookie sesi.

## Konteks

Backend Laravel Sanctum menerbitkan Personal Access Token. Menyimpan token tersebut di `localStorage`/JavaScript membuatnya rentan dicuri melalui XSS. Frontend dan backend berjalan di origin berbeda (`:3000` vs `:8000`) pada development, sehingga cookie lintas origin memerlukan CORS credentials dan penanganan CSRF yang lebih rumit.

## Keputusan

Menjadikan server Next.js sebagai Backend-for-Frontend (BFF):

- Browser hanya memanggil route same-origin `/api/auth/login`, `/api/auth/register`, `/api/auth/me`, `/api/auth/logout` melalui Axios.
- Route handler Next.js memanggil Laravel di `API_BASE_URL` (default `http://127.0.0.1:8000/api`) lalu menyimpan token Sanctum di cookie `finance_session` dengan atribut `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age` mengikuti `expires_in`, dan `Secure` saat `NODE_ENV=production`.
- Token tidak pernah dikembalikan ke browser; respons BFF hanya berisi data user dan pesan.
- Request `POST` ke BFF memeriksa header `Origin` terhadap `Host` dan menolak origin asing dengan `403`.
- Halaman `/dashboard` memvalidasi sesi di server (`GET /api/user` dengan token cookie); `proxy.ts` hanya melakukan pengalihan optimistis bila cookie tidak ada.
- CORS backend dipersempit ke `FRONTEND_URL` (default `http://localhost:3000`) dengan `supports_credentials=false`.

## Alternatif yang Dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan ditolak/diterima |
|---|---|---|---|
| Bearer token di `localStorage` | Sederhana, pemanggilan langsung ke `:8000` | Rentan XSS, token terekspos ke JavaScript, butuh CORS credentials | Ditolak |
| Cookie sesi Laravel stateful (SPA Sanctum) | Cookie HttpOnly langsung dari Laravel | Butuh domain/subdomain sama atau CORS credentials + CSRF cookie; lebih rumit di dev lintas port | Ditolak |
| BFF Next.js + cookie HttpOnly | Token tidak pernah terekspos ke browser; CSRF terlindungi `SameSite=Lax` + cek origin; backend tetap API Bearer murni | Semua panggilan API harus melewati server Next.js; session refresh butuh round-trip | Diterima |

## Konsekuensi

- Positif: permukaan serangan XSS untuk token berkurang; backend tidak perlu mengaktifkan CORS credentials; kontrak API tetap sederhana (`Authorization: Bearer`).
- Negatif/risiko: route handler Next.js menambah hop latensi dan harus dijaga sinkron dengan kontrak backend; `API_BASE_URL` dan `FRONTEND_URL` harus benar di setiap environment.
- Tindak lanjut: fitur keuangan Fase 2 wajib memakai pola BFF/server-side yang sama, bukan memanggil Laravel langsung dari browser. Uji HTTPS di production karena cookie `Secure`.

## Bukti & Referensi

- `finance-frontend/app/api/auth/{login,register,me,logout}/route.ts`
- `finance-frontend/lib/auth/{session,cookie-options,origin,response,bff,server}.ts`
- `finance-frontend/proxy.ts`, `finance-frontend/app/dashboard/page.tsx`
- `finance-backend/config/cors.php`, `finance-backend/config/sanctum.php`, `finance-backend/routes/api.php`
- [../authentication-flow.md](../authentication-flow.md), [../../security/authentication-and-authorization.md](../../security/authentication-and-authorization.md)
