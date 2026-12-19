<?php

namespace App\Http\Requests\Transaction;

use App\Models\Category;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ListTransactionsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'category_id' => ['nullable', 'integer', 'min:1'],
            'type' => ['nullable', 'string', Rule::in(Category::types())],
            'start_date' => ['nullable', 'date_format:Y-m-d'],
            'end_date' => ['nullable', 'date_format:Y-m-d'],
            'month' => ['nullable', 'string', 'regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
            'year' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'sort_by' => ['nullable', 'string', Rule::in(['date', 'amount', 'created_at'])],
            'sort_direction' => ['nullable', 'string', Rule::in(['asc', 'desc'])],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'search.string' => 'Kata kunci pencarian harus berupa teks.',
            'search.max' => 'Kata kunci pencarian maksimal 100 karakter.',
            'category_id.integer' => 'Filter kategori tidak valid.',
            'category_id.min' => 'Filter kategori tidak valid.',
            'type.in' => 'Tipe transaksi harus pemasukan atau pengeluaran.',
            'start_date.date_format' => 'Tanggal mulai harus berformat YYYY-MM-DD.',
            'end_date.date_format' => 'Tanggal akhir harus berformat YYYY-MM-DD.',
            'month.regex' => 'Filter bulan harus berformat YYYY-MM.',
            'year.integer' => 'Filter tahun harus berupa angka.',
            'year.min' => 'Filter tahun minimal 1900.',
            'year.max' => 'Filter tahun maksimal 2100.',
            'sort_by.in' => 'Kolom pengurutan tidak valid.',
            'sort_direction.in' => 'Arah pengurutan harus asc atau desc.',
            'page.integer' => 'Halaman harus berupa angka.',
            'page.min' => 'Halaman minimal 1.',
            'per_page.integer' => 'Jumlah per halaman harus berupa angka.',
            'per_page.min' => 'Jumlah per halaman minimal 1.',
            'per_page.max' => 'Jumlah per halaman maksimal 100.',
        ];
    }

    public function withValidator(\Illuminate\Validation\Validator $validator): void
    {
        $validator->after(function ($validator): void {
            $startDate = $this->input('start_date');
            $endDate = $this->input('end_date');

            if (
                is_string($startDate)
                && is_string($endDate)
                && $validator->errors()->isEmpty()
                && $endDate < $startDate
            ) {
                $validator->errors()->add('end_date', 'Tanggal akhir tidak boleh lebih awal dari tanggal mulai.');
            }
        });
    }
}
