<?php

namespace App\Http\Requests\Budget;

use App\Models\BudgetPeriod;
use App\Models\Category;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RecommendationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $periodExists = BudgetPeriod::query()
            ->where('user_id', $this->user()->id)
            ->whereKey($this->route('id'))
            ->exists();

        if (! $periodExists) {
            abort(404);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category_ids' => ['required', 'array', 'min:1', 'max:100'],
            'category_ids.*' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('categories', 'id')->where(
                    fn ($query) => $query->where('user_id', $this->user()->id)
                        ->where('type', Category::TYPE_EXPENSE),
                ),
            ],
            'priority_category_ids' => ['sometimes', 'array', 'max:100'],
            'priority_category_ids.*' => ['required', 'integer', 'distinct'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'category_ids.required' => 'Pilih minimal satu kategori pengeluaran.',
            'category_ids.array' => 'Daftar kategori tidak valid.',
            'category_ids.min' => 'Pilih minimal satu kategori pengeluaran.',
            'category_ids.max' => 'Maksimal 100 kategori dapat dipilih.',
            'category_ids.*.required' => 'Kategori tidak valid.',
            'category_ids.*.integer' => 'Kategori tidak valid.',
            'category_ids.*.distinct' => 'Kategori tidak boleh duplikat.',
            'category_ids.*.exists' => 'Kategori tidak ditemukan atau bukan kategori pengeluaran milikmu.',
            'priority_category_ids.array' => 'Daftar kategori prioritas tidak valid.',
            'priority_category_ids.max' => 'Maksimal 100 kategori prioritas dapat dipilih.',
            'priority_category_ids.*.integer' => 'Kategori prioritas tidak valid.',
            'priority_category_ids.*.distinct' => 'Kategori prioritas tidak boleh duplikat.',
        ];
    }

    public function withValidator(\Illuminate\Validation\Validator $validator): void
    {
        $validator->after(function ($validator): void {
            $categoryIds = $this->input('category_ids');
            $priorityIds = $this->input('priority_category_ids');

            if (! is_array($categoryIds) || ! is_array($priorityIds)) {
                return;
            }

            $normalizedCategories = array_map('intval', $categoryIds);
            $normalizedPriorities = array_map('intval', $priorityIds);

            if (array_diff($normalizedPriorities, $normalizedCategories) !== []) {
                $validator->errors()->add(
                    'priority_category_ids',
                    'Kategori prioritas harus termasuk dalam kategori yang dipilih.',
                );
            }
        });
    }
}
