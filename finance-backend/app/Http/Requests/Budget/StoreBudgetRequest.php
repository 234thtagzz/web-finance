<?php

namespace App\Http\Requests\Budget;

use App\Models\BudgetPeriod;
use App\Models\Category;
use App\Support\Money;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBudgetRequest extends FormRequest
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

        $plannedAmount = $this->input('planned_amount');

        if (is_int($plannedAmount) || is_float($plannedAmount)) {
            $plannedAmount = (string) $plannedAmount;
        }

        if (is_string($plannedAmount)) {
            $plannedAmount = trim($plannedAmount);
        }

        $threshold = $this->input('alert_threshold');

        if (is_int($threshold) || is_float($threshold)) {
            $threshold = (string) $threshold;
        }

        if (is_string($threshold)) {
            $threshold = trim($threshold);
        }

        $payload = ['planned_amount' => $plannedAmount];

        if (array_key_exists('alert_threshold', $this->all())) {
            $payload['alert_threshold'] = $threshold;
        }

        $this->merge($payload);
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
                    fn ($query) => $query->where('user_id', $this->user()->id)
                        ->where('type', Category::TYPE_EXPENSE),
                ),
            ],
            'planned_amount' => ['required', 'string', 'regex:/^\d{1,13}(\.\d{1,2})?$/'],
            'alert_threshold' => ['sometimes', 'required', 'string', 'regex:/^\d{1,3}(\.\d{1,2})?$/'],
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
            'category_id.exists' => 'Kategori tidak ditemukan atau bukan kategori pengeluaran milikmu.',
            'planned_amount.required' => 'Jumlah rencana wajib diisi.',
            'planned_amount.string' => 'Jumlah rencana harus berupa angka.',
            'planned_amount.regex' => 'Jumlah rencana harus berupa angka non-negatif dengan maksimal dua angka desimal.',
            'alert_threshold.required' => 'Ambang peringatan wajib diisi.',
            'alert_threshold.string' => 'Ambang peringatan harus berupa angka.',
            'alert_threshold.regex' => 'Ambang peringatan harus berupa angka dengan maksimal dua angka desimal.',
        ];
    }

    public function withValidator(\Illuminate\Validation\Validator $validator): void
    {
        $validator->after(function ($validator): void {
            $this->validateThresholdRange($validator, $this->input('alert_threshold'));
        });
    }

    private function validateThresholdRange(\Illuminate\Validation\Validator $validator, mixed $value): void
    {
        if (! is_string($value) || ! preg_match('/^\d{1,3}(\.\d{1,2})?$/', $value)) {
            return;
        }

        $cents = Money::toCents($value);

        if ($cents < 100 || $cents > 10000) {
            $validator->errors()->add('alert_threshold', 'Ambang peringatan harus di antara 1 dan 100.');
        }
    }
}
