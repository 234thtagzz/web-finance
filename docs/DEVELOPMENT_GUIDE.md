# Development Guide — Personal Finance Management

Panduan untuk developer yang ingin melanjutkan pengembangan proyek Personal Finance Management.

## Workflow Pengembangan Monorepo

Proyek ini adalah **monorepo terpisah (decoupled monorepo)** yang terdiri dari:

```
web-finance/
├── finance-frontend/   # Next.js (port 3000)
├── finance-backend/    # Laravel (port 8000)
└── docs/               # Dokumentasi
```

### Workflow Umum

1. **Backend dulu, frontend kemudian** — Pastikan backend berjalan dan endpoint API tersedia sebelum mengembangkan frontend yang mengkonsumsinya.
2. **Satu terminal per aplikasi** — Jalankan `php artisan serve` di `finance-backend/` dan `npm run dev` di `finance-frontend/` secara terpisah.
3. **Sinkronisasi environment** — Pastikan `APP_URL` backend dan `NEXT_PUBLIC_API_URL` frontend sesuai.
4. **CORS** — Pastikan origin frontend (`http://localhost:3000`) terdaftar di `config/cors.php` backend.

## Standar Penamaan File

### Backend (Laravel / PHP)

| Item | Konvensi | Contoh |
|------|----------|--------|
| Model | StudlyCase, singular | `Transaction.php`, `Category.php` |
| Controller | StudlyCase + Controller suffix | `TransactionController.php` |
| Migration | snake_case dengan deskripsi | `2026_12_18_000000_create_transactions_table.php` |
| Form Request | StudlyCase + Request suffix | `StoreTransactionRequest.php` |
| API Resource | StudlyCase + Resource suffix | `TransactionResource.php` |
| Route | kebab-case di URL | `/api/transactions`, `/api/categories` |
| Tabel database | snake_case, plural | `transactions`, `categories` |
| Kolom | snake_case | `transaction_date`, `category_id` |

### Frontend (Next.js / TypeScript)

| Item | Konvensi | Contoh |
|------|----------|--------|
| Page | `page.tsx` di dalam folder route | `app/dashboard/page.tsx` |
| Layout | `layout.tsx` | `app/dashboard/layout.tsx` |
| Component | StudlyCase, PascalCase | `TransactionForm.tsx`, `Sidebar.tsx` |
| Hook | camelCase dengan prefix `use` | `useTransactions.ts`, `useAuth.ts` |
| Service/API | camelCase | `api.ts`, `transactionService.ts` |
| Type/Interface | PascalCase | `Transaction.ts`, `User.ts` |
| Utilitas | camelCase | `formatCurrency.ts`, `dateUtils.ts` |
| Folder komponen | PascalCase | `components/TransactionForm/` |
| Folder fitur | kebab-case | `app/transactions/`, `app/categories/` |

## Struktur Penulisan Komponen (Frontend)

Komponen React harus menggunakan TypeScript dan mengikuti pola berikut:

```tsx
// Contoh: components/TransactionForm.tsx
'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

interface TransactionFormProps {
  onSubmit: (data: TransactionFormData) => void;
  initialData?: TransactionFormData;
}

const schema = z.object({
  amount: z.number().positive(),
  type: z.enum(['income', 'expense']),
  categoryId: z.string().min(1),
  transactionDate: z.date(),
  description: z.string().optional(),
});

type TransactionFormData = z.infer<typeof schema>;

export default function TransactionForm({ onSubmit, initialData }: TransactionFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<TransactionFormData>({
    resolver: zodResolver(schema),
    defaultValues: initialData,
  });

  const handleSubmit = form.handleSubmit(async (data) => {
    setIsLoading(true);
    try {
      await onSubmit(data);
    } finally {
      setIsLoading(false);
    }
  });

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
    </form>
  );
}
```

## Struktur API Service (Frontend)

Buat service terpusat untuk Axios di `services/api.ts` atau `lib/api.ts`:

```typescript
// Contoh: services/api.ts
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sanctum_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sanctum_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

Buat service spesifik per modul:

```typescript
// Contoh: services/transactionService.ts
import api from './api';

export const transactionService = {
  getAll: () => api.get('/transactions'),
  create: (data: TransactionInput) => api.post('/transactions', data),
  update: (id: string, data: TransactionInput) => api.put(`/transactions/${id}`, data),
  delete: (id: string) => api.delete(`/transactions/${id}`),
};
```

## Standar Controller Laravel

Controller harus extends `App\Http\Controllers\Controller` dan mengikuti pola RESTful:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Transaction;
use App\Http\Requests\StoreTransactionRequest;
use App\Http\Requests\UpdateTransactionRequest;
use App\Http\Resources\TransactionResource;

class TransactionController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth:sanctum');
    }

    public function index(Request $request)
    {
        $transactions = $request->user()->transactions()->paginate(15);
        return TransactionResource::collection($transactions);
    }

    public function store(StoreTransactionRequest $request)
    {
        $transaction = $request->user()->transactions()->create($request->validated());
        return new TransactionResource($transaction);
    }

    public function show(Request $request, Transaction $transaction)
    {
        $this->authorize('view', $transaction);
        return new TransactionResource($transaction);
    }

    public function update(UpdateTransactionRequest $request, Transaction $transaction)
    {
        $this->authorize('update', $transaction);
        $transaction->update($request->validated());
        return new TransactionResource($transaction);
    }

    public function destroy(Request $request, Transaction $transaction)
    {
        $this->authorize('delete', $transaction);
        $transaction->delete();
        return response()->json(['message': 'Transaksi berhasil dihapus']);
    }
}
```

## Standar Validasi

Gunakan Laravel Form Request untuk memisahkan validasi dari controller:

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Atau cek auth melalui $this->user()
    }

    public function rules(): array
    {
        return [
            'amount' => 'required|numeric|min:0.01',
            'type' => 'required|in:income,expense',
            'category_id' => 'required|exists:categories,id',
            'transaction_date' => 'required|date',
            'description' => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'amount.required' => 'Jumlah harus diisi.',
            'type.in' => 'Tipe harus income atau expense.',
        ];
    }
}
```

## Standar Response JSON

Struktur respons API yang konsisten:

### Sukses

```json
{
    "success": true,
    "data": { ... },
    "message": "Operasi berhasil"
}
```

### Koleksi dengan paginasi

```json
{
    "success": true,
    "data": [ ... ],
    "meta": {
        "current_page": 1,
        "per_page": 15,
        "total": 100
    },
    "message": "Data berhasil diambil"
}
```

### Error Validasi (422)

```json
{
    "success": false,
    "message": "Validasi gagal",
    "errors": {
        "amount": ["Jumlah harus berupa angka."],
        "type": ["Tipe harus income atau expense."]
    }
}
```

### Error Autentikasi (401)

```json
{
    "success": false,
    "message": "Unauthenticated."
}
```

## Database Migration Workflow

1. **Buat migration baru:**

```bash
php artisan make:migration create_transactions_table
```

2. **Edit file migration** di `database/migrations/`:

```php
public function up(): void
{
    Schema::create('transactions', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->onDelete('cascade');
        $table->foreignId('category_id')->constrained()->onDelete('cascade');
        $table->decimal('amount', 15, 2);
        $table->enum('type', ['income', 'expense']);
        $table->date('transaction_date');
        $table->text('description')->nullable();
        $table->timestamps();
    });
}
```

3. **Jalankan migration:**

```bash
php artisan migrate
```

4. **Rollback (jika diperlukan):**

```bash
php artisan migrate:rollback
php artisan migrate:fresh
```

> **Peringatan:** Jangan menjalankan migration di production tanpa backup database.

## Penambahan Fitur Baru

### Langkah-langkah Menambahkan Fitur (Contoh: Manajemen Transaksi)

1. **Backend:**
   - Buat model: `php artisan make:model Transaction -m`
   - Edit migration untuk tabel `transactions`
   - Buat Form Request: `php artisan make:request StoreTransactionRequest`
   - Buat Controller: `php artisan make:controller TransactionController`
   - Definisikan route di `routes/api.php`
   - Jalankan migration: `php artisan migrate`

2. **Frontend:**
   - Buat service API di `services/transactionService.ts`
   - Buat halaman di `app/transactions/page.tsx`
   - Buat komponen form dan daftar di `components/`
   - Buat custom hook di `hooks/useTransactions.ts`

3. **Dokumentasi:**
   - Perbarui `docs/API_DOCUMENTATION.md`
   - Perbarui `docs/DATABASE.md`
   - Perbarui `docs/FEATURES.md`
   - Perbarui `docs/PROJECT_STATUS.md`

## Git Workflow

Proyek menggunakan Git untuk version control. Standar yang disarankan:

### Branch Strategy

| Branch | Tujuan |
|--------|--------|
| `main` | Production code, stabil |
| `develop` | Integrasi fitur, pre-production |
| `feature/*` | Fitur baru, misal `feature/transactions` |
| `bugfix/*` | Perbaikan bug, misal `bugfix/auth-issue` |
| `hotfix/*` | Perbaikan urgent di production |

### Contoh Alur Kerja

```bash
# Buat branch fitur baru dari develop
git checkout develop
git checkout -b feature/transactions

# Lakukan perubahan, lalu commit
git add .
git commit -m "feat: add transaction management"

# Push branch
git push origin feature/transactions

# Buat Pull Request ke develop
```

### Commit Message Convention

Gunakan format Conventional Commits:

```
<type>: <deskripsi singkat>

Contoh:
feat: add transaction CRUD endpoints
fix: resolve CORS issue on localhost:3000
docs: update installation guide
refactor: simplify User model casts
```

| Type | Keterangan |
|------|------------|
| `feat` | Fitur baru |
| `fix` | Perbaikan bug |
| `docs` | Perubahan dokumentasi |
| `style` | Perubahan formatting, tidak mengubah logika |
| `refactor` | Refactoring code, tidak mengubah perilaku |
| `test` | Penambahan atau perbaikan test |
| `chore` | Pemeliharaan build, dependency, dll. |

## Standar Pemeliharaan

1. **Jaga dokumentasi sinkron dengan code** — Setiap perubahan API, database, atau arsitektur harus diperbarui di `docs/`.
2. **Jangan commit `node_modules` dan `vendor`** — Pastikan `.gitignore` mengecualikan direktori ini.
3. **Jangan commit file `.env`** — File `.env` berisi kredensial sensitif, jangan diunggah ke repository.
4. **Jalankan test sebelum commit** — `php artisan test` untuk backend.
5. **Jalankan lint sebelum commit** — `npm run lint` untuk frontend.

## Perbedaan Spesifikasi Awal vs Implementasi Aktual

| Aspek | Spesifikasi Awal | Implementasi Aktual |
|-------|-----------------|---------------------|
| Monorepo | Frontend + Backend terpisah | ✅ Telah terpisah di `finance-frontend/` dan `finance-backend/` |
| Git workflow | Tidak ditentukan | Tidak ada file `.gitignore` atau konvensi commit yang terdefinisi |
| Standar kode | Tidak ditentukan | Tidak ada dokumentasi standar kode internal |