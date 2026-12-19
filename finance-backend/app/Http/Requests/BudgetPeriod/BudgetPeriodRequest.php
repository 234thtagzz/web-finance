<?php

namespace App\Http\Requests\BudgetPeriod;

use Illuminate\Foundation\Http\FormRequest;

abstract class BudgetPeriodRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $initialAmount = $this->input('initial_amount');

        if (is_int($initialAmount) || is_float($initialAmount)) {
            $initialAmount = (string) $initialAmount;
        }

        if (is_string($initialAmount)) {
            $initialAmount = trim($initialAmount);
        }

        $name = $this->input('name');

        $this->merge([
            'name' => is_string($name) ? trim($name) : $name,
            'initial_amount' => $initialAmount,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'start_date' => ['required', 'date_format:Y-m-d'],
            'end_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:start_date'],
            'initial_amount' => ['required', 'string', 'regex:/^\d{1,13}(\.\d{1,2})?$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama periode wajib diisi.',
            'name.string' => 'Nama periode harus berupa teks.',
            'name.min' => 'Nama periode minimal 2 karakter.',
            'name.max' => 'Nama periode maksimal 100 karakter.',
            'start_date.required' => 'Tanggal mulai wajib diisi.',
            'start_date.date_format' => 'Tanggal mulai harus berformat YYYY-MM-DD.',
            'end_date.required' => 'Tanggal selesai wajib diisi.',
            'end_date.date_format' => 'Tanggal selesai harus berformat YYYY-MM-DD.',
            'end_date.after_or_equal' => 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.',
            'initial_amount.required' => 'Dana awal wajib diisi.',
            'initial_amount.string' => 'Dana awal harus berupa angka.',
            'initial_amount.regex' => 'Dana awal harus berupa angka non-negatif dengan maksimal dua angka desimal.',
        ];
    }
}
