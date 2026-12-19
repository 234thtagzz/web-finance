<?php

namespace App\Http\Requests\Transaction;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

abstract class TransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $amount = $this->input('amount');

        if (is_int($amount) || is_float($amount)) {
            $amount = (string) $amount;
        }

        if (is_string($amount)) {
            $amount = trim($amount);
        }

        $description = $this->input('description');

        if (is_string($description)) {
            $description = trim($description);
            $description = $description === '' ? null : $description;
        }

        $this->merge([
            'amount' => $amount,
            'description' => $description,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category_id' => [
                'required',
                'integer',
                Rule::exists('categories', 'id')->where(
                    fn ($query) => $query->where('user_id', $this->user()->id),
                ),
            ],
            'amount' => ['required', 'string', 'numeric', 'regex:/^\d{1,13}(\.\d{1,2})?$/', 'gt:0'],
            'description' => ['nullable', 'string', 'max:255'],
            'date' => ['required', 'date_format:Y-m-d'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'category_id.required' => 'Kategori wajib dipilih.',
            'category_id.integer' => 'Kategori tidak valid.',
            'category_id.exists' => 'Kategori tidak ditemukan.',
            'amount.required' => 'Jumlah wajib diisi.',
            'amount.string' => 'Jumlah harus berupa angka.',
            'amount.numeric' => 'Jumlah harus berupa angka.',
            'amount.regex' => 'Jumlah harus berupa angka positif dengan maksimal dua angka desimal dan maksimal 13 digit bulat.',
            'amount.gt' => 'Jumlah harus lebih besar dari 0.',
            'description.string' => 'Deskripsi harus berupa teks.',
            'description.max' => 'Deskripsi maksimal 255 karakter.',
            'date.required' => 'Tanggal wajib diisi.',
            'date.date_format' => 'Format tanggal harus YYYY-MM-DD.',
        ];
    }
}
