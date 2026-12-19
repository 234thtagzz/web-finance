<?php

namespace Database\Factories;

use App\Models\BudgetPeriod;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BudgetPeriod>
 */
class BudgetPeriodFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $start = fake()->dateTimeBetween('-2 months', '+1 month');
        $end = (clone $start)->modify('+29 days');

        return [
            'user_id' => User::factory(),
            'name' => 'Periode '.$start->format('F Y'),
            'start_date' => $start->format('Y-m-d'),
            'end_date' => $end->format('Y-m-d'),
            'initial_amount' => '1000000.00',
            'status' => BudgetPeriod::STATUS_DRAFT,
        ];
    }

    public function active(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BudgetPeriod::STATUS_ACTIVE,
            'approved_at' => now(),
            'activated_at' => now(),
        ]);
    }

    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BudgetPeriod::STATUS_COMPLETED,
            'approved_at' => now(),
            'activated_at' => now(),
            'completed_at' => now(),
        ]);
    }
}
