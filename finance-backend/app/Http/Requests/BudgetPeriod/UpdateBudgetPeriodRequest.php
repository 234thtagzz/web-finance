<?php

namespace App\Http\Requests\BudgetPeriod;

use App\Models\BudgetPeriod;

class UpdateBudgetPeriodRequest extends BudgetPeriodRequest
{
    protected function prepareForValidation(): void
    {
        $exists = BudgetPeriod::query()
            ->where('user_id', $this->user()->id)
            ->whereKey($this->route('id'))
            ->exists();

        if (! $exists) {
            abort(404);
        }

        parent::prepareForValidation();
    }
}
