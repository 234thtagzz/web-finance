# Format Error & Kode Status

## Perilaku Laravel di Proyek Ini

`finance-backend/bootstrap/app.php` mengonfigurasi:

```php
$exceptions->shouldRenderJsonWhen(
    fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
);
```

Selain itu ada `render` khusus untuk path `api/*`:

| Exception | Status | Body |
|---|---|---|
| `AuthenticationException` | `401` | `{"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}` |
| `ValidationException` | `422` | `{"message":"...","code":"VALIDATION_ERROR","errors":{field: [pesan, ...]}}` |
| `ThrottleRequestsException` | `429` | `{"message":"Terlalu banyak percobaan. Silakan coba lagi nanti.","code":"TOO_MANY_REQUESTS"}` + header `Retry-After`, `X-RateLimit-*` |
| `NotFoundHttpException` (termasuk `ModelNotFoundException` / `abort(404)` / ID non-numerik) | `404` | `{"message":"Data tidak ditemukan.","code":"NOT_FOUND"}` — generik, tanpa nama model/ID |
| `BudgetRuleViolation` | `422` | `{"message":"...","code":"KODE_ATURAN","errors":{field: [pesan, ...]}}` — pelanggaran aturan domain anggaran (lihat bagian khusus di bawah) |

## Kode Status yang Dapat Muncul dari Endpoint Aktual

| Kode | Kapan | Bentuk respons |
|---|---|---|
| `200` | Login/logout/profil/daftar/detail/update berhasil | Envelope `message`/`data` sesuai [conventions.md](./conventions.md) |
| `201` | Registrasi, buat kategori, buat transaksi, buat periode anggaran, buat alokasi anggaran | `{"message":"...","data":{...}}` + header `Location` |
| `204` | Hapus kategori/transaksi/periode draf/alokasi berhasil | Tanpa body |
| `401` | Token hilang/invalid/kedaluwarsa, atau cookie sesi BFF tidak ada | `{"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}` (BFF tanpa cookie: `{"message":"Sesi tidak ditemukan.","code":"UNAUTHENTICATED"}`) |
| `401` | Login dengan email/kata sandi salah | `{"message":"Email atau kata sandi salah.","code":"INVALID_CREDENTIALS"}` |
| `403` | Request mutasi BFF lintas origin | `{"message":"Permintaan ditolak.","code":"FORBIDDEN"}` |
| `404` | Resource tidak ada, ID non-numerik, atau milik pengguna lain | `{"message":"Data tidak ditemukan.","code":"NOT_FOUND"}` |
| `422` | Validasi Form Request gagal | `{"message":"...","code":"VALIDATION_ERROR","errors":{...}}` |
| `422` | Hapus kategori yang masih memiliki transaksi atau alokasi anggaran | `{"message":"Kategori tidak dapat dihapus karena masih memiliki transaksi.","code":"CATEGORY_IN_USE","errors":{"category":["Kategori masih digunakan oleh transaksi."]}}` (atau pesan "masih digunakan pada anggaran" bila karena alokasi) |
| `422` | Pelanggaran aturan domain anggaran (lihat tabel kode di bawah) | `{"message":"...","code":"PERIOD_OVERLAP","errors":{...}}` |
| `429` | Melebihi rate limit (`register`/`login`/`finance`) | `{"message":"Terlalu banyak percobaan. Silakan coba lagi nanti.","code":"TOO_MANY_REQUESTS"}` + `Retry-After` |
| `500` | Exception tak tertangani | JSON error bawaan Laravel (detail disembunyikan bila `APP_DEBUG=false`) |

### Kode Error Validasi Penting

- `errors.name`: nama kategori duplikat untuk pengguna+tipe yang sama (case-insensitive), atau panjang di luar 2–50.
- `errors.type`: tipe kategori selain `income`/`expense`, atau upaya mengubah tipe kategori yang sudah memiliki transaksi.
- `errors.category_id`: kategori tidak ada / milik pengguna lain pada `POST`/`PUT /api/transactions`.
- `errors.amount`: bukan angka positif, nol/negatif, lebih dari 13 digit bulat, atau lebih dari 2 desimal.
- `errors.date`: format bukan `YYYY-MM-DD` atau tanggal kalender tidak valid.
- `errors.end_date`: `end_date` lebih awal dari `start_date` pada filter transaksi.
- `errors.search`, `errors.month`, `errors.year`, `errors.sort_by`, `errors.sort_direction`, `errors.page`, `errors.per_page`: nilai filter tidak valid.
- `errors.name`, `errors.start_date`, `errors.end_date`, `errors.initial_amount`: validasi payload periode anggaran (nama 2–100 setelah trim; tanggal `YYYY-MM-DD`; `end_date >= start_date`; nominal non-negatif maks 13 digit bulat + 2 desimal).
- `errors.category_id`, `errors.planned_amount`, `errors.alert_threshold` pada alokasi: kategori pengeluaran milik pengguna, nominal non-negatif, ambang 1–100; `PUT` alokasi mewajibkan minimal satu field.
- `errors.category_ids`, `errors.priority_category_ids`: rekomendasi wajib memilih minimal 1 kategori pengeluaran milik pengguna; prioritas harus subset kategori terpilih.
- `errors.status` dll. dari `PERIOD_OVERLAP`/`ALLOCATION_LIMIT_EXCEEDED`/`PERIOD_HAS_*` mengikuti struktur `errors` dari `BudgetRuleViolation`.

## Kode Aturan Domain Anggaran (`422`)

Semua error berikut dirender oleh `App\Exceptions\BudgetRuleViolation` dengan bentuk `{"message","code","errors"?}` (tanpa `code: VALIDATION_ERROR`):

| Kode | Kapan |
|---|---|
| `PERIOD_OVERLAP` | Rentang periode baru/ubah tumpang tindih dengan periode lain milik pengguna (`errors.start_date`, `errors.end_date`) |
| `PERIOD_NOT_EDITABLE` | `PUT /api/budget-periods/{id}` untuk periode `active`/`completed` |
| `PERIOD_NOT_DELETABLE` | `DELETE /api/budget-periods/{id}` untuk periode `active`/`completed` |
| `PERIOD_HAS_TRANSACTIONS` | Hapus draf ditolak karena ada transaksi pengguna pada tanggal dalam rentang periode |
| `PERIOD_NOT_DRAFT` | Approve/activate/recommendations pada periode bukan `draft` |
| `PERIOD_ALREADY_APPROVED` | Approve draf yang sudah memiliki `approved_at` |
| `PERIOD_HAS_NO_BUDGETS` | Approve draf tanpa minimal satu alokasi |
| `PERIOD_NOT_APPROVED` | Activate draf yang belum disetujui |
| `PERIOD_ALREADY_ACTIVE` | Activate periode yang sudah `active` |
| `ACTIVE_PERIOD_EXISTS` | Activate saat pengguna masih punya periode aktif lain |
| `PERIOD_NOT_ACTIVE` | Complete periode yang bukan `active` |
| `PERIOD_COMPLETED` | Tambah/ubah/hapus alokasi pada periode `completed` (read-only) |
| `CATEGORY_NOT_FOUND` | Alokasi merujuk kategori yang tidak ada/bukan milik pengguna |
| `CATEGORY_NOT_EXPENSE` | Alokasi merujuk kategori pemasukan |
| `DUPLICATE_BUDGET_CATEGORY` | Kategori sudah memiliki alokasi di periode yang sama (unique `budget_period_id, category_id`) |
| `ALLOCATION_LIMIT_EXCEEDED` | Total alokasi melebihi dana awal periode (`errors.planned_amount`) |
| `CATEGORY_NOT_ELIGIBLE` | Rekomendasi memuat kategori yang bukan pengeluaran milik pengguna |

## Contoh

Tanpa token:

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"message":"Sesi tidak valid atau telah berakhir.","code":"UNAUTHENTICATED"}
```

Resource tidak ada / milik pengguna lain:

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"message":"Data tidak ditemukan.","code":"NOT_FOUND"}
```

Kategori masih dipakai transaksi atau alokasi anggaran:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{
  "message": "Kategori tidak dapat dihapus karena masih memiliki transaksi.",
  "code": "CATEGORY_IN_USE",
  "errors": {
    "category": ["Kategori masih digunakan oleh transaksi."]
  }
}
```

Aturan domain anggaran (contoh):

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{
  "message": "Total alokasi anggaran tidak boleh melebihi dana awal periode.",
  "code": "ALLOCATION_LIMIT_EXCEEDED",
  "errors": {
    "planned_amount": ["Total rencana melebihi dana awal periode."]
  }
}
```

Validasi gagal:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{
  "message": "Email sudah terdaftar.",
  "code": "VALIDATION_ERROR",
  "errors": {
    "email": ["Email sudah terdaftar."]
  }
}
```

## Errors pada Lapisan BFF Next.js

Route handler `/api/auth/*`, `/api/categories*`, `/api/transactions*`, dan `/api/budget-periods*` meneruskan status error backend (`4xx`/`5xx`) beserta `message`, `code`, `errors`, dan header `Retry-After` (untuk `429`). Error khusus BFF:

| Status | Kode | Kapan |
|---|---|---|
| `400` | `INVALID_REQUEST` | Body request bukan objek JSON yang valid (pada aksi `POST` tanpa body seperti approve/activate/complete, body kosong diizinkan; body non-objek/bukan JSON tetap ditolak) |
| `403` | `FORBIDDEN` | Header `Origin` ada tetapi tidak sama dengan `Host` (perlindungan CSRF same-origin) pada request mutasi |
| `404` | `NOT_FOUND` | ID pada route dinamis `/api/categories/{id}`, `/api/transactions/{id}`, atau `/api/budget-periods/{id}/...` bukan bilangan bulat positif (ditolak BFF sebelum ke backend) |
| `502` | `BAD_GATEWAY` | Respons sukses backend tidak sesuai kontrak (mis. body kosong pada endpoint yang mengembalikan JSON) |
| `503` | `SERVICE_UNAVAILABLE` | Backend tidak dapat dihubungi/melewati batas waktu |

Bila backend merespons `401` pada route keuangan, BFF meneruskan error dan menghapus cookie sesi. Untuk `429`, formulir menampilkan pesan dari backend dan menyarankan mencoba lagi nanti.
