<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\BudgetRevision
 */
class BudgetRevisionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'budget_period_id' => $this->budget_period_id,
            'budget_id' => $this->budget_id,
            'category_id' => $this->category_id,
            'category_name' => $this->category_name,
            'action' => $this->action,
            'planned_amount_before' => $this->planned_amount_before !== null ? (string) $this->planned_amount_before : null,
            'planned_amount_after' => $this->planned_amount_after !== null ? (string) $this->planned_amount_after : null,
            'alert_threshold_before' => $this->alert_threshold_before !== null ? (string) $this->alert_threshold_before : null,
            'alert_threshold_after' => $this->alert_threshold_after !== null ? (string) $this->alert_threshold_after : null,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
