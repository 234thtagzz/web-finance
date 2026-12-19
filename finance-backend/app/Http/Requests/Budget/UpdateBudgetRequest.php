<?php

namespace App\Http\Requests\Budget;

use App\Models\Budget;
use App\Models\BudgetPeriod;
use App\Support\Money;
use Illuminate\Foundation\Http\FormRequest;

class UpdateBudgetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $period = BudgetPeriod::query()
            ->where('user_id', $this->user()->id)
            ->whereKey($this->route('id'))
            ->first();

        if (! $period) {
            abort(404);
        }

        $budgetExists = Budget::query()
            ->where('budget_period_id', $period->id)
            ->whereKey($this->route('budgetId'))
            ->exists();

        if (! $budgetExists) {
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

        if (array_key_exists('planned_amount', $this->all())) {
            $this->merge(['planned_amount' => $plannedAmount]);
        }

        if (array_key_exists('alert_threshold', $this->all())) {
            $this->merge(['alert_threshold' => $threshold]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'planned_amount' => ['sometimes', 'required', 'string', 'regex:/^\d{1,13}(\.\d{1,2})?$/'],
            'alert_threshold' => ['sometimes', 'required', 'string', 'regex:/^\d{1,3}(\.\d{1,2})?$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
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
            $input = $this->all();

            if (! array_key_exists('planned_amount', $input) && ! array_key_exists('alert_threshold', $input)) {
                $validator->errors()->add('planned_amount', 'Isi minimal jumlah rencana atau ambang peringatan.');
            }

            $value = $this->input('alert_threshold');

            if (! is_string($value) || ! preg_match('/^\d{1,3}(\.\d{1,2})?$/', $value)) {
                return;
            }

            $cents = Money::toCents($value);

            if ($cents < 100 || $cents > 10000) {
                $validator->errors()->add('alert_threshold', 'Ambang peringatan harus di antara 1 dan 100.');
            }
        });
    }
}
