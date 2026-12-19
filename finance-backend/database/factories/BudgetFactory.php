<?php

namespace Database\Factories;

use App\Models\Budget;
use App\Models\BudgetPeriod;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Budget>
 */
class BudgetFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'budget_period_id' => BudgetPeriod::factory(),
            'category_id' => Category::factory()->expense(),
            'planned_amount' => '100000.00',
            'alert_threshold' => '80.00',
        ];
    }
}
